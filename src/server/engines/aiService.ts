import { GoogleGenAI, Type } from '@google/genai';
import { z } from 'zod';
import type { SkillGapSummary } from './skillGapEngine.ts';
import type { GeneratedRoadmapPlan } from './roadmapEngine.ts';
import type { RetrievedChunkResult } from './ragEngine.ts';

const MODEL_NAME = 'gemini-4-hydrogen';
const FAST_MODEL_NAME = 'gemini-3.1-flash-lite';

export interface WebGroundingSource {
  title: string;
  uri: string;
}

function extractGroundingWebSources(response: unknown): WebGroundingSource[] {
  const candidates = (
    response as {
      candidates?: Array<{
        groundingMetadata?: {
          groundingChunks?: Array<{
            web?: { uri?: string; title?: string };
          }>;
        };
      }>;
    }
  )?.candidates;

  const chunks = candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
  const seen = new Set<string>();
  const sources: WebGroundingSource[] = [];

  for (const chunk of chunks) {
    const uri = chunk?.web?.uri?.trim();
    if (!uri || seen.has(uri)) continue;
    if (!uri.startsWith('https://') && !uri.startsWith('http://')) continue;
    seen.add(uri);
    sources.push({
      title: chunk?.web?.title?.trim() || uri,
      uri,
    });
  }

  return sources.slice(0, 8);
}

