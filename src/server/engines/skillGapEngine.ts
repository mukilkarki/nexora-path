export type ProficiencyLevel = 0 | 1 | 2 | 3;

export interface CareerSkillRequirement {
  skillId: string;
  skillSlug: string;
  skillName: string;
  description: string;
  category: string;
  recommendedProficiency: 1 | 2 | 3;
  priority: number; // 1..5
  stageOrder: number; // 1..5
  careerRelevance: number; // 1..100
  estimatedHours: number;
  prerequisiteSlugs: string[];
  prerequisiteNames: string[];
}

export interface StudentSkillEntry {
  skillId: string;
  proficiency: ProficiencyLevel;
  evidence?: string;
}

export type GapPriorityLabel = 'critical' | 'high' | 'medium' | 'maintenance';

export interface SkillGapResult {
  skillId: string;
  skillSlug: string;
  skillName: string;
  category: string;
  currentLevel: ProficiencyLevel;
  currentLevelLabel: string;
  requiredLevel: 1 | 2 | 3;
  requiredLevelLabel: string;
  gap: number;
  priorityScore: number;
  priorityLabel: GapPriorityLabel;
  stageOrder: number;
  careerRelevance: number;
  estimatedHours: number;
  prerequisitesMet: boolean;
  missingPrerequisites: string[];
  recommendedAction: string;
  calculationBreakdown: string;
  evidence: string;
}

export interface SkillGapSummary {
  careerTitle: string;
  overallReadiness: number; // 0..100 deterministic percentage
  totalSkills: number;
  assessedSkills: number;
  skillsMeetingTarget: number;
  criticalGapCount: number;
  highGapCount: number;
  totalGapPoints: number;
  maxPossiblePoints: number;
  achievedPoints: number;
  methodologyNote: string;
  gaps: SkillGapResult[];
}

export function proficiencyLabel(level: number): string {
  switch (level) {
    case 0:
      return 'Not Practiced (0)';
    case 1:
      return 'Beginner (1)';
    case 2:
      return 'Intermediate (2)';
    case 3:
      return 'Advanced (3)';
    default:
      return 'Not Practiced (0)';
  }
}

/**
 * Deterministic, transparent skill-gap calculation engine.
 * Never fabricates random percentages—every score is derived strictly
 * from comparing student self-assessment levels (0..3) against structured
 * career proficiency targets (1..3), prerequisite status, and career relevance.
 */
