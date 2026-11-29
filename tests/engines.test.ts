import { describe, expect, it } from 'vitest';
import {
  calculateSkillGaps,
  type CareerSkillRequirement,
} from '../src/server/engines/skillGapEngine.ts';
import {
  calculateEstimatedSkillHours,
  generateRuleBasedRoadmap,
  topologicalOrderSkills,
} from '../src/server/engines/roadmapEngine.ts';
import {
  chunkDocumentText,
  normalizeDocumentText,
  scoreKeywordRelevance,
} from '../src/server/engines/ragEngine.ts';
import {
  computeProfileCompletion,
  normalizeDepartmentTag,
} from '../src/server/repositories/nexoraRepo.ts';
import {
  SEED_CAREERS,
  SEED_CAREER_SKILLS,
  SEED_PROJECTS,
  SEED_RESOURCES,
  SEED_SKILLS,
} from '../src/db/seedData.ts';

const SAMPLE_REQUIREMENTS: CareerSkillRequirement[] = [
  {
    skillId: 's-prog',
    skillSlug: 'programming-fundamentals',
    skillName: 'Programming Fundamentals',
    description: 'Core programming',
    category: 'Core CS',
    recommendedProficiency: 3,
    priority: 5,
    stageOrder: 1,
    careerRelevance: 98,
    estimatedHours: 24,
    prerequisiteSlugs: [],
    prerequisiteNames: [],
  },
  {
    skillId: 's-html',
    skillSlug: 'html',
    skillName: 'HTML',
    description: 'Semantic markup',
    category: 'Frontend',
    recommendedProficiency: 3,
    priority: 4,
    stageOrder: 1,
    careerRelevance: 90,
    estimatedHours: 10,
    prerequisiteSlugs: [],
    prerequisiteNames: [],
  },
  {
    skillId: 's-js',
    skillSlug: 'javascript',
    skillName: 'JavaScript',
    description: 'Modern ES6+',
    category: 'Frontend',
    recommendedProficiency: 3,
    priority: 5,
    stageOrder: 2,
    careerRelevance: 100,
    estimatedHours: 32,
    prerequisiteSlugs: ['programming-fundamentals', 'html'],
    prerequisiteNames: ['Programming Fundamentals', 'HTML'],
  },
  {
    skillId: 's-react',
    skillSlug: 'react',
    skillName: 'React',
    description: 'UI components',
    category: 'Frontend',
    recommendedProficiency: 3,
    priority: 5,
    stageOrder: 3,
    careerRelevance: 96,
    estimatedHours: 28,
    prerequisiteSlugs: ['javascript'],
    prerequisiteNames: ['JavaScript'],
  },
  {
    skillId: 's-next',
    skillSlug: 'nextjs',
    skillName: 'Next.js',
    description: 'Full-stack React',
    category: 'Full-Stack Framework',
    recommendedProficiency: 2,
    priority: 4,
    stageOrder: 4,
    careerRelevance: 90,
    estimatedHours: 24,
    prerequisiteSlugs: ['react'],
    prerequisiteNames: ['React'],
  },
];