function createGeminiClient(): GoogleGenAI | null {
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

// Zod schemas enforcing strict structured outputs
const SkillGapExplanationSchema = z.object({
  executiveSummary: z.string().min(10),
  whyTopGapsMatter: z.array(
    z.object({
      skillName: z.string(),
      plainLanguageExplanation: z.string(),
      careerImpact: z.string(),
      firstWeekTip: z.string(),
    })
  ),
  encouragementNote: z.string(),
});

export type SkillGapExplanation = z.infer<typeof SkillGapExplanationSchema>;

const RoadmapEnrichmentSchema = z.object({
  personalizedSummary: z.string().min(10),
  stageNarratives: z.array(
    z.object({
      stageNumber: z.number().int().min(1).max(5),
      explanation: z.string().min(10),
    })
  ),
});

const RagAnswerSchema = z.object({
  answer: z.string().min(10),
  keyTakeaways: z.array(z.string()).min(1).max(5),
  citedResourceIds: z.array(z.string()),
  insufficientContext: z.boolean(),
});

export type RagGroundedAnswer = z.infer<typeof RagAnswerSchema>;

/**
 * Explains calculated skill gaps in plain language tailored to the student.
 * Strictly prohibits altering skill levels or inventing requirements.
 * Returns an honest fallback result if Gemini is unavailable.
 */
export async function explainSkillGapsWithAI(params: {
  studentName: string;
  academicYear: string;
  learningStyle: string;
  gapSummary: SkillGapSummary;
}): Promise<{
  mode: 'ai_enhanced' | 'rule_based';
  fallbackReason: string | null;
  explanation: SkillGapExplanation;
}> {
  const topGaps = params.gapSummary.gaps.filter((g) => g.gap > 0).slice(0, 4);

  const buildRuleBasedFallback = (reason: string): {
    mode: 'rule_based';
    fallbackReason: string;
    explanation: SkillGapExplanation;
  } => ({
    mode: 'rule_based',
    fallbackReason: reason,
    explanation: {
      executiveSummary: `Based on your self-assessment for ${params.gapSummary.careerTitle}, your current deterministic readiness is ${params.gapSummary.overallReadiness}% (${params.gapSummary.skillsMeetingTarget} of ${params.gapSummary.totalSkills} skills meet target level). Focusing on your ${params.gapSummary.criticalGapCount} critical foundation gaps first will unlock advanced coursework cleanly.`,
      whyTopGapsMatter: topGaps.map((g) => ({
        skillName: g.skillName,
        plainLanguageExplanation: `You currently self-assessed at ${g.currentLevelLabel} while ${params.gapSummary.careerTitle} roles expect ${g.requiredLevelLabel} (a ${g.gap}-level gap).`,
        careerImpact: `${g.skillName} carries a ${g.careerRelevance}/100 relevance weight in this track and supports downstream stage ${g.stageOrder}+ topics.`,
        firstWeekTip: g.recommendedAction,
      })),
      encouragementNote:
        'Remember: self-assessments are a starting map, not a final grade. Re-run your assessment after completing each roadmap stage to watch your readiness grow.',
    },
  });

  const ai = createGeminiClient();
  if (!ai) {
    return buildRuleBasedFallback(
      'AI provider key is not configured on the server; displaying deterministic rule-based gap guidance.'
    );
  }

  if (topGaps.length === 0) {
    return buildRuleBasedFallback(
      'All target skills currently meet required proficiency; no gap remediation narrative needed.'
    );
  }

  try {
    const prompt = [
      `Student: ${params.studentName || 'College Student'} (${params.academicYear}), Preferred learning style: ${params.learningStyle}.`,
      `Target Career: ${params.gapSummary.careerTitle}. Deterministic Readiness: ${params.gapSummary.overallReadiness}%.`,
      `Calculated top skill gaps (DO NOT change any levels, numbers, or skill names):`,
      JSON.stringify(
        topGaps.map((g) => ({
          skillName: g.skillName,
          currentLevel: g.currentLevelLabel,
          requiredLevel: g.requiredLevelLabel,
          gap: g.gap,
          priority: g.priorityLabel,
          missingPrerequisites: g.missingPrerequisites,
        }))
      ),
      `Write a concise, practical, encouraging explanation in plain English explaining why these exact gaps matter for a ${params.academicYear} student and give one concrete first-week study action per skill. Never invent URLs, certifications, or new skill requirements.`,
    ].join('\n');

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        systemInstruction:
          'You are an academic engineering advisor for NEXORA PATH. Ground every statement strictly in the provided calculated skill gaps. Never alter scores, fabricate URLs, or claim certifications.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            executiveSummary: { type: Type.STRING },
            whyTopGapsMatter: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  skillName: { type: Type.STRING },
                  plainLanguageExplanation: { type: Type.STRING },
                  careerImpact: { type: Type.STRING },
                  firstWeekTip: { type: Type.STRING },
                },
                required: [
                  'skillName',
                  'plainLanguageExplanation',
                  'careerImpact',
                  'firstWeekTip',
                ],
              },
            },
            encouragementNote: { type: Type.STRING },
          },
          required: ['executiveSummary', 'whyTopGapsMatter', 'encouragementNote'],
        },
      },
    });

    const parsed = SkillGapExplanationSchema.safeParse(JSON.parse(response.text ?? '{}'));
    if (!parsed.success) {
      return buildRuleBasedFallback(
        'AI response did not match required JSON schema; reverted cleanly to deterministic guidance.'
      );
    }

    return {
      mode: 'ai_enhanced',
      fallbackReason: null,
      explanation: parsed.data,
    };
  } catch (error) {
    console.error('Gemini skill-gap explanation failed:', error);
    return buildRuleBasedFallback(
      'AI explanation service is temporarily unavailable; displaying deterministic rule-based guidance.'
    );
  }
}

/**
 * Optionally enhances a deterministically generated roadmap with personalized
 * stage narratives and study summary. Never reorders skills, changes gaps,
 * or alters prerequisite structure.
 */