export function calculateSkillGaps(
  careerTitle: string,
  requirements: CareerSkillRequirement[],
  studentSkillsList: StudentSkillEntry[]
): SkillGapSummary {
  const studentBySkillId = new Map<string, StudentSkillEntry>();
  for (const s of studentSkillsList) {
    studentBySkillId.set(s.skillId, s);
  }

  const skillBySlug = new Map<string, CareerSkillRequirement>();
  for (const req of requirements) {
    skillBySlug.set(req.skillSlug, req);
  }

  let achievedPoints = 0;
  let maxPossiblePoints = 0;
  let totalGapPoints = 0;
  let skillsMeetingTarget = 0;
  let assessedSkills = 0;

  const gaps: SkillGapResult[] = requirements.map((req) => {
    const entry = studentBySkillId.get(req.skillId);
    const currentLevel = (entry ? Math.max(0, Math.min(3, entry.proficiency)) : 0) as ProficiencyLevel;
    if (entry !== undefined) {
      assessedSkills += 1;
    }

    const requiredLevel = req.recommendedProficiency;
    const gap = Math.max(0, requiredLevel - currentLevel);

    const cappedCurrent = Math.min(currentLevel, requiredLevel);
    achievedPoints += cappedCurrent;
    maxPossiblePoints += requiredLevel;
    totalGapPoints += gap;
    if (gap === 0) {
      skillsMeetingTarget += 1;
    }

    // Check prerequisites: a prerequisite is considered ready if student is at least Beginner (1)
    const missingPrerequisites: string[] = [];
    for (let i = 0; i < req.prerequisiteSlugs.length; i++) {
      const prereqSlug = req.prerequisiteSlugs[i];
      const prereqReq = skillBySlug.get(prereqSlug);
      if (prereqReq) {
        const prereqEntry = studentBySkillId.get(prereqReq.skillId);
        const prereqLevel = prereqEntry ? prereqEntry.proficiency : 0;
        if (prereqLevel < 1) {
          missingPrerequisites.push(prereqReq.skillName);
        }
      }
    }
    const prerequisitesMet = missingPrerequisites.length === 0;

    // Transparent weighted priority formula
    const gapWeight = gap * 28; // 0, 28, 56, 84
    const relevanceWeight = Math.round(req.careerRelevance * 0.25); // up to 25
    const careerPriorityWeight = req.priority * 4; // 4..20
    const sequenceBonus = req.stageOrder <= 2 && gap > 0 ? 12 : 0; // Foundations matter earlier
    const prereqAdjustment = !prerequisitesMet && gap > 0 ? -10 : 0;

    const priorityScore =
      gap === 0
        ? Math.max(5, Math.round(req.careerRelevance * 0.1))
        : Math.max(10, Math.min(100, gapWeight + relevanceWeight + careerPriorityWeight + sequenceBonus + prereqAdjustment));

    let priorityLabel: GapPriorityLabel;
    if (gap === 0) {
      priorityLabel = 'maintenance';
    } else if (gap >= 2 && (req.priority >= 4 || req.stageOrder <= 2)) {
      priorityLabel = 'critical';
    } else if (gap >= 2 || (gap === 1 && req.priority >= 4)) {
      priorityLabel = 'high';
    } else {
      priorityLabel = 'medium';
    }

    let recommendedAction: string;
    if (gap === 0) {
      recommendedAction = `Target proficiency achieved. Reinforce ${req.skillName} through portfolio projects and code reviews.`;
    } else if (!prerequisitesMet) {
      recommendedAction = `Complete prerequisite${missingPrerequisites.length > 1 ? 's' : ''} (${missingPrerequisites.join(', ')}) first, then begin ${req.skillName}.`;
    } else if (currentLevel === 0) {
      recommendedAction = `Start from guided fundamentals in ${req.skillName} and complete a foundational hands-on exercise.`;
    } else if (gap >= 2) {
      recommendedAction = `Bridge a ${gap}-level gap in ${req.skillName} via structured practice modules and a dedicated mini-project.`;
    } else {
      recommendedAction = `Advance ${req.skillName} from ${proficiencyLabel(currentLevel)} to ${proficiencyLabel(requiredLevel)} through real-world integration tasks.`;
    }

    const calculationBreakdown =
      gap === 0
        ? `Current (${currentLevel}) >= Target (${requiredLevel}) => Gap = 0. Status: Maintenance.`
        : `Gap (${requiredLevel} - ${currentLevel} = ${gap}) x 28 + Relevance (${relevanceWeight}) + Career Priority (${careerPriorityWeight})${sequenceBonus ? ` + Foundation Sequence (+${sequenceBonus})` : ''}${prereqAdjustment ? ` - Unmet Prereqs (${prereqAdjustment})` : ''} = Priority Score ${priorityScore}/100.`;

    return {
      skillId: req.skillId,
      skillSlug: req.skillSlug,
      skillName: req.skillName,
      category: req.category,
      currentLevel,
      currentLevelLabel: proficiencyLabel(currentLevel),
      requiredLevel,
      requiredLevelLabel: proficiencyLabel(requiredLevel),
      gap,
      priorityScore,
      priorityLabel,
      stageOrder: req.stageOrder,
      careerRelevance: req.careerRelevance,
      estimatedHours: req.estimatedHours,
      prerequisitesMet,
      missingPrerequisites,
      recommendedAction,
      calculationBreakdown,
      evidence: entry?.evidence ?? '',
    };
  });

  // Sort by stage order when prerequisites are unmet, otherwise highest priority first
  const sortedGaps = [...gaps].sort((a, b) => {
    if (b.gap !== a.gap && (a.gap === 0 || b.gap === 0)) {
      return b.gap - a.gap;
    }
    if (b.priorityScore !== a.priorityScore) {
      return b.priorityScore - a.priorityScore;
    }
    return a.stageOrder - b.stageOrder;
  });

  const overallReadiness =
    maxPossiblePoints > 0 ? Math.round((achievedPoints / maxPossiblePoints) * 100) : 0;

  return {
    careerTitle,
    overallReadiness,
    totalSkills: requirements.length,
    assessedSkills,
    skillsMeetingTarget,
    criticalGapCount: sortedGaps.filter((g) => g.priorityLabel === 'critical').length,
    highGapCount: sortedGaps.filter((g) => g.priorityLabel === 'high').length,
    totalGapPoints,
    maxPossiblePoints,
    achievedPoints,
    methodologyNote:
      'Readiness = sum(min(currentLevel, requiredLevel)) / sum(requiredLevel). Priority score combines gap magnitude (0–3 levels), career relevance, foundational stage weight, and prerequisite readiness.',
    gaps: sortedGaps,
  };
}
