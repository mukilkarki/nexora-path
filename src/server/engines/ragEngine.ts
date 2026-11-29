import { eq, sql } from 'drizzle-orm';
import { GoogleGenAI } from '@google/genai';
import { db } from '../../db/index.ts';
import { learningResources, resourceChunks, skills } from '../../db/schema.ts';

export interface RetrievedChunkResult {
  chunkId: string;
  resourceId: string;
  title: string;
  provider: string;
  url: string;
  topic: string;
  skillSlug: string;
  resourceType: string;
  difficulty: string;
  excerpt: string;
  score: number;
  retrievalMode: 'vector_pgvector' | 'keyword_fallback';
}

export interface RagRetrievalResponse {
  mode: 'vector_pgvector' | 'keyword_fallback';
  fallbackReason: string | null;
  chunks: RetrievedChunkResult[];
}

/**
 * Cleans and normalizes raw educational text prior to chunking.
 */
export function normalizeDocumentText(raw: string): string {
  return raw
    .replace(/\r\n/g, '\n')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Recursive character text splitter compatible with LangChain chunking principles.
 * Splits long content on sentence/word boundaries with deterministic overlap.
 */
export function chunkDocumentText(
  rawText: string,
  chunkSize = 520,
  chunkOverlap = 80
): string[] {
  const text = normalizeDocumentText(rawText);
  if (!text) return [];
  if (text.length <= chunkSize) return [text];

  const chunks: string[] = [];
  let start = 0;

  while (start < text.length) {
    let end = Math.min(start + chunkSize, text.length);

    if (end < text.length) {
      // Try to split cleanly on a sentence period or space near the end
      const sentenceBoundary = text.lastIndexOf('. ', end);
      if (sentenceBoundary > start + chunkSize * 0.5) {
        end = sentenceBoundary + 1;
      } else {
        const spaceBoundary = text.lastIndexOf(' ', end);
        if (spaceBoundary > start + chunkSize * 0.4) {
          end = spaceBoundary;
        }
      }
    }

    const slice = text.slice(start, end).trim();
    if (slice) {
      chunks.push(slice);
    }

    if (end >= text.length) break;
    start = Math.max(start + 1, end - chunkOverlap);
  }

  return chunks;
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

/**
 * Generates a 768-dimensional embedding vector using gemini-embedding-2.
 * Returns null if GEMINI_API_KEY is not configured or the provider fails.
 */
export async function generateTextEmbedding(text: string): Promise<number[] | null> {
  const ai = getGeminiClient();
  if (!ai) return null;

  try {
    const result = await ai.models.embedContent({
      model: 'gemini-embedding-2',
      contents: text,
      config: {
        outputDimensionality: 768,
      },
    });
    const values = result.embeddings?.[0]?.values;
    if (!values || values.length !== 768) {
      return null;
    }
    return values;
  } catch (error) {
    console.error('Embedding generation failed; falling back to keyword search:', error);
    return null;
  }
}

/**
 * Deterministic lexical relevance scorer used when embeddings or pgvector
 * are unavailable, ensuring resource retrieval always works reliably.
 */
export function scoreKeywordRelevance(query: string, documentText: string): number {
  const tokenize = (str: string) =>
    str
      .toLowerCase()
      .replace(/[^a-z0-9+#.\s-]/g, ' ')
      .split(/\s+/)
      .filter((t) => t.length >= 2);

  const queryTokens = Array.from(new Set(tokenize(query)));
  if (queryTokens.length === 0) return 0;

  const docLower = documentText.toLowerCase();
  const docTokens = new Set(tokenize(documentText));

  let matches = 0;
  for (const token of queryTokens) {
    if (docTokens.has(token)) {
      matches += 1.0;
    } else if (docLower.includes(token)) {
      matches += 0.6;
    }
  }

  return Number((matches / queryTokens.length).toFixed(4));
}

/**
 * Ingests / refreshes resource chunks in PostgreSQL and generates pgvector embeddings
 * when Gemini embedding service is available.
 */
export async function ingestResourceEmbeddings(): Promise<{
  processedResources: number;
  totalChunks: number;
  embeddedChunks: number;
  embeddingProviderAvailable: boolean;
}> {
  const allResources = await db
    .select({
      id: learningResources.id,
      skillId: learningResources.skillId,
      title: learningResources.title,
      provider: learningResources.provider,
      url: learningResources.url,
      topic: learningResources.topic,
      difficulty: learningResources.difficulty,
      resourceType: learningResources.resourceType,
      description: learningResources.description,
      contentBody: learningResources.contentBody,
      skillSlug: skills.slug,
    })
    .from(learningResources)
    .innerJoin(skills, eq(learningResources.skillId, skills.id));

  let totalChunks = 0;
  let embeddedChunks = 0;
  let embeddingProviderAvailable = Boolean(getGeminiClient());

  for (const resource of allResources) {
    const existing = await db
      .select({
        id: resourceChunks.id,
        content: resourceChunks.content,
        hasEmbedding: sql<boolean>`${resourceChunks.embedding} IS NOT NULL`,
      })
      .from(resourceChunks)
      .where(eq(resourceChunks.resourceId, resource.id));

    if (existing.length === 0) {
      const fullDoc = `${resource.title} (${resource.provider}). Topic: ${resource.topic}. ${resource.description} ${resource.contentBody}`;
      const textChunks = chunkDocumentText(fullDoc, 520, 80);

      for (let idx = 0; idx < textChunks.length; idx++) {
        const content = textChunks[idx];
        const embedding = embeddingProviderAvailable
          ? await generateTextEmbedding(content)
          : null;
        if (!embedding && embeddingProviderAvailable) {
          embeddingProviderAvailable = false;
        }
        if (embedding) embeddedChunks += 1;

        await db.insert(resourceChunks).values({
          resourceId: resource.id,
          skillId: resource.skillId,
          chunkIndex: idx,
          content,
          tokenCount: Math.ceil(content.split(/\s+/).length * 1.3),
          metadata: {
            title: resource.title,
            provider: resource.provider,
            url: resource.url,
            topic: resource.topic,
            skillSlug: resource.skillSlug,
            resourceType: resource.resourceType,
            difficulty: resource.difficulty,
          },
          embedding: embedding ?? undefined,
        });
        totalChunks += 1;
      }
    } else {
      totalChunks += existing.length;
      for (const chunk of existing) {
        if (chunk.hasEmbedding) {
          embeddedChunks += 1;
        } else if (embeddingProviderAvailable) {
          const embedding = await generateTextEmbedding(chunk.content);
          if (embedding) {
            await db
              .update(resourceChunks)
              .set({ embedding })
              .where(eq(resourceChunks.id, chunk.id));
            embeddedChunks += 1;
          } else {
            embeddingProviderAvailable = false;
          }
        }
      }
    }
  }

  return {
    processedResources: allResources.length,
    totalChunks,
    embeddedChunks,
    embeddingProviderAvailable,
  };
}

/**
 * Retrieves top-k relevant educational resource chunks using pgvector cosine
 * similarity when vectors exist, automatically falling back to deterministic
 * lexical scoring when embeddings are unavailable.
 */
export async function retrieveRelevantChunks(params: {
  query: string;
  skillSlug?: string;
  limit?: number;
}): Promise<RagRetrievalResponse> {
  const limit = Math.max(1, Math.min(10, params.limit ?? 5));
  const cleanQuery = params.query.trim();

  try {
    // Check if embedded chunks exist in pgvector
    const [embeddedCountRow] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(resourceChunks)
      .where(sql`${resourceChunks.embedding} IS NOT NULL`);

    const hasVectors = (embeddedCountRow?.count ?? 0) > 0;

    if (hasVectors) {
      const queryEmbedding = await generateTextEmbedding(cleanQuery);
      if (queryEmbedding) {
        const vectorLiteral = `[${queryEmbedding.join(',')}]`;
        const similarityExpr = sql<number>`1 - (${resourceChunks.embedding} <=> ${vectorLiteral}::vector)`;

        const rows = await db
          .select({
            chunkId: resourceChunks.id,
            resourceId: resourceChunks.resourceId,
            content: resourceChunks.content,
            metadata: resourceChunks.metadata,
            similarity: similarityExpr,
          })
          .from(resourceChunks)
          .where(sql`${resourceChunks.embedding} IS NOT NULL`)
          .orderBy(sql`${resourceChunks.embedding} <=> ${vectorLiteral}::vector`)
          .limit(params.skillSlug ? limit * 3 : limit);

        const filtered = params.skillSlug
          ? rows
              .filter((r) => r.metadata.skillSlug === params.skillSlug)
              .concat(rows.filter((r) => r.metadata.skillSlug !== params.skillSlug))
              .slice(0, limit)
          : rows.slice(0, limit);

        if (filtered.length > 0) {
          return {
            mode: 'vector_pgvector',
            fallbackReason: null,
            chunks: filtered.map((r) => ({
              chunkId: r.chunkId,
              resourceId: r.resourceId,
              title: r.metadata.title,
              provider: r.metadata.provider,
              url: r.metadata.url,
              topic: r.metadata.topic,
              skillSlug: r.metadata.skillSlug,
              resourceType: r.metadata.resourceType,
              difficulty: r.metadata.difficulty,
              excerpt: r.content,
              score: Number(Math.max(0, Math.min(1, Number(r.similarity) || 0)).toFixed(3)),
              retrievalMode: 'vector_pgvector',
            })),
          };
        }
      }
    }

    // Fallback: keyword-based lookup over stored resource_chunks
    const allChunks = await db
      .select({
        chunkId: resourceChunks.id,
        resourceId: resourceChunks.resourceId,
        content: resourceChunks.content,
        metadata: resourceChunks.metadata,
      })
      .from(resourceChunks);

    const scored = allChunks
      .map((row) => {
        const searchable = `${row.metadata.title} ${row.metadata.topic} ${row.metadata.skillSlug} ${row.content}`;
        let score = scoreKeywordRelevance(cleanQuery, searchable);
        if (params.skillSlug && row.metadata.skillSlug === params.skillSlug) {
          score += 0.35;
        }
        return { row, score };
      })
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);

    return {
      mode: 'keyword_fallback',
      fallbackReason: hasVectors
        ? 'Embedding provider was unavailable for this query; used verified keyword retrieval.'
        : 'Vector embeddings have not been indexed yet; using verified keyword retrieval (run Index Vectors to enable pgvector semantic search).',
      chunks: scored.map(({ row, score }) => ({
        chunkId: row.chunkId,
        resourceId: row.resourceId,
        title: row.metadata.title,
        provider: row.metadata.provider,
        url: row.metadata.url,
        topic: row.metadata.topic,
        skillSlug: row.metadata.skillSlug,
        resourceType: row.metadata.resourceType,
        difficulty: row.metadata.difficulty,
        excerpt: row.content,
        score: Number(Math.min(1, score).toFixed(3)),
        retrievalMode: 'keyword_fallback',
      })),
    };
  } catch (error) {
    console.error('RAG chunk retrieval failed:', error);
    throw new Error('Unable to search learning resources right now.', { cause: error });
  }
}