export async function enrichRoadmapWithAI(params: {
  plan: GeneratedRoadmapPlan;
  studentName: string;
  academicYear: string;
  learningStyle: string;
  careerGoal: string;
}): Promise<{
  plan: GeneratedRoadmapPlan;
  generationMode: 'ai_enhanced' | 'rule_based';
  aiFallbackReason: string | null;
}> {
  const ai = createGeminiClient();
  if (!ai) {
    return {
      plan: params.plan,
      generationMode: 'rule_based',
      aiFallbackReason:
        'AI provider is not configured; generated using deterministic prerequisite-aware roadmap rules.',
    };
  }

  try {
    const prompt = [
      `Personalize explanations for this deterministically ordered learning roadmap.`,
      `Student: ${params.studentName || 'Student'} (${params.academicYear}), Learning Style: ${params.learningStyle}, Goal: ${params.careerGoal || params.plan.title}, Weekly Study Budget: ${params.plan.weeklyHours} hrs/week.`,
      `Stages and fixed skills (DO NOT change stage order or add unverified URLs):`,
      JSON.stringify(
        params.plan.stages.map((st) => ({
          stageNumber: st.stageNumber,
          title: st.title,
          estimatedWeeks: st.estimatedWeeks,
          skills: st.items.map((i) => `${i.title} (gap ${i.gapSize})`),
        }))
      ),
      `Return a concise personalizedSummary (2-3 sentences) and a practical 2-sentence explanation for each stageNumber tailored to their learning style and academic year.`,
    ].join('\n');

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        systemInstruction:
          'You personalize stage explanations for an already-computed curriculum roadmap. Never invent URLs, alter durations, or override prerequisite order.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            personalizedSummary: { type: Type.STRING },
            stageNarratives: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  stageNumber: { type: Type.INTEGER },
                  explanation: { type: Type.STRING },
                },
                required: ['stageNumber', 'explanation'],
              },
            },
          },
          required: ['personalizedSummary', 'stageNarratives'],
        },
      },
    });

    const parsed = RoadmapEnrichmentSchema.safeParse(JSON.parse(response.text ?? '{}'));
    if (!parsed.success) {
      return {
        plan: params.plan,
        generationMode: 'rule_based',
        aiFallbackReason:
          'AI enrichment output failed schema validation; retained deterministic roadmap.',
      };
    }

    const narrativeByStage = new Map(
      parsed.data.stageNarratives.map((n) => [n.stageNumber, n.explanation])
    );

    const enrichedStages = params.plan.stages.map((st) => ({
      ...st,
      aiExplanation: narrativeByStage.get(st.stageNumber) ?? null,
    }));

    return {
      plan: {
        ...params.plan,
        summary: parsed.data.personalizedSummary,
        stages: enrichedStages,
      },
      generationMode: 'ai_enhanced',
      aiFallbackReason: null,
    };
  } catch (error) {
    console.error('Gemini roadmap enrichment failed:', error);
    return {
      plan: params.plan,
      generationMode: 'rule_based',
      aiFallbackReason:
        'AI narrative service was unavailable; roadmap built with full rule-based engine.',
    };
  }
}

/**
 * Generates a grounded study recommendation strictly from retrieved RAG chunks.
 * Enforces citation verification against actual retrieved resource IDs so URLs
 * and citations can never be hallucinated.
 */