describe('Skill-Gap Analysis Engine', () => {
  it('calculates exact level gaps and deterministic readiness percentage', () => {
    const result = calculateSkillGaps('Full-stack Developer', SAMPLE_REQUIREMENTS, [
      { skillId: 's-prog', proficiency: 2 },
      { skillId: 's-html', proficiency: 3 },
      { skillId: 's-js', proficiency: 1 },
      { skillId: 's-react', proficiency: 0 },
      // Next.js intentionally omitted to test missing-skill handling
    ]);

    // Required total = 3 + 3 + 3 + 3 + 2 = 14
    // Achieved capped = 2 + 3 + 1 + 0 + 0 = 6 -> 6/14 = 43%
    expect(result.maxPossiblePoints).toBe(14);
    expect(result.achievedPoints).toBe(6);
    expect(result.overallReadiness).toBe(43);
    expect(result.skillsMeetingTarget).toBe(1);

    const jsGap = result.gaps.find((g) => g.skillSlug === 'javascript');
    expect(jsGap?.currentLevel).toBe(1);
    expect(jsGap?.requiredLevel).toBe(3);
    expect(jsGap?.gap).toBe(2);
    expect(jsGap?.priorityLabel).toBe('critical');
    expect(jsGap?.prerequisitesMet).toBe(true);

    const nextGap = result.gaps.find((g) => g.skillSlug === 'nextjs');
    expect(nextGap?.currentLevel).toBe(0);
    expect(nextGap?.gap).toBe(2);
    expect(nextGap?.prerequisitesMet).toBe(false);
    expect(nextGap?.missingPrerequisites).toContain('React');
  });

  it('caps achieved points when student exceeds required proficiency', () => {
    const result = calculateSkillGaps('Full-stack Developer', SAMPLE_REQUIREMENTS, [
      { skillId: 's-prog', proficiency: 3 },
      { skillId: 's-html', proficiency: 3 },
      { skillId: 's-js', proficiency: 3 },
      { skillId: 's-react', proficiency: 3 },
      { skillId: 's-next', proficiency: 3 }, // Required is 2
    ]);

    expect(result.overallReadiness).toBe(100);
    expect(result.totalGapPoints).toBe(0);
    expect(result.skillsMeetingTarget).toBe(5);
  });
});

describe('Personalized Roadmap Generator Engine', () => {
  it('enforces prerequisite topological ordering regardless of input array order', () => {
    const reversed = [...SAMPLE_REQUIREMENTS].reverse();
    const gapSummary = calculateSkillGaps('Full-stack Developer', reversed, []);
    const gapMap = new Map(gapSummary.gaps.map((g) => [g.skillId, g]));

    const ordered = topologicalOrderSkills(reversed, gapMap);
    const indexBySlug = new Map(ordered.map((s, i) => [s.skillSlug, i]));

    expect(indexBySlug.get('programming-fundamentals')!).toBeLessThan(
      indexBySlug.get('javascript')!
    );
    expect(indexBySlug.get('html')!).toBeLessThan(indexBySlug.get('javascript')!);
    expect(indexBySlug.get('javascript')!).toBeLessThan(indexBySlug.get('react')!);
    expect(indexBySlug.get('react')!).toBeLessThan(indexBySlug.get('nextjs')!);
  });

  it('scales effort hours by gap magnitude and computes realistic weekly durations', () => {
    expect(calculateEstimatedSkillHours(20, 3)).toBe(20);
    expect(calculateEstimatedSkillHours(20, 2)).toBe(14);
    expect(calculateEstimatedSkillHours(20, 1)).toBe(9);
    expect(calculateEstimatedSkillHours(20, 0)).toBe(3);

    const gapSummary = calculateSkillGaps('Full-stack Developer', SAMPLE_REQUIREMENTS, [
      { skillId: 's-prog', proficiency: 3 },
      { skillId: 's-html', proficiency: 3 },
      { skillId: 's-js', proficiency: 1 },
      { skillId: 's-react', proficiency: 0 },
      { skillId: 's-next', proficiency: 0 },
    ]);

    const plan = generateRuleBasedRoadmap({
      careerTitle: 'Full-stack Developer',
      studentName: 'Maya Patel',
      academicYear: '1st Year',
      learningStyle: 'Hands-on Projects',
      weeklyHours: 10,
      requirements: SAMPLE_REQUIREMENTS,
      gaps: gapSummary.gaps,
    });

    expect(plan.stages.length).toBeGreaterThanOrEqual(4);
    expect(plan.weeklyHours).toBe(10);
    expect(plan.totalEstimatedHours).toBeGreaterThan(0);
    expect(plan.totalEstimatedWeeks).toBe(
      plan.stages.reduce((sum, st) => sum + st.estimatedWeeks, 0)
    );
  });
});

