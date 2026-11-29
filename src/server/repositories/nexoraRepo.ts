import { and, asc, desc, eq, inArray, sql } from 'drizzle-orm';
import { db } from '../../db/index.ts';
import {
  assessments,
  careers,
  careerSkills,
  learningResources,
  profiles,
  projects,
  resourceChunks,
  roadmapItems,
  roadmaps,
  roadmapStages,
  skillPrerequisites,
  skills,
  studentProgress,
  studentSkills,
} from '../../db/schema.ts';
import {
  calculateSkillGaps,
  type CareerSkillRequirement,
  type ProficiencyLevel,
  type SkillGapSummary,
} from '../engines/skillGapEngine.ts';
import type { GeneratedRoadmapPlan } from '../engines/roadmapEngine.ts';

export interface ProfileRecord {
  id: string;
  uid: string;
  email: string;
  fullName: string;
  college: string;
  department: string;
  academicYear: string;
  interests: string[];
  careerGoal: string;
  selectedCareerId: string | null;
  learningStyle: string;
  weeklyHours: number;
  existingSkills: string[];
  onboardingCompleted: boolean;
  profileCompletionPercent: number;
  updatedAt: Date;
}

export function computeProfileCompletion(p: {
  fullName: string;
  college: string;
  department: string;
  academicYear: string;
  careerGoal: string;
  selectedCareerId: string | null;
  interests: string[];
  weeklyHours: number;
}): number {
  const checks = [
    p.fullName.trim().length >= 2,
    p.college.trim().length >= 2,
    p.department.trim().length >= 2,
    p.academicYear.trim().length >= 2,
    p.careerGoal.trim().length >= 3,
    Boolean(p.selectedCareerId),
    p.interests.length > 0,
    p.weeklyHours >= 2,
  ];
  const passed = checks.filter(Boolean).length;
  return Math.round((passed / checks.length) * 100);
}

export async function getCareersWithSkills() {
  try {
    const allCareers = await db.select().from(careers).orderBy(asc(careers.title));
    const allSkills = await db.select().from(skills);
    const allCareerSkills = await db
      .select()
      .from(careerSkills)
      .orderBy(asc(careerSkills.stageOrder), desc(careerSkills.priority));
    const allPrereqs = await db.select().from(skillPrerequisites);

    const skillMap = new Map(allSkills.map((s) => [s.id, s]));
    const prereqsBySkillId = new Map<string, string[]>();
    for (const edge of allPrereqs) {
      const list = prereqsBySkillId.get(edge.skillId) ?? [];
      const prereqSkill = skillMap.get(edge.prerequisiteSkillId);
      if (prereqSkill) {
        list.push(prereqSkill.name);
      }
      prereqsBySkillId.set(edge.skillId, list);
    }

    return allCareers.map((career) => {
      const mappedSkills = allCareerSkills
        .filter((cs) => cs.careerId === career.id)
        .map((cs) => {
          const sk = skillMap.get(cs.skillId);
          return {
            skillId: cs.skillId,
            slug: sk?.slug ?? '',
            name: sk?.name ?? '',
            description: sk?.description ?? '',
            category: sk?.category ?? '',
            relatedSkills: sk?.relatedSkills ?? [],
            prerequisites: prereqsBySkillId.get(cs.skillId) ?? [],
            recommendedProficiency: cs.recommendedProficiency as 1 | 2 | 3,
            priority: cs.priority,
            stageOrder: cs.stageOrder,
            careerRelevance: cs.careerRelevance,
            estimatedHours: cs.estimatedHours,
          };
        });

      return {
        ...career,
        skillCount: mappedSkills.length,
        totalBaseHours: mappedSkills.reduce((acc, s) => acc + s.estimatedHours, 0),
        skills: mappedSkills,
      };
    });
  } catch (error) {
    console.error('Failed to load careers catalogue:', error);
    throw new Error('Could not load career pathways right now.', { cause: error });
  }
}

