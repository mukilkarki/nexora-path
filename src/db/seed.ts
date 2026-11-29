import { sql } from 'drizzle-orm';
import { db } from './index.ts';
import {
  careers,
  skills,
  careerSkills,
  skillPrerequisites,
  learningResources,
  resourceChunks,
  projects,
} from './schema.ts';
import {
  SEED_CAREERS,
  SEED_SKILLS,
  SEED_CAREER_SKILLS,
  SEED_RESOURCES,
  SEED_PROJECTS,
} from './seedData.ts';
import { chunkDocumentText } from '../server/engines/ragEngine.ts';

let seedPromise: Promise<void> | null = null;
let hasVerifiedSeed = false;

/**
 * Idempotently seeds all structured career knowledge, skills, prerequisites,
 * verified learning resources, initial text chunks, and practical projects.
 * Safe to invoke lazily on first API request without blocking server startup.
 */
export async function ensureSeeded(): Promise<void> {
  if (hasVerifiedSeed) return;
  if (seedPromise) return seedPromise;

  seedPromise = runSeedInternal()
    .then(() => {
      hasVerifiedSeed = true;
    })
    .catch((err) => {
      seedPromise = null;
      throw err;
    });

  return seedPromise;
}

async function runSeedInternal(): Promise<void> {
  // Single-roundtrip fast check: if careers, skills, resources, chunks, and projects already exist, skip writes
  const fastCheckResult = await db.execute<{
    careers_count: number;
    skills_count: number;
    resources_count: number;
    chunks_count: number;
    projects_count: number;
    tagged_projects_count: number;
  }>(sql`
    SELECT
      (SELECT count(*)::int FROM careers) AS careers_count,
      (SELECT count(*)::int FROM skills) AS skills_count,
      (SELECT count(*)::int FROM learning_resources) AS resources_count,
      (SELECT count(*)::int FROM resource_chunks) AS chunks_count,
      (SELECT count(*)::int FROM projects) AS projects_count,
      (SELECT count(*)::int FROM projects WHERE jsonb_array_length(departments) > 0) AS tagged_projects_count
  `);

  const counts = fastCheckResult.rows[0];
  if (
    counts &&
    Number(counts.careers_count) >= SEED_CAREERS.length &&
    Number(counts.skills_count) >= SEED_SKILLS.length &&
    Number(counts.resources_count) >= SEED_RESOURCES.length &&
    Number(counts.chunks_count) >= SEED_RESOURCES.length &&
    Number(counts.projects_count) >= SEED_PROJECTS.length &&
    Number(counts.tagged_projects_count) >= SEED_PROJECTS.length
  ) {
    return;
  }

  // 1. Bulk upsert careers
  const careerRows = await db
    .insert(careers)
    .values(
      SEED_CAREERS.map((c) => ({
        slug: c.slug,
        title: c.title,
        tagline: c.tagline,
        description: c.description,
        targetAudience: c.targetAudience,
        estimatedMonths: c.estimatedMonths,
        accentColor: c.accentColor,
        imageKey: c.imageKey,
      }))
    )
    .onConflictDoUpdate({
      target: careers.slug,
      set: {
        title: sql`excluded.title`,
        tagline: sql`excluded.tagline`,
        description: sql`excluded.description`,
        targetAudience: sql`excluded.target_audience`,
        estimatedMonths: sql`excluded.estimated_months`,
        accentColor: sql`excluded.accent_color`,
        imageKey: sql`excluded.image_key`,
      },
    })
    .returning({ id: careers.id, slug: careers.slug });

  const careerIdBySlug = new Map(careerRows.map((row) => [row.slug, row.id]));

  // 2. Bulk upsert skills
  const skillRows = await db
    .insert(skills)
    .values(
      SEED_SKILLS.map((s) => ({
        slug: s.slug,
        name: s.name,
        description: s.description,
        category: s.category,
        relatedSkills: s.relatedSkills,
      }))
    )
    .onConflictDoUpdate({
      target: skills.slug,
      set: {
        name: sql`excluded.name`,
        description: sql`excluded.description`,
        category: sql`excluded.category`,
        relatedSkills: sql`excluded.related_skills`,
      },
    })
    .returning({ id: skills.id, slug: skills.slug });

  const skillIdBySlug = new Map(skillRows.map((row) => [row.slug, row.id]));

  // 3. Bulk upsert career_skills mappings
  const careerSkillValues = SEED_CAREER_SKILLS.flatMap((cs) => {
    const careerId = careerIdBySlug.get(cs.careerSlug);
    const skillId = skillIdBySlug.get(cs.skillSlug);
    if (!careerId || !skillId) return [];
    return [
      {
        careerId,
        skillId,
        recommendedProficiency: cs.recommendedProficiency,
        priority: cs.priority,
        stageOrder: cs.stageOrder,
        careerRelevance: cs.careerRelevance,
        estimatedHours: cs.estimatedHours,
      },
    ];
  });

  if (careerSkillValues.length > 0) {
    await db
      .insert(careerSkills)
      .values(careerSkillValues)
      .onConflictDoUpdate({
        target: [careerSkills.careerId, careerSkills.skillId],
        set: {
          recommendedProficiency: sql`excluded.recommended_proficiency`,
          priority: sql`excluded.priority`,
          stageOrder: sql`excluded.stage_order`,
          careerRelevance: sql`excluded.career_relevance`,
          estimatedHours: sql`excluded.estimated_hours`,
        },
      });
  }

  // 4. Bulk upsert skill prerequisites
  const prerequisiteValues = SEED_SKILLS.flatMap((s) => {
    const skillId = skillIdBySlug.get(s.slug);
    if (!skillId) return [];
    return s.prerequisites.flatMap((prereqSlug) => {
      const prerequisiteSkillId = skillIdBySlug.get(prereqSlug);
      if (!prerequisiteSkillId) return [];
      return [{ skillId, prerequisiteSkillId }];
    });
  });

  if (prerequisiteValues.length > 0) {
    await db
      .insert(skillPrerequisites)
      .values(prerequisiteValues)
      .onConflictDoNothing({
        target: [skillPrerequisites.skillId, skillPrerequisites.prerequisiteSkillId],
      });
  }

  // 5. Bulk upsert curated learning resources
  const resourceValues = SEED_RESOURCES.flatMap((r) => {
    const skillId = skillIdBySlug.get(r.skillSlug);
    if (!skillId) return [];
    return [
      {
        slug: r.slug,
        skillId,
        title: r.title,
        provider: r.provider,
        url: r.url,
        topic: r.topic,
        difficulty: r.difficulty,
        resourceType: r.resourceType,
        pricingTier: r.pricingTier ?? 'free',
        priceNote: r.priceNote ?? '100% Free',
        description: r.description,
        contentBody: r.contentBody,
        sourceMetadata: {
          curatedBy: 'Nexora Curriculum Board',
          verifiedDate: '2026-11-01',
          contentAccess: 'full_summary' as const,
        },
        isVerified: true,
      },
    ];
  });

  const resourceRows =
    resourceValues.length > 0
      ? await db
          .insert(learningResources)
          .values(resourceValues)
          .onConflictDoUpdate({
            target: learningResources.slug,
            set: {
              title: sql`excluded.title`,
              provider: sql`excluded.provider`,
              url: sql`excluded.url`,
              topic: sql`excluded.topic`,
              difficulty: sql`excluded.difficulty`,
              resourceType: sql`excluded.resource_type`,
              pricingTier: sql`excluded.pricing_tier`,
              priceNote: sql`excluded.price_note`,
              description: sql`excluded.description`,
              contentBody: sql`excluded.content_body`,
            },
          })
          .returning({
            id: learningResources.id,
            slug: learningResources.slug,
            skillId: learningResources.skillId,
          })
      : [];

  // 6. Bulk insert deterministic text chunks for any resources that do not yet have chunks
  const existingChunkResources = await db
    .selectDistinct({ resourceId: resourceChunks.resourceId })
    .from(resourceChunks);
  const seededResourceIds = new Set(existingChunkResources.map((row) => row.resourceId));
  const resourceBySlug = new Map(resourceRows.map((row) => [row.slug, row]));

  const chunkValues: Array<typeof resourceChunks.$inferInsert> = [];
  for (const r of SEED_RESOURCES) {
    const resourceRow = resourceBySlug.get(r.slug);
    if (!resourceRow || seededResourceIds.has(resourceRow.id)) continue;

    const fullDoc = `${r.title} (${r.provider}). Topic: ${r.topic}. ${r.description} ${r.contentBody}`;
    const chunks = chunkDocumentText(fullDoc, 520, 80);
    for (let i = 0; i < chunks.length; i++) {
      chunkValues.push({
        resourceId: resourceRow.id,
        skillId: resourceRow.skillId,
        chunkIndex: i,
        content: chunks[i],
        tokenCount: Math.ceil(chunks[i].split(/\s+/).length * 1.3),
        metadata: {
          title: r.title,
          provider: r.provider,
          url: r.url,
          topic: r.topic,
          skillSlug: r.skillSlug,
          resourceType: r.resourceType,
          difficulty: r.difficulty,
        },
      });
    }
  }

  if (chunkValues.length > 0) {
    await db.insert(resourceChunks).values(chunkValues);
  }

  // 7. Bulk upsert practical projects
  const projectValues = SEED_PROJECTS.flatMap((p) => {
    const careerId = careerIdBySlug.get(p.careerSlug);
    if (!careerId) return [];
    return [
      {
        slug: p.slug,
        careerId,
        title: p.title,
        description: p.description,
        difficulty: p.difficulty,
        skillsPracticed: p.skillsPracticed,
        departments: p.departments,
        prerequisites: p.prerequisites,
        expectedOutcome: p.expectedOutcome,
        developmentStages: p.developmentStages,
        estimatedHours: p.estimatedHours,
      },
    ];
  });

  if (projectValues.length > 0) {
    await db
      .insert(projects)
      .values(projectValues)
      .onConflictDoUpdate({
        target: projects.slug,
        set: {
          title: sql`excluded.title`,
          description: sql`excluded.description`,
          difficulty: sql`excluded.difficulty`,
          skillsPracticed: sql`excluded.skills_practiced`,
          departments: sql`excluded.departments`,
          prerequisites: sql`excluded.prerequisites`,
          expectedOutcome: sql`excluded.expected_outcome`,
          developmentStages: sql`excluded.development_stages`,
          estimatedHours: sql`excluded.estimated_hours`,
        },
      });
  }
}