export async function synthesizeGroundedRagAnswer(params: {
  query: string;
  careerTitle?: string;
  retrievedChunks: RetrievedChunkResult[];
}): Promise<{
  mode: 'ai_enhanced' | 'rule_based';
  fallbackReason: string | null;
  synthesis: RagGroundedAnswer;
  verifiedCitations: Array<{
    resourceId: string;
    title: string;
    provider: string;
    url: string;
    topic: string;
  }>;
}> {
  const uniqueSourcesMap = new Map<
    string,
    { resourceId: string; title: string; provider: string; url: string; topic: string }
  >();
  for (const chunk of params.retrievedChunks) {
    if (!uniqueSourcesMap.has(chunk.resourceId)) {
      uniqueSourcesMap.set(chunk.resourceId, {
        resourceId: chunk.resourceId,
        title: chunk.title,
        provider: chunk.provider,
        url: chunk.url,
        topic: chunk.topic,
      });
    }
  }

  if (params.retrievedChunks.length === 0) {
    return {
      mode: 'rule_based',
      fallbackReason: 'No matching verified resources were found in the curriculum library for this query.',
      synthesis: {
        answer:
          'No curated educational passages matched your query closely enough to provide a grounded synthesis. Try searching by a specific skill name such as JavaScript, SQL, Python, PyTorch, Embedded C, or I2C.',
        keyTakeaways: ['Select a skill filter or broaden your search terms to explore curated documentation.'],
        citedResourceIds: [],
        insufficientContext: true,
      },
      verifiedCitations: [],
    };
  }

  const allCitations = Array.from(uniqueSourcesMap.values());

  const buildFallback = (reason: string) => ({
    mode: 'rule_based' as const,
    fallbackReason: reason,
    synthesis: {
      answer: `Found ${allCitations.length} verified curriculum resource${allCitations.length === 1 ? '' : 's'} matching "${params.query}". Start with ${allCitations[0].title} (${allCitations[0].provider}), which covers ${allCitations[0].topic}.`,
      keyTakeaways: params.retrievedChunks.slice(0, 3).map((c) => `${c.title}: ${c.excerpt.slice(0, 170)}...`),
      citedResourceIds: allCitations.map((c) => c.resourceId),
      insufficientContext: false,
    },
    verifiedCitations: allCitations,
  });

  const ai = createGeminiClient();
  if (!ai) {
    return buildFallback('AI provider key not configured; showing directly retrieved verified passages.');
  }

  try {
    const contextPayload = params.retrievedChunks.map((c) => ({
      resourceId: c.resourceId,
      title: c.title,
      provider: c.provider,
      topic: c.topic,
      excerpt: c.excerpt,
    }));

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: `Student Question: "${params.query}"\nTarget Career Context: ${params.careerTitle || 'General Engineering'}\n\nVerified Retrieved Context:\n${JSON.stringify(contextPayload)}\n\nAnswer the student using ONLY the retrieved passages above. Only put resourceIds from the retrieved context into citedResourceIds. If the context does not answer the question, set insufficientContext to true.`,
      config: {
        systemInstruction:
          'You are a grounded educational RAG assistant. Only state facts supported by the provided retrieved passages. Never invent URLs, resources, or citations outside the provided resourceIds.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            answer: { type: Type.STRING },
            keyTakeaways: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            citedResourceIds: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            insufficientContext: { type: Type.BOOLEAN },
          },
          required: ['answer', 'keyTakeaways', 'citedResourceIds', 'insufficientContext'],
        },
      },
    });

    const parsed = RagAnswerSchema.safeParse(JSON.parse(response.text ?? '{}'));
    if (!parsed.success) {
      return buildFallback('AI synthesis failed schema validation; displaying verified retrieved excerpts.');
    }

    // Strictly verify every cited ID actually came from retrieved context
    const verifiedIds = parsed.data.citedResourceIds.filter((id) => uniqueSourcesMap.has(id));
    const verifiedCitations =
      verifiedIds.length > 0
        ? verifiedIds.map((id) => uniqueSourcesMap.get(id)!)
        : allCitations.slice(0, 3);

    return {
      mode: 'ai_enhanced',
      fallbackReason: null,
      synthesis: {
        ...parsed.data,
        citedResourceIds: verifiedCitations.map((c) => c.resourceId),
      },
      verifiedCitations,
    };
  } catch (error) {
    console.error('Gemini RAG synthesis failed:', error);
    return buildFallback('AI synthesis service is unavailable; displaying verified retrieved passages.');
  }
}

/**
 * Live web course & resource discovery grounded with Google Search via Gemini.
 * Returns up-to-date free & paid recommendations plus clickable web citations
 * extracted directly from groundingMetadata.groundingChunks.
 */