export async function getCareerRequirements(careerId: string): Promise<{
  career: typeof careers.$inferSelect;
  requirements: CareerSkillRequirement[];
} | null> {
  try {
    const [career] = await db
      .select()
      .from(careers)
      .where(eq(careers.id, careerId))
      .limit(1);
    if (!career) return null;

    const csRows = await db
      .select({
        skillId: skills.id,
        skillSlug: skills.slug,
        skillName: skills.name,
        description: skills.description,
        category: skills.category,
        recommendedProficiency: careerSkills.recommendedProficiency,
        priority: careerSkills.priority,
        stageOrder: careerSkills.stageOrder,
        careerRelevance: careerSkills.careerRelevance,
        estimatedHours: careerSkills.estimatedHours,
      })
      .from(careerSkills)
      .innerJoin(skills, eq(careerSkills.skillId, skills.id))
      .where(eq(careerSkills.careerId, careerId))
      .orderBy(asc(careerSkills.stageOrder), desc(careerSkills.priority));

    const skillIds = csRows.map((r) => r.skillId);
    const allPrereqs =
      skillIds.length > 0
        ? await db
            .select({
              skillId: skillPrerequisites.skillId,
              prereqId: skillPrerequisites.prerequisiteSkillId,
              prereqSlug: skills.slug,
              prereqName: skills.name,
            })
            .from(skillPrerequisites)
            .innerJoin(skills, eq(skillPrerequisites.prerequisiteSkillId, skills.id))
            .where(inArray(skillPrerequisites.skillId, skillIds))
        : [];

    const prereqSlugsMap = new Map<string, string[]>();
    const prereqNamesMap = new Map<string, string[]>();
    for (const p of allPrereqs) {
      const slugs = prereqSlugsMap.get(p.skillId) ?? [];
      slugs.push(p.prereqSlug);
      prereqSlugsMap.set(p.skillId, slugs);

      const names = prereqNamesMap.get(p.skillId) ?? [];
      names.push(p.prereqName);
      prereqNamesMap.set(p.skillId, names);
    }

    const requirements: CareerSkillRequirement[] = csRows.map((r) => ({
      skillId: r.skillId,
      skillSlug: r.skillSlug,
      skillName: r.skillName,
      description: r.description,
      category: r.category,
      recommendedProficiency: r.recommendedProficiency as 1 | 2 | 3,
      priority: r.priority,
      stageOrder: r.stageOrder,
      careerRelevance: r.careerRelevance,
      estimatedHours: r.estimatedHours,
      prerequisiteSlugs: prereqSlugsMap.get(r.skillId) ?? [],
      prerequisiteNames: prereqNamesMap.get(r.skillId) ?? [],
    }));

    return { career, requirements };
  } catch (error) {
    console.error('Failed to fetch career requirements:', error);
    throw new Error('Could not load career skill requirements.', { cause: error });
  }
}

export async function getProfileById(profileId: string): Promise<ProfileRecord | null> {
  try {
    const [row] = await db
      .select()
      .from(profiles)
      .where(eq(profiles.id, profileId))
      .limit(1);
    if (!row) return null;

    return {
      ...row,
      profileCompletionPercent: computeProfileCompletion(row),
    };
  } catch (error) {
    console.error('Failed to load profile:', error);
    throw new Error('Unable to load student profile.', { cause: error });
  }
}

export async function updateProfileById(
  profileId: string,
  payload: Partial<{
    fullName: string;
    college: string;
    department: string;
    academicYear: string;
    interests: string[];
    careerGoal: string;
    selectedCareerId: string | null;
    learningStyle: string;
    weeklyHours: number;
    existingSkills: string[];
    onboardingCompleted: boolean;
  }>
): Promise<ProfileRecord> {
  try {
    const [updated] = await db
      .update(profiles)
      .set({
        ...payload,
        updatedAt: new Date(),
      })
      .where(eq(profiles.id, profileId))
      .returning();

    return {
      ...updated,
      profileCompletionPercent: computeProfileCompletion(updated),
    };
  } catch (error) {
    console.error('Failed to update profile:', error);
    throw new Error('Unable to save profile updates.', { cause: error });
  }
}

export async function getStudentAssessmentState(profileId: string, careerId?: string) {
  try {
    const profile = await getProfileById(profileId);
    const targetCareerId = careerId || profile?.selectedCareerId;
    if (!targetCareerId) {
      return { career: null, skills: [], latestAssessment: null };
    }

    const reqData = await getCareerRequirements(targetCareerId);
    if (!reqData) {
      return { career: null, skills: [], latestAssessment: null };
    }

    const existingStudentSkills = await db
      .select()
      .from(studentSkills)
      .where(eq(studentSkills.profileId, profileId));

    const skillEntryMap = new Map(existingStudentSkills.map((s) => [s.skillId, s]));

    const [latestAssessment] = await db
      .select()
      .from(assessments)
      .where(
        and(eq(assessments.profileId, profileId), eq(assessments.careerId, targetCareerId))
      )
      .orderBy(desc(assessments.createdAt))
      .limit(1);

    return {
      career: reqData.career,
      latestAssessment: latestAssessment ?? null,
      skills: reqData.requirements.map((req) => {
        const saved = skillEntryMap.get(req.skillId);
        return {
          ...req,
          currentProficiency: (saved?.proficiency ?? 0) as ProficiencyLevel,
          evidence: saved?.evidence ?? '',
          isAssessed: Boolean(saved),
        };
      }),
    };
  } catch (error) {
    console.error('Failed to load assessment state:', error);
    throw new Error('Unable to load skill assessment.', { cause: error });
  }
}

