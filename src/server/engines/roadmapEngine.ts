import type { CareerSkillRequirement, SkillGapResult } from './skillGapEngine.ts';
import { SEED_SKILLS } from '../../db/seedData.ts';

export interface GeneratedRoadmapItem {
  skillId: string;
  skillSlug: string;
  title: string;
  learningObjective: string;
  topics: string[];
  practicalAssignment: string;
  estimatedHours: number;
  priority: 'critical' | 'high' | 'medium' | 'maintenance';
  currentLevel: number;
  requiredLevel: number;
  gapSize: number;
  orderIndex: number;
}

export interface GeneratedRoadmapStage {
  stageNumber: number;
  title: string;
  description: string;
  aiExplanation: string | null;
  estimatedWeeks: number;
  items: GeneratedRoadmapItem[];
}

export interface GeneratedRoadmapPlan {
  title: string;
  summary: string;
  weeklyHours: number;
  totalEstimatedHours: number;
  totalEstimatedWeeks: number;
  stages: GeneratedRoadmapStage[];
}

const STAGE_DEFINITIONS: Record<number, { title: string; description: string }> = {
  1: {
    title: 'Stage 1: Foundations',
    description:
      'Build rock-solid core fundamentals and prerequisite mental models before advancing to complex tools.',
  },
  2: {
    title: 'Stage 2: Core Technical Skills',
    description:
      'Develop primary language fluency, data handling, and everyday engineering competencies for your track.',
  },
  3: {
    title: 'Stage 3: Intermediate Development',
    description:
      'Combine core building blocks into real frameworks, architectures, communication layers, and structured evaluation.',
  },
  4: {
    title: 'Stage 4: Practical Projects & Integration',
    description:
      'Synthesize multiple skills into end-to-end systems, advanced modules, and real debugging workflows.',
  },
  5: {
    title: 'Stage 5: Career Preparation & Production Readiness',
    description:
      'Polish deployment, verification, portfolio documentation, and engineering practices ready for internships and roles.',
  },
};

const SEED_SKILL_BY_SLUG = new Map(SEED_SKILLS.map((s) => [s.slug, s]));

/**
 * Performs a deterministic topological sort over career skills respecting
 * prerequisite DAG edges, breaking ties by stageOrder and priority score.
 * Guarantees no advanced skill is scheduled before its prerequisites.
 */
export function topologicalOrderSkills(
  requirements: CareerSkillRequirement[],
  gapBySkillId: Map<string, SkillGapResult>
): CareerSkillRequirement[] {
  const bySlug = new Map(requirements.map((r) => [r.skillSlug, r]));
  const inDegree = new Map<string, number>();
  const dependents = new Map<string, string[]>();

  for (const req of requirements) {
    inDegree.set(req.skillSlug, 0);
    dependents.set(req.skillSlug, []);
  }

  for (const req of requirements) {
    for (const prereqSlug of req.prerequisiteSlugs) {
      if (bySlug.has(prereqSlug)) {
        inDegree.set(req.skillSlug, (inDegree.get(req.skillSlug) ?? 0) + 1);
        dependents.get(prereqSlug)!.push(req.skillSlug);
      }
    }
  }

  const ready: CareerSkillRequirement[] = requirements.filter(
    (r) => (inDegree.get(r.skillSlug) ?? 0) === 0
  );

  const compareReady = (a: CareerSkillRequirement, b: CareerSkillRequirement) => {
    if (a.stageOrder !== b.stageOrder) return a.stageOrder - b.stageOrder;
    const gapA = gapBySkillId.get(a.skillId)?.priorityScore ?? 0;
    const gapB = gapBySkillId.get(b.skillId)?.priorityScore ?? 0;
    if (gapB !== gapA) return gapB - gapA;
    return a.skillName.localeCompare(b.skillName);
  };

  ready.sort(compareReady);

  const ordered: CareerSkillRequirement[] = [];
  const visited = new Set<string>();

  while (ready.length > 0) {
    const current = ready.shift()!;
    if (visited.has(current.skillSlug)) continue;
    visited.add(current.skillSlug);
    ordered.push(current);

    for (const depSlug of dependents.get(current.skillSlug) ?? []) {
      const nextDeg = (inDegree.get(depSlug) ?? 1) - 1;
      inDegree.set(depSlug, nextDeg);
      if (nextDeg === 0) {
        const depReq = bySlug.get(depSlug);
        if (depReq) {
          ready.push(depReq);
          ready.sort(compareReady);
        }
      }
    }
  }

  // Fallback for any disconnected/cyclic edge safety
  for (const req of requirements) {
    if (!visited.has(req.skillSlug)) {
      ordered.push(req);
    }
  }

  return ordered;
}

/**
 * Computes scaled learning hours based on skill gap magnitude.
 */
export function calculateEstimatedSkillHours(baseHours: number, gap: number): number {
  if (gap >= 3) return Math.max(4, Math.round(baseHours));
  if (gap === 2) return Math.max(4, Math.round(baseHours * 0.7));
  if (gap === 1) return Math.max(3, Math.round(baseHours * 0.45));
  return Math.max(2, Math.round(baseHours * 0.15)); // Maintenance / review
}

