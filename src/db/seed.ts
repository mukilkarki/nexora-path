import { eq, sql } from 'drizzle-orm';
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
  // Fast check: if careers, skills, resources, and projects already exist, skip full write
  const [careerCountRow] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(careers);
  const [skillCountRow] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(skills);
  const [resourceCountRow] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(learningResources);
  const [chunkCountRow] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(resourceChunks);
  const [projectCountRow] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(projects);
  const [taggedProjectsRow] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(projects)
    .where(sql`jsonb_array_length(${projects.departments}) > 0`);

  if (
    (careerCountRow?.count ?? 0) >= SEED_CAREERS.length &&
    (skillCountRow?.count ?? 0) >= SEED_SKILLS.length &&
    (resourceCountRow?.count ?? 0) >= SEED_RESOURCES.length &&
    (chunkCountRow?.count ?? 0) >= SEED_RESOURCES.length &&
    (projectCountRow?.count ?? 0) >= SEED_PROJECTS.length &&
    (taggedProjectsRow?.count ?? 0) >= SEED_PROJECTS.length
  ) {
    return;
  }

  // 1. Upsert careers
  const careerIdBySlug = new Map<string, string>();
  for (const c of SEED_CAREERS) {
    const [row] = await db
      .insert(careers)
      .values({
        slug: c.slug,
        title: c.title,
        tagline: c.tagline,
        description: c.description,
        targetAudience: c.targetAudience,
        estimatedMonths: c.estimatedMonths,
        accentColor: c.accentColor,
        imageKey: c.imageKey,
      })
      .onConflictDoUpdate({
        target: careers.slug,
        set: {
          title: c.title,
          tagline: c.tagline,
          description: c.description,
          targetAudience: c.targetAudience,
          estimatedMonths: c.estimatedMonths,
          accentColor: c.accentColor,
          imageKey: c.imageKey,
        },
      })
      .returning({ id: careers.id, slug: careers.slug });
    careerIdBySlug.set(row.slug, row.id);
  }

  // 2. Upsert skills
  const skillIdBySlug = new Map<string, string>();
  for (const s of SEED_SKILLS) {
    const [row] = await db
      .insert(skills)
      .values({
        slug: s.slug,
        name: s.name,
        description: s.description,
        category: s.category,
        relatedSkills: s.relatedSkills,
      })
      .onConflictDoUpdate({
        target: skills.slug,
        set: {
          name: s.name,
          description: s.description,
          category: s.category,
          relatedSkills: s.relatedSkills,
        },
      })
      .returning({ id: skills.id, slug: skills.slug });
    skillIdBySlug.set(row.slug, row.id);
  }

  // 3. Upsert career_skills mappings
  for (const cs of SEED_CAREER_SKILLS) {
    const careerId = careerIdBySlug.get(cs.careerSlug);
    const skillId = skillIdBySlug.get(cs.skillSlug);
    if (!careerId || !skillId) continue;

    await db
      .insert(careerSkills)
      .values({
        careerId,
        skillId,
        recommendedProficiency: cs.recommendedProficiency,
        priority: cs.priority,
        stageOrder: cs.stageOrder,
        careerRelevance: cs.careerRelevance,
        estimatedHours: cs.estimatedHours,
      })
      .onConflictDoUpdate({
        target: [careerSkills.careerId, careerSkills.skillId],
        set: {
          recommendedProficiency: cs.recommendedProficiency,
          priority: cs.priority,
          stageOrder: cs.stageOrder,
          careerRelevance: cs.careerRelevance,
          estimatedHours: cs.estimatedHours,
        },
      });
  }

  // 4. Upsert skill prerequisites
  for (const s of SEED_SKILLS) {
    const skillId = skillIdBySlug.get(s.slug);
    if (!skillId) continue;
    for (const prereqSlug of s.prerequisites) {
      const prerequisiteSkillId = skillIdBySlug.get(prereqSlug);
      if (!prerequisiteSkillId) continue;
      await db
        .insert(skillPrerequisites)
        .values({
          skillId,
          prerequisiteSkillId,
        })
        .onConflictDoNothing({
          target: [skillPrerequisites.skillId, skillPrerequisites.prerequisiteSkillId],
        });
    }
  }

  // 5. Upsert curated learning resources & deterministic chunks
  for (const r of SEED_RESOURCES) {
    const skillId = skillIdBySlug.get(r.skillSlug);
    if (!skillId) continue;

    const pricingTier = r.pricingTier ?? 'free';
    const priceNote = r.priceNote ?? '100% Free';

    const [resourceRow] = await db
      .insert(learningResources)
      .values({
        slug: r.slug,
        skillId,
        title: r.title,
        provider: r.provider,
        url: r.url,
        topic: r.topic,
        difficulty: r.difficulty,
        resourceType: r.resourceType,
        pricingTier,
        priceNote,
        description: r.description,
        contentBody: r.contentBody,
        sourceMetadata: {
          curatedBy: 'Nexora Curriculum Board',
          verifiedDate: '2026-11-01',
          contentAccess: 'full_summary',
        },
        isVerified: true,
      })
      .onConflictDoUpdate({
        target: learningResources.slug,
        set: {
          title: r.title,
          provider: r.provider,
          url: r.url,
          topic: r.topic,
          difficulty: r.difficulty,
          resourceType: r.resourceType,
          pricingTier,
          priceNote,
          description: r.description,
          contentBody: r.contentBody,
        },
      })
      .returning({ id: learningResources.id });

    const existingChunks = await db
      .select({ id: resourceChunks.id })
      .from(resourceChunks)
      .where(eq(resourceChunks.resourceId, resourceRow.id))
      .limit(1);

    if (existingChunks.length === 0) {
      const fullDoc = `${r.title} (${r.provider}). Topic: ${r.topic}. ${r.description} ${r.contentBody}`;
      const chunks = chunkDocumentText(fullDoc, 520, 80);
      for (let i = 0; i < chunks.length; i++) {
        await db.insert(resourceChunks).values({
          resourceId: resourceRow.id,
          skillId,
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
  }

  // 6. Upsert practical projects
  for (const p of SEED_PROJECTS) {
    const careerId = careerIdBySlug.get(p.careerSlug);
    if (!careerId) continue;

    await db
      .insert(projects)
      .values({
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
      })
      .onConflictDoUpdate({
        target: projects.slug,
        set: {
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
      });
  }
}