export async function saveStudentAssessment(params: {
  profileId: string;
  careerId: string;
  notes: string;
  entries: Array<{ skillId: string; proficiency: ProficiencyLevel; evidence: string }>;
}): Promise<{
  assessment: typeof assessments.$inferSelect;
  gapSummary: SkillGapSummary;
}> {
  try {
    const reqData = await getCareerRequirements(params.careerId);
    if (!reqData) {
      throw new Error('Selected career does not exist.');
    }

    const validSkillIds = new Set(reqData.requirements.map((r) => r.skillId));
    const sanitizedEntries = params.entries.filter((e) => validSkillIds.has(e.skillId));

    const gapSummary = calculateSkillGaps(
      reqData.career.title,
      reqData.requirements,
      sanitizedEntries
    );

    const [assessmentRow] = await db
      .insert(assessments)
      .values({
        profileId: params.profileId,
        careerId: params.careerId,
        status: 'completed',
        notes: params.notes,
        overallReadiness: gapSummary.overallReadiness,
        completedAt: new Date(),
        updatedAt: new Date(),
      })
      .returning();

    for (const entry of sanitizedEntries) {
      await db
        .insert(studentSkills)
        .values({
          profileId: params.profileId,
          assessmentId: assessmentRow.id,
          skillId: entry.skillId,
          proficiency: entry.proficiency,
          evidence: entry.evidence,
          updatedAt: new Date(),
        })
        .onConflictDoUpdate({
          target: [studentSkills.profileId, studentSkills.skillId],
          set: {
            assessmentId: assessmentRow.id,
            proficiency: entry.proficiency,
            evidence: entry.evidence,
            updatedAt: new Date(),
          },
        });
    }

    return { assessment: assessmentRow, gapSummary };
  } catch (error) {
    console.error('Failed to save assessment:', error);
    throw new Error('Unable to save skill assessment.', { cause: error });
  }
}

export async function getComputedSkillGaps(profileId: string, careerId?: string) {
  try {
    const profile = await getProfileById(profileId);
    const targetCareerId = careerId || profile?.selectedCareerId;
    if (!targetCareerId) return null;

    const reqData = await getCareerRequirements(targetCareerId);
    if (!reqData) return null;

    const savedSkills = await db
      .select()
      .from(studentSkills)
      .where(eq(studentSkills.profileId, profileId));

    const [latestAssessment] = await db
      .select()
      .from(assessments)
      .where(
        and(eq(assessments.profileId, profileId), eq(assessments.careerId, targetCareerId))
      )
      .orderBy(desc(assessments.createdAt))
      .limit(1);

    const gapSummary = calculateSkillGaps(
      reqData.career.title,
      reqData.requirements,
      savedSkills.map((s) => ({
        skillId: s.skillId,
        proficiency: s.proficiency as ProficiencyLevel,
        evidence: s.evidence,
      }))
    );

    return {
      career: reqData.career,
      requirements: reqData.requirements,
      latestAssessment: latestAssessment ?? null,
      gapSummary,
    };
  } catch (error) {
    console.error('Failed to compute skill gaps:', error);
    throw new Error('Unable to compute skill-gap analysis.', { cause: error });
  }
}