export async function searchLiveCoursesWithGoogle(params: {
  query: string;
  careerTitle: string;
  department: string;
  academicYear: string;
  pricingPreference: 'all' | 'free' | 'paid';
}): Promise<{
  mode: 'google_search_grounded' | 'unavailable';
  answer: string;
  webSources: WebGroundingSource[];
  fallbackReason: string | null;
}> {
  const ai = createGeminiClient();
  if (!ai) {
    return {
      mode: 'unavailable',
      answer:
        'Live Google Search course discovery requires GEMINI_API_KEY configured in server environment secrets. You can continue exploring the verified curated Free & Paid catalogue below.',
      webSources: [],
      fallbackReason: 'GEMINI_API_KEY is not configured on the server.',
    };
  }

  try {
    const pricingInstruction =
      params.pricingPreference === 'free'
        ? 'Focus primarily on 100% free university courses, official documentation, and open-source curricula.'
        : params.pricingPreference === 'paid'
          ? 'Focus on high-value paid specializations, workshops, or certifications (include typical price ranges and mention student discounts or financial aid where applicable).'
          : 'Recommend mostly top free courses (around 70-75%) alongside 1-2 standout paid/audit options, clearly labeling each as FREE, FREE TO AUDIT, or PAID with realistic cost notes.';

    const prompt = [
      `Student Profile: ${params.academicYear} engineering student in ${params.department || 'Engineering'}, targeting ${params.careerTitle || 'Software / Engineering'}.`,
      `Topic / Query: "${params.query}"`,
      pricingInstruction,
      `Structure your response clearly with:`,
      `1. Best Free Courses & Guides (3-4 picks with why each fits a ${params.academicYear} ${params.department || 'engineering'} student)`,
      `2. Worthwhile Paid / Certificate Options (1-2 picks with clear pricing/audit notes)`,
      `3. A concrete 2-week starting plan combining one course with a small hands-on build.`,
      `Keep it concise, practical, and strictly grounded in live Google Search results.`,
    ].join('\n');

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        systemInstruction:
          'You are a pragmatic academic & career advisor for NEXORA PATH. Use Google Search to find current, reputable engineering courses and documentation. Always distinguish Free vs Free-to-Audit vs Paid options clearly.',
      },
    });

    const answer = response.text?.trim();
    const webSources = extractGroundingWebSources(response);

    if (!answer) {
      return {
        mode: 'unavailable',
        answer: 'No live search summary was returned. Try a more specific skill or course query.',
        webSources,
        fallbackReason: 'Empty response from search-grounded model.',
      };
    }

    return {
      mode: 'google_search_grounded',
      answer,
      webSources,
      fallbackReason: null,
    };
  } catch (error) {
    console.error('Gemini Google Search course discovery failed:', error);
    return {
      mode: 'unavailable',
      answer:
        'Live Google Search discovery is temporarily unavailable. Use the verified Free & Paid curated catalogue below in the meantime.',
      webSources: [],
      fallbackReason: 'Search grounding request failed.',
    };
  }
}

/**
 * Multi-turn Gemini Career & Study Mentor chatbot grounded in the student's
 * persisted profile, skill gaps, roadmap progress, and optional Google Search.
 */