/**
 * Deterministic rule-based roadmap generator.
 * Always produces a valid, prerequisite-respecting 5-stage learning plan
 * tailored to weekly study time, learning style, and measured skill gaps.
 */
export function generateRuleBasedRoadmap(params: {
  careerTitle: string;
  studentName: string;
  academicYear: string;
  learningStyle: string;
  weeklyHours: number;
  requirements: CareerSkillRequirement[];
  gaps: SkillGapResult[];
}): GeneratedRoadmapPlan {
  const safeWeeklyHours = Math.max(2, Math.min(60, params.weeklyHours || 8));
  const gapBySkillId = new Map(params.gaps.map((g) => [g.skillId, g]));
  const orderedSkills = topologicalOrderSkills(params.requirements, gapBySkillId);

  // Assign effective stage ensuring every skill's stage >= max(prereq stage)
  const assignedStageBySlug = new Map<string, number>();
  for (const req of orderedSkills) {
    let minAllowedStage = req.stageOrder;
    for (const prereqSlug of req.prerequisiteSlugs) {
      const prereqStage = assignedStageBySlug.get(prereqSlug);
      if (prereqStage !== undefined && prereqStage > minAllowedStage) {
        minAllowedStage = prereqStage;
      }
    }
    const clampedStage = Math.max(1, Math.min(5, minAllowedStage));
    assignedStageBySlug.set(req.skillSlug, clampedStage);
  }

  const stageBuckets = new Map<number, GeneratedRoadmapItem[]>();
  for (let s = 1; s <= 5; s++) {
    stageBuckets.set(s, []);
  }

  let globalOrder = 1;
  for (const req of orderedSkills) {
    const gapResult = gapBySkillId.get(req.skillId);
    const currentLevel = gapResult?.currentLevel ?? 0;
    const requiredLevel = req.recommendedProficiency;
    const gapSize = Math.max(0, requiredLevel - currentLevel);
    const estimatedHours = calculateEstimatedSkillHours(req.estimatedHours, gapSize);
    const seedMeta = SEED_SKILL_BY_SLUG.get(req.skillSlug);

    const stageNum = assignedStageBySlug.get(req.skillSlug) ?? req.stageOrder;
    const learningObjective =
      gapSize === 0
        ? `Maintain and sharpen ${req.skillName} (currently at target level ${currentLevel}/3) by applying it directly inside capstone assignments.`
        : `Advance ${req.skillName} from level ${currentLevel} to target level ${requiredLevel} using ${params.learningStyle.toLowerCase()} study blocks tailored for a ${params.academicYear} student.`;

    const topics = seedMeta?.topics ?? [
      `Core principles of ${req.skillName}`,
      `Applied workflows and common patterns`,
      `Testing, debugging, and verification`,
    ];

    const practicalAssignment =
      seedMeta?.practicalAssignment ??
      `Complete a hands-on portfolio exercise demonstrating ${req.skillName} at level ${requiredLevel}.`;

    stageBuckets.get(stageNum)!.push({
      skillId: req.skillId,
      skillSlug: req.skillSlug,
      title:
        gapSize === 0
          ? `${req.skillName} — Applied Reinforcement`
          : `Master ${req.skillName}`,
      learningObjective,
      topics,
      practicalAssignment,
      estimatedHours,
      priority: gapResult?.priorityLabel ?? (gapSize >= 2 ? 'critical' : gapSize === 1 ? 'high' : 'maintenance'),
      currentLevel,
      requiredLevel,
      gapSize,
      orderIndex: globalOrder++,
    });
  }

  const stages: GeneratedRoadmapStage[] = [];
  let totalHours = 0;
  let totalWeeks = 0;

  for (let s = 1; s <= 5; s++) {
    const items = stageBuckets.get(s) ?? [];
    if (items.length === 0) continue;

    const stageHours = items.reduce((acc, item) => acc + item.estimatedHours, 0);
    const estimatedWeeks = Math.max(1, Math.ceil(stageHours / safeWeeklyHours));
    totalHours += stageHours;
    totalWeeks += estimatedWeeks;

    const def = STAGE_DEFINITIONS[s];
    stages.push({
      stageNumber: s,
      title: def.title,
      description: def.description,
      aiExplanation: null,
      estimatedWeeks,
      items,
    });
  }

  const activeGapCount = params.gaps.filter((g) => g.gap > 0).length;
  const studentFirstName = params.studentName.trim().split(' ')[0] || 'Student';

  return {
    title: `${params.careerTitle} Personalized Roadmap`,
    summary: `Structured ${stages.length}-stage plan for ${studentFirstName} (${params.academicYear}) addressing ${activeGapCount} active skill gap${activeGapCount === 1 ? '' : 's'} at ${safeWeeklyHours} hours/week (~${totalWeeks} weeks total), strictly ordered by prerequisite dependencies.`,
    weeklyHours: safeWeeklyHours,
    totalEstimatedHours: totalHours,
    totalEstimatedWeeks: totalWeeks,
    stages,
  };
}