export async function persistGeneratedRoadmap(params: {
  profileId: string;
  careerId: string;
  assessmentId: string | null;
  plan: GeneratedRoadmapPlan;
  generationMode: 'ai_enhanced' | 'rule_based';
  aiFallbackReason: string | null;
}) {
  try {
    // Deactivate previous roadmaps for this user
    await db
      .update(roadmaps)
      .set({ isActive: false, updatedAt: new Date() })
      .where(and(eq(roadmaps.profileId, params.profileId), eq(roadmaps.isActive, true)));

    const [roadmapRow] = await db
      .insert(roadmaps)
      .values({
        profileId: params.profileId,
        careerId: params.careerId,
        assessmentId: params.assessmentId,
        title: params.plan.title,
        summary: params.plan.summary,
        weeklyHours: params.plan.weeklyHours,
        totalEstimatedHours: params.plan.totalEstimatedHours,
        totalEstimatedWeeks: params.plan.totalEstimatedWeeks,
        generationMode: params.generationMode,
        aiFallbackReason: params.aiFallbackReason,
        isActive: true,
        updatedAt: new Date(),
      })
      .returning();

    for (const stage of params.plan.stages) {
      const [stageRow] = await db
        .insert(roadmapStages)
        .values({
          roadmapId: roadmapRow.id,
          stageNumber: stage.stageNumber,
          title: stage.title,
          description: stage.description,
          aiExplanation: stage.aiExplanation,
          estimatedWeeks: stage.estimatedWeeks,
        })
        .returning();

      for (const item of stage.items) {
        await db.insert(roadmapItems).values({
          stageId: stageRow.id,
          roadmapId: roadmapRow.id,
          skillId: item.skillId,
          title: item.title,
          learningObjective: item.learningObjective,
          topics: item.topics,
          practicalAssignment: item.practicalAssignment,
          estimatedHours: item.estimatedHours,
          priority: item.priority,
          currentLevel: item.currentLevel,
          requiredLevel: item.requiredLevel,
          gapSize: item.gapSize,
          orderIndex: item.orderIndex,
          completed: false,
        });
      }
    }

    return await getActiveRoadmap(params.profileId);
  } catch (error) {
    console.error('Failed to persist roadmap:', error);
    throw new Error('Unable to save generated roadmap.', { cause: error });
  }
}

export async function getActiveRoadmap(profileId: string) {
  try {
    const [active] = await db
      .select()
      .from(roadmaps)
      .where(and(eq(roadmaps.profileId, profileId), eq(roadmaps.isActive, true)))
      .orderBy(desc(roadmaps.createdAt))
      .limit(1);

    if (!active) return null;

    const [career] = await db
      .select()
      .from(careers)
      .where(eq(careers.id, active.careerId))
      .limit(1);

    const stages = await db
      .select()
      .from(roadmapStages)
      .where(eq(roadmapStages.roadmapId, active.id))
      .orderBy(asc(roadmapStages.stageNumber));

    const items = await db
      .select({
        id: roadmapItems.id,
        stageId: roadmapItems.stageId,
        roadmapId: roadmapItems.roadmapId,
        skillId: roadmapItems.skillId,
        skillName: skills.name,
        skillSlug: skills.slug,
        title: roadmapItems.title,
        learningObjective: roadmapItems.learningObjective,
        topics: roadmapItems.topics,
        practicalAssignment: roadmapItems.practicalAssignment,
        estimatedHours: roadmapItems.estimatedHours,
        priority: roadmapItems.priority,
        currentLevel: roadmapItems.currentLevel,
        requiredLevel: roadmapItems.requiredLevel,
        gapSize: roadmapItems.gapSize,
        orderIndex: roadmapItems.orderIndex,
        completed: roadmapItems.completed,
        completedAt: roadmapItems.completedAt,
      })
      .from(roadmapItems)
      .leftJoin(skills, eq(roadmapItems.skillId, skills.id))
      .where(eq(roadmapItems.roadmapId, active.id))
      .orderBy(asc(roadmapItems.orderIndex));

    const skillIds = Array.from(
      new Set(items.map((i) => i.skillId).filter((id): id is string => Boolean(id)))
    );

    const matchedResources =
      skillIds.length > 0
        ? await db
            .select({
              id: learningResources.id,
              skillId: learningResources.skillId,
              title: learningResources.title,
              provider: learningResources.provider,
              url: learningResources.url,
              resourceType: learningResources.resourceType,
              difficulty: learningResources.difficulty,
            })
            .from(learningResources)
            .where(inArray(learningResources.skillId, skillIds))
        : [];

    const resourcesBySkill = new Map<string, typeof matchedResources>();
    for (const r of matchedResources) {
      const list = resourcesBySkill.get(r.skillId) ?? [];
      list.push(r);
      resourcesBySkill.set(r.skillId, list);
    }

    const totalItems = items.length;
    const completedItems = items.filter((i) => i.completed).length;
    const completionPercent =
      totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;

    return {
      ...active,
      careerTitle: career?.title ?? '',
      totalItems,
      completedItems,
      completionPercent,
      stages: stages.map((st) => {
        const stItems = items
          .filter((i) => i.stageId === st.id)
          .map((i) => ({
            ...i,
            resources: i.skillId ? resourcesBySkill.get(i.skillId) ?? [] : [],
          }));
        const stCompleted = stItems.filter((i) => i.completed).length;
        return {
          ...st,
          completedCount: stCompleted,
          totalCount: stItems.length,
          completionPercent:
            stItems.length > 0 ? Math.round((stCompleted / stItems.length) * 100) : 0,
          items: stItems,
        };
      }),
    };
  } catch (error) {
    console.error('Failed to load active roadmap:', error);
    throw new Error('Unable to load learning roadmap.', { cause: error });
  }
}