export async function chatWithCareerMentor(params: {
  messages: Array<{ role: 'user' | 'model'; text: string }>;
  speedMode: 'balanced' | 'fast';
  useWebSearch: boolean;
  studentContext: {
    fullName: string;
    college: string;
    department: string;
    academicYear: string;
    careerTitle: string;
    careerGoal: string;
    weeklyHours: number;
    learningStyle: string;
    overallReadiness: number | null;
    topGaps: string[];
    roadmapPercent: number | null;
    nextRoadmapTasks: string[];
  };
}): Promise<{
  mode: 'ai_live' | 'rule_based_fallback';
  modelUsed: string;
  reply: string;
  webSources: WebGroundingSource[];
  fallbackReason: string | null;
}> {
  const ai = createGeminiClient();
  const lastUserMsg =
    [...params.messages].reverse().find((m) => m.role === 'user')?.text ?? '';

  if (!ai) {
    const gapSummaryText =
      params.studentContext.topGaps.length > 0
        ? `Your top active skill gaps for ${params.studentContext.careerTitle || 'your track'} are: ${params.studentContext.topGaps.join(', ')}.`
        : 'Complete your skill assessment first so I can target your exact skill gaps.';

    return {
      mode: 'rule_based_fallback',
      modelUsed: 'rule-based-fallback',
      reply: `The live Gemini mentor requires GEMINI_API_KEY on the server, so here is grounded guidance from your saved profile (${params.studentContext.academicYear}, ${params.studentContext.department || 'Engineering'}): ${gapSummaryText} With ${params.studentContext.weeklyHours} hrs/week, focus on your next roadmap item${params.studentContext.nextRoadmapTasks[0] ? ` ("${params.studentContext.nextRoadmapTasks[0]}")` : ''} and pick a free course from Resources & RAG paired with a department-aligned project.`,
      webSources: [],
      fallbackReason: 'GEMINI_API_KEY is not configured on the server.',
    };
  }

  // When Google Search is enabled, always route through gemini-4-hydrogen
  const selectedModel =
    params.useWebSearch || params.speedMode === 'balanced' ? MODEL_NAME : FAST_MODEL_NAME;

  const systemInstruction = [
    'You are the NEXORA PATH Career & Study Mentor for college engineering students.',
    'Give clear, direct, structured, actionable advice tailored to the student profile below.',
    'Keep answers concise, practical, and honest. Never fabricate scores, grades, or unverified claims.',
    '',
    'Student Context (from PostgreSQL):',
    `- Name: ${params.studentContext.fullName || 'Student'}`,
    `- College: ${params.studentContext.college || 'Not specified'}`,
    `- Department: ${params.studentContext.department || 'Not specified'}`,
    `- Academic Year: ${params.studentContext.academicYear}`,
    `- Target Career: ${params.studentContext.careerTitle || 'Not selected yet'}`,
    `- Career Goal: ${params.studentContext.careerGoal || 'Not specified'}`,
    `- Weekly Study Budget: ${params.studentContext.weeklyHours} hours/week (${params.studentContext.learningStyle})`,
    `- Deterministic Readiness: ${params.studentContext.overallReadiness !== null ? `${params.studentContext.overallReadiness}%` : 'Assessment not completed yet'}`,
    `- Top Priority Skill Gaps: ${params.studentContext.topGaps.length > 0 ? params.studentContext.topGaps.join(', ') : 'None recorded yet'}`,
    `- Active Roadmap Completion: ${params.studentContext.roadmapPercent !== null ? `${params.studentContext.roadmapPercent}%` : 'No roadmap generated yet'}`,
    `- Next Upcoming Roadmap Tasks: ${params.studentContext.nextRoadmapTasks.length > 0 ? params.studentContext.nextRoadmapTasks.join('; ') : 'None yet'}`,
    '',
    'When recommending courses, prioritize high-quality free options first and clearly label paid or free-to-audit alternatives. When recommending projects, tailor them to both their target career and their engineering department.',
  ].join('\n');

  try {
    const contents = params.messages.slice(-20).map((m) => ({
      role: m.role,
      parts: [{ text: m.text }],
    }));

    const response = await ai.models.generateContent({
      model: selectedModel,
      contents,
      config: {
        systemInstruction,
        ...(params.useWebSearch ? { tools: [{ googleSearch: {} }] } : {}),
      },
    });

    const reply = response.text?.trim();
    const webSources = params.useWebSearch ? extractGroundingWebSources(response) : [];

    if (!reply) {
      return {
        mode: 'rule_based_fallback',
        modelUsed: selectedModel,
        reply: `I received an empty response while answering "${lastUserMsg.slice(0, 80)}". Please try rephrasing your question.`,
        webSources,
        fallbackReason: 'Empty model response.',
      };
    }

    return {
      mode: 'ai_live',
      modelUsed: selectedModel,
      reply,
      webSources,
      fallbackReason: null,
    };
  } catch (error) {
    console.error('Gemini Career Mentor chat failed:', error);
    return {
      mode: 'rule_based_fallback',
      modelUsed: selectedModel,
      reply:
        'The live Gemini mentor encountered a temporary error. Please retry in a moment, or check your Skill-Gap Analysis and Roadmap pages directly.',
      webSources: [],
      fallbackReason: 'AI request failed temporarily.',
    };
  }
}