describe('RAG Document Processing & Keyword Fallback', () => {
  it('normalizes whitespace and chunks long documents with overlap cleanly', () => {
    const raw = '   Paragraph one about   PostgreSQL indexes.   \n\n  '.repeat(25);
    const normalized = normalizeDocumentText(raw);
    expect(normalized.includes('  ')).toBe(false);

    const chunks = chunkDocumentText(normalized, 220, 40);
    expect(chunks.length).toBeGreaterThan(2);
    for (const chunk of chunks) {
      expect(chunk.length).toBeLessThanOrEqual(240);
      expect(chunk.length).toBeGreaterThan(0);
    }
  });

  it('ranks relevant documents above unrelated documents in keyword fallback mode', () => {
    const query = 'I2C pull-up resistor microcontroller bus';
    const embeddedDoc =
      'I2C uses open-drain SDA and SCL lines with pull-up resistors connecting a microcontroller to sensors.';
    const cssDoc =
      'CSS Grid and Flexbox align responsive typography on modern web layouts.';

    const embeddedScore = scoreKeywordRelevance(query, embeddedDoc);
    const cssScore = scoreKeywordRelevance(query, cssDoc);

    expect(embeddedScore).toBeGreaterThan(0.5);
    expect(embeddedScore).toBeGreaterThan(cssScore);
    expect(cssScore).toBe(0);
  });
});

describe('Profile Completion & Seed Data Integrity', () => {
  it('computes accurate profile completion percentage', () => {
    const emptyScore = computeProfileCompletion({
      fullName: '',
      college: '',
      department: '',
      academicYear: '',
      careerGoal: '',
      selectedCareerId: null,
      interests: [],
      weeklyHours: 0,
    });
    expect(emptyScore).toBe(0);

    const completeScore = computeProfileCompletion({
      fullName: 'Rohan Verma',
      college: 'Engineering College',
      department: 'Computer Science',
      academicYear: '1st Year',
      careerGoal: 'Become a full-stack engineer',
      selectedCareerId: '00000000-0000-0000-0000-000000000001',
      interests: ['Web Apps'],
      weeklyHours: 10,
    });
    expect(completeScore).toBe(100);
  });

  it('verifies complete structured career catalogue, mostly-free pricing tiers, and department-tagged projects', () => {
    expect(SEED_CAREERS.length).toBe(3);
    expect(SEED_SKILLS.length).toBe(34);
    expect(SEED_CAREER_SKILLS.length).toBe(34);
    expect(SEED_RESOURCES.length).toBe(48);
    expect(SEED_PROJECTS.length).toBe(21);

    const skillSlugs = new Set(SEED_SKILLS.map((s) => s.slug));
    for (const skill of SEED_SKILLS) {
      for (const prereq of skill.prerequisites) {
        expect(skillSlugs.has(prereq)).toBe(true);
      }
    }

    let freeCount = 0;
    let paidOrFreemiumCount = 0;
    for (const resource of SEED_RESOURCES) {
      expect(skillSlugs.has(resource.skillSlug)).toBe(true);
      expect(resource.url.startsWith('https://')).toBe(true);
      const tier = resource.pricingTier ?? 'free';
      if (tier === 'free') freeCount += 1;
      else paidOrFreemiumCount += 1;
    }
    expect(freeCount).toBeGreaterThan(paidOrFreemiumCount * 2);
    expect(paidOrFreemiumCount).toBeGreaterThanOrEqual(6);

    for (const project of SEED_PROJECTS) {
      expect(project.departments.length).toBeGreaterThan(0);
    }

    expect(normalizeDepartmentTag('Computer Science & Engineering (CSE)')).toBe('CSE');
    expect(normalizeDepartmentTag('Electronics & Communication (ECE)')).toBe('ECE');
    expect(normalizeDepartmentTag('Electrical & Electronics (EEE)')).toBe('EEE');
    expect(normalizeDepartmentTag('Mechanical & Mechatronics')).toBe('Mechanical & Mechatronics');
    expect(normalizeDepartmentTag('AI & Data Science')).toBe('AI & Data Science');
  });
});