export async function toggleRoadmapItemCompletion(
  profileId: string,
  itemId: string,
  completed: boolean,
  reflectionNote?: string
) {
  try {
    // Strictly verify item belongs to a roadmap owned by this profile
    const [existing] = await db
      .select({
        itemId: roadmapItems.id,
        roadmapId: roadmapItems.roadmapId,
        ownerId: roadmaps.profileId,
      })
      .from(roadmapItems)
      .innerJoin(roadmaps, eq(roadmapItems.roadmapId, roadmaps.id))
      .where(and(eq(roadmapItems.id, itemId), eq(roadmaps.profileId, profileId)))
      .limit(1);

    if (!existing) {
      return null;
    }

    const now = new Date();
    const [updated] = await db
      .update(roadmapItems)
      .set({
        completed,
        completedAt: completed ? now : null,
      })
      .where(eq(roadmapItems.id, itemId))
      .returning();

    // Upsert corresponding student_progress audit entry
    const [progressRow] = await db
      .select()
      .from(studentProgress)
      .where(
        and(
          eq(studentProgress.profileId, profileId),
          eq(studentProgress.roadmapItemId, itemId)
        )
      )
      .limit(1);

    if (progressRow) {
      await db
        .update(studentProgress)
        .set({
          status: completed ? 'completed' : 'in_progress',
          reflectionNote: reflectionNote ?? progressRow.reflectionNote,
          completedAt: completed ? now : null,
          updatedAt: now,
        })
        .where(eq(studentProgress.id, progressRow.id));
    } else {
      await db.insert(studentProgress).values({
        profileId,
        roadmapItemId: itemId,
        entityType: 'roadmap_item',
        status: completed ? 'completed' : 'in_progress',
        reflectionNote: reflectionNote ?? '',
        completedAt: completed ? now : null,
        updatedAt: now,
      });
    }

    return updated;
  } catch (error) {
    console.error('Failed to update roadmap item progress:', error);
    throw new Error('Unable to update activity completion status.', { cause: error });
  }
}

export async function getResourcesCatalogue(filters: {
  skillSlug?: string;
  difficulty?: string;
  resourceType?: string;
  pricingTier?: string;
  search?: string;
  careerId?: string;
}) {
  try {
    const rows = await db
      .select({
        id: learningResources.id,
        slug: learningResources.slug,
        skillId: learningResources.skillId,
        skillSlug: skills.slug,
        skillName: skills.name,
        skillCategory: skills.category,
        title: learningResources.title,
        provider: learningResources.provider,
        url: learningResources.url,
        topic: learningResources.topic,
        difficulty: learningResources.difficulty,
        resourceType: learningResources.resourceType,
        pricingTier: learningResources.pricingTier,
        priceNote: learningResources.priceNote,
        description: learningResources.description,
        sourceMetadata: learningResources.sourceMetadata,
        isVerified: learningResources.isVerified,
      })
      .from(learningResources)
      .innerJoin(skills, eq(learningResources.skillId, skills.id))
      .orderBy(asc(learningResources.pricingTier), asc(skills.name), asc(learningResources.title));

    let careerSkillSet: Set<string> | null = null;
    if (filters.careerId) {
      const cs = await db
        .select({ skillId: careerSkills.skillId })
        .from(careerSkills)
        .where(eq(careerSkills.careerId, filters.careerId));
      careerSkillSet = new Set(cs.map((c) => c.skillId));
    }

    const searchLower = filters.search?.trim().toLowerCase() ?? '';

    const filtered = rows.filter((r) => {
      if (careerSkillSet && !careerSkillSet.has(r.skillId)) return false;
      if (filters.skillSlug && r.skillSlug !== filters.skillSlug) return false;
      if (filters.difficulty && r.difficulty !== filters.difficulty) return false;
      if (filters.resourceType && r.resourceType !== filters.resourceType) return false;
      if (filters.pricingTier && r.pricingTier !== filters.pricingTier) return false;
      if (searchLower) {
        const hay = `${r.title} ${r.provider} ${r.skillName} ${r.topic} ${r.description} ${r.priceNote}`.toLowerCase();
        if (!hay.includes(searchLower)) return false;
      }
      return true;
    });

    // Sort free first, then freemium, then paid so free resources lead naturally
    const tierOrder: Record<string, number> = { free: 1, freemium: 2, paid: 3 };
    filtered.sort((a, b) => {
      const ta = tierOrder[a.pricingTier] ?? 2;
      const tb = tierOrder[b.pricingTier] ?? 2;
      if (ta !== tb) return ta - tb;
      return a.skillName.localeCompare(b.skillName);
    });

    const [vectorStats] = await db
      .select({
        totalChunks: sql<number>`count(*)::int`,
        embeddedChunks: sql<number>`count(${resourceChunks.embedding})::int`,
      })
      .from(resourceChunks);

    const pricingCounts = filtered.reduce(
      (acc, r) => {
        if (r.pricingTier === 'free') acc.free += 1;
        else if (r.pricingTier === 'freemium') acc.freemium += 1;
        else acc.paid += 1;
        return acc;
      },
      { free: 0, freemium: 0, paid: 0 }
    );

    return {
      resources: filtered.map((r) => ({
        ...r,
        pricingTier: (r.pricingTier || 'free') as 'free' | 'freemium' | 'paid',
        priceNote: r.priceNote || '100% Free',
        sourceClassification: 'curated_verified' as const,
        reasonForRecommendation: `Verified ${r.pricingTier === 'free' ? 'free' : r.pricingTier === 'freemium' ? 'free-to-audit' : 'paid'} ${r.resourceType} for ${r.skillName} (${r.difficulty} level) covering ${r.topic}.`,
      })),
      pricingCounts,
      ragIndexStats: {
        totalChunks: vectorStats?.totalChunks ?? 0,
        embeddedChunks: vectorStats?.embeddedChunks ?? 0,
      },
    };
  } catch (error) {
    console.error('Failed to query resources:', error);
    throw new Error('Unable to load learning resources.', { cause: error });
  }
}

/**
 * Maps free-form student department text (e.g., "Computer Science & Engineering", "ECE", "Mechanical")
 * to canonical project department tags so matching works reliably for both dropdown and custom inputs.
 */
export function normalizeDepartmentTag(raw: string | undefined | null): string | null {
  if (!raw) return null;
  const v = raw.trim().toLowerCase();
  if (!v) return null;
  if (v.includes('ai') || v.includes('data science') || v.includes('machine learning') || v.includes('aiml')) {
    return 'AI & Data Science';
  }
  if (v.includes('ece') || v.includes('electronics & comm') || v.includes('electronics and comm') || v.includes('telecomm') || v.includes('vlsi')) {
    return 'ECE';
  }
  if (v.includes('eee') || v.includes('electrical') || v.includes('power') || v.includes('instrumentation')) {
    return 'EEE';
  }
  if (v.includes('mech') || v.includes('robot') || v.includes('mechatron') || v.includes('aero') || v.includes('industrial')) {
    return 'Mechanical & Mechatronics';
  }
  if (v === 'it' || v.includes('information tech') || v.includes('information science')) {
    return 'IT';
  }
  if (v.includes('cse') || v.includes('computer') || v.includes('software') || v === 'cs') {
    return 'CSE';
  }
  return raw.trim();
}

export async function getProjectsForStudent(
  profileId?: string,
  careerId?: string,
  departmentFilter?: string,
  allCareers?: boolean
) {
  try {
    let targetCareerId = allCareers ? undefined : careerId;
    let studentDepartmentTag: string | null = null;
    let gapSkillNames = new Set<string>();
    const progressByProjectId = new Map<
      string,
      { status: string; reflectionNote: string; completedAt: Date | null }
    >();

    if (profileId) {
      const profile = await getProfileById(profileId);
      if (!allCareers && !targetCareerId && profile?.selectedCareerId) {
        targetCareerId = profile.selectedCareerId;
      }
      studentDepartmentTag = normalizeDepartmentTag(profile?.department);

      const gapData = await getComputedSkillGaps(profileId, targetCareerId);
      if (gapData) {
        gapSkillNames = new Set(
          gapData.gapSummary.gaps
            .filter((g) => g.gap > 0)
            .map((g) => g.skillName.toLowerCase())
        );
      }

      const progRows = await db
        .select()
        .from(studentProgress)
        .where(
          and(
            eq(studentProgress.profileId, profileId),
            eq(studentProgress.entityType, 'project')
          )
        );
      for (const p of progRows) {
        if (p.projectId) {
          progressByProjectId.set(p.projectId, {
            status: p.status,
            reflectionNote: p.reflectionNote,
            completedAt: p.completedAt,
          });
        }
      }
    }

    const projectRows = await db
      .select({
        id: projects.id,
        slug: projects.slug,
        careerId: projects.careerId,
        careerTitle: careers.title,
        title: projects.title,
        description: projects.description,
        difficulty: projects.difficulty,
        skillsPracticed: projects.skillsPracticed,
        departments: projects.departments,
        prerequisites: projects.prerequisites,
        expectedOutcome: projects.expectedOutcome,
        developmentStages: projects.developmentStages,
        estimatedHours: projects.estimatedHours,
      })
      .from(projects)
      .innerJoin(careers, eq(projects.careerId, careers.id))
      .orderBy(asc(projects.estimatedHours));

    const normalizedFilterDept = normalizeDepartmentTag(departmentFilter);

    const filtered = projectRows.filter((p) => {
      if (targetCareerId && p.careerId !== targetCareerId) return false;
      if (normalizedFilterDept) {
        const matchesDept = (p.departments ?? []).some(
          (d) => d.toLowerCase() === normalizedFilterDept.toLowerCase()
        );
        if (!matchesDept) return false;
      }
      return true;
    });

    const enriched = filtered.map((p) => {
      const matchedGaps = p.skillsPracticed.filter((sk) =>
        gapSkillNames.has(sk.toLowerCase())
      );
      const projectDepartments = p.departments ?? [];
      const departmentMatch = Boolean(
        studentDepartmentTag &&
          projectDepartments.some(
            (d) => d.toLowerCase() === studentDepartmentTag!.toLowerCase()
          )
      );
      const prog = progressByProjectId.get(p.id);

      const reasonParts: string[] = [];
      if (departmentMatch && studentDepartmentTag) {
        reasonParts.push(`Tailored for ${studentDepartmentTag} students`);
      }
      if (matchedGaps.length > 0) {
        reasonParts.push(
          `bridges ${matchedGaps.length} active skill gap${matchedGaps.length === 1 ? '' : 's'} (${matchedGaps.join(', ')})`
        );
      } else if (reasonParts.length === 0) {
        reasonParts.push(
          `Core ${p.difficulty} portfolio build reinforcing ${p.skillsPracticed.slice(0, 3).join(', ')}`
        );
      }

      const rawReason = reasonParts.join(' and ');
      const recommendationReason =
        rawReason.charAt(0).toUpperCase() + rawReason.slice(1) + '.';

      return {
        ...p,
        departments: projectDepartments,
        departmentMatch,
        matchedGapSkills: matchedGaps,
        gapMatchCount: matchedGaps.length,
        recommendationReason,
        studentStatus: (prog?.status ?? 'not_started') as
          | 'not_started'
          | 'in_progress'
          | 'completed',
        reflectionNote: prog?.reflectionNote ?? '',
        completedAt: prog?.completedAt ?? null,
      };
    });

    // Rank by department match + active skill-gap matches first, then difficulty order
    const difficultyRank: Record<string, number> = {
      beginner: 1,
      intermediate: 2,
      advanced: 3,
    };

    return enriched.sort((a, b) => {
      const scoreA = a.gapMatchCount * 2 + (a.departmentMatch ? 2 : 0);
      const scoreB = b.gapMatchCount * 2 + (b.departmentMatch ? 2 : 0);
      if (scoreB !== scoreA) return scoreB - scoreA;
      return (difficultyRank[a.difficulty] ?? 2) - (difficultyRank[b.difficulty] ?? 2);
    });
  } catch (error) {
    console.error('Failed to load projects:', error);
    throw new Error('Unable to load practical projects.', { cause: error });
  }
}

export async function updateProjectProgress(params: {
  profileId: string;
  projectId: string;
  status: 'not_started' | 'in_progress' | 'completed';
  reflectionNote: string;
}) {
  try {
    const [proj] = await db
      .select({ id: projects.id })
      .from(projects)
      .where(eq(projects.id, params.projectId))
      .limit(1);
    if (!proj) return null;

    const now = new Date();
    const [existing] = await db
      .select()
      .from(studentProgress)
      .where(
        and(
          eq(studentProgress.profileId, params.profileId),
          eq(studentProgress.projectId, params.projectId)
        )
      )
      .limit(1);

    if (existing) {
      const [updated] = await db
        .update(studentProgress)
        .set({
          status: params.status,
          reflectionNote: params.reflectionNote,
          completedAt: params.status === 'completed' ? now : null,
          updatedAt: now,
        })
        .where(eq(studentProgress.id, existing.id))
        .returning();
      return updated;
    }

    const [created] = await db
      .insert(studentProgress)
      .values({
        profileId: params.profileId,
        projectId: params.projectId,
        entityType: 'project',
        status: params.status,
        reflectionNote: params.reflectionNote,
        completedAt: params.status === 'completed' ? now : null,
        updatedAt: now,
      })
      .returning();

    return created;
  } catch (error) {
    console.error('Failed to update project progress:', error);
    throw new Error('Unable to save project progress.', { cause: error });
  }
}

export async function getProgressDashboard(profileId: string) {
  try {
    const activeRoadmap = await getActiveRoadmap(profileId);
    const studentProjects = await getProjectsForStudent(profileId);

    const completedProjects = studentProjects.filter((p) => p.studentStatus === 'completed');
    const inProgressProjects = studentProjects.filter((p) => p.studentStatus === 'in_progress');

    const recentActivity = await db
      .select({
        id: studentProgress.id,
        entityType: studentProgress.entityType,
        status: studentProgress.status,
        reflectionNote: studentProgress.reflectionNote,
        completedAt: studentProgress.completedAt,
        updatedAt: studentProgress.updatedAt,
        roadmapItemTitle: roadmapItems.title,
        projectTitle: projects.title,
      })
      .from(studentProgress)
      .leftJoin(roadmapItems, eq(studentProgress.roadmapItemId, roadmapItems.id))
      .leftJoin(projects, eq(studentProgress.projectId, projects.id))
      .where(eq(studentProgress.profileId, profileId))
      .orderBy(desc(studentProgress.updatedAt))
      .limit(12);

    const totalActivities = activeRoadmap?.totalItems ?? 0;
    const completedActivities = activeRoadmap?.completedItems ?? 0;
    const completedHours =
      activeRoadmap?.stages
        .flatMap((s) => s.items)
        .filter((i) => i.completed)
        .reduce((acc, i) => acc + i.estimatedHours, 0) ?? 0;

    return {
      roadmapCompletionPercent: activeRoadmap?.completionPercent ?? 0,
      totalActivities,
      completedActivities,
      remainingActivities: Math.max(0, totalActivities - completedActivities),
      completedHours,
      totalPlannedHours: activeRoadmap?.totalEstimatedHours ?? 0,
      completedProjectsCount: completedProjects.length,
      inProgressProjectsCount: inProgressProjects.length,
      totalCareerProjects: studentProjects.length,
      stages: activeRoadmap?.stages ?? [],
      completedProjects,
      recentActivity: recentActivity.map((a) => ({
        id: a.id,
        entityType: a.entityType,
        title: a.roadmapItemTitle || a.projectTitle || 'Learning Milestone',
        status: a.status,
        reflectionNote: a.reflectionNote,
        updatedAt: a.updatedAt,
      })),
    };
  } catch (error) {
    console.error('Failed to aggregate progress summary:', error);
    throw new Error('Unable to load learning progress.', { cause: error });
  }
}

export async function getStudentDashboardSnapshot(profileId: string) {
  try {
    const profile = await getProfileById(profileId);
    if (!profile) return null;

    let selectedCareer = null;
    if (profile.selectedCareerId) {
      const [c] = await db
        .select()
        .from(careers)
        .where(eq(careers.id, profile.selectedCareerId))
        .limit(1);
      selectedCareer = c ?? null;
    }

    const gapData = await getComputedSkillGaps(profileId);
    const activeRoadmap = await getActiveRoadmap(profileId);
    const recommendedProjects = await getProjectsForStudent(profileId);
    const progress = await getProgressDashboard(profileId);

    const allRoadmapItems = activeRoadmap?.stages.flatMap((st) => st.items) ?? [];
    const upcomingTasks = allRoadmapItems.filter((i) => !i.completed).slice(0, 5);
    const completedTasks = allRoadmapItems.filter((i) => i.completed).slice(0, 5);

    return {
      profile,
      selectedCareer,
      hasCompletedAssessment: Boolean(gapData?.latestAssessment),
      latestAssessment: gapData?.latestAssessment ?? null,
      gapSummary: gapData?.gapSummary ?? null,
      activeRoadmap,
      upcomingTasks,
      completedTasks,
      recommendedProjects: recommendedProjects.slice(0, 3),
      progress: {
        roadmapCompletionPercent: progress.roadmapCompletionPercent,
        totalActivities: progress.totalActivities,
        completedActivities: progress.completedActivities,
        completedHours: progress.completedHours,
        totalPlannedHours: progress.totalPlannedHours,
        completedProjectsCount: progress.completedProjectsCount,
      },
    };
  } catch (error) {
    console.error('Failed to assemble dashboard snapshot:', error);
    throw new Error('Unable to load student dashboard.', { cause: error });
  }
}
