export type ProficiencyLevel = 0 | 1 | 2 | 3;

export interface CareerSkillSummary {
  skillId: string;
  slug: string;
  name: string;
  description: string;
  category: string;
  relatedSkills: string[];
  prerequisites: string[];
  recommendedProficiency: 1 | 2 | 3;
  priority: number;
  stageOrder: number;
  careerRelevance: number;
  estimatedHours: number;
}

export interface CareerItem {
  id: string;
  slug: string;
  title: string;
  tagline: string;
  description: string;
  targetAudience: string;
  estimatedMonths: number;
  accentColor: string;
  imageKey: 'fullstack' | 'aiml' | 'embedded';
  skillCount: number;
  totalBaseHours: number;
  skills: CareerSkillSummary[];
}

export interface StudentProfile {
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
  updatedAt: string;
}

export interface AssessmentSkillItem {
  skillId: string;
  skillSlug: string;
  skillName: string;
  description: string;
  category: string;
  recommendedProficiency: 1 | 2 | 3;
  priority: number;
  stageOrder: number;
  careerRelevance: number;
  estimatedHours: number;
  prerequisiteSlugs: string[];
  prerequisiteNames: string[];
  currentProficiency: ProficiencyLevel;
  evidence: string;
  isAssessed: boolean;
}

export interface SkillGapItem {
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
  priorityLabel: 'critical' | 'high' | 'medium' | 'maintenance';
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
  overallReadiness: number;
  totalSkills: number;
  assessedSkills: number;
  skillsMeetingTarget: number;
  criticalGapCount: number;
  highGapCount: number;
  totalGapPoints: number;
  maxPossiblePoints: number;
  achievedPoints: number;
  methodologyNote: string;
  gaps: SkillGapItem[];
}

export interface AiGapExplanationResponse {
  mode: 'ai_enhanced' | 'rule_based';
  fallbackReason: string | null;
  explanation: {
    executiveSummary: string;
    whyTopGapsMatter: Array<{
      skillName: string;
      plainLanguageExplanation: string;
      careerImpact: string;
      firstWeekTip: string;
    }>;
    encouragementNote: string;
  };
}

export interface RoadmapResourceBrief {
  id: string;
  skillId: string;
  title: string;
  provider: string;
  url: string;
  resourceType: string;
  difficulty: string;
}

export interface RoadmapItemRecord {
  id: string;
  stageId: string;
  roadmapId: string;
  skillId: string | null;
  skillName: string | null;
  skillSlug: string | null;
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
  completed: boolean;
  completedAt: string | null;
  resources: RoadmapResourceBrief[];
}

export interface RoadmapStageRecord {
  id: string;
  roadmapId: string;
  stageNumber: number;
  title: string;
  description: string;
  aiExplanation: string | null;
  estimatedWeeks: number;
  completedCount: number;
  totalCount: number;
  completionPercent: number;
  items: RoadmapItemRecord[];
}

export interface ActiveRoadmapRecord {
  id: string;
  profileId: string;
  careerId: string;
  careerTitle: string;
  assessmentId: string | null;
  title: string;
  summary: string;
  weeklyHours: number;
  totalEstimatedHours: number;
  totalEstimatedWeeks: number;
  generationMode: 'ai_enhanced' | 'rule_based';
  aiFallbackReason: string | null;
  isActive: boolean;
  totalItems: number;
  completedItems: number;
  completionPercent: number;
  createdAt: string;
  stages: RoadmapStageRecord[];
}

export interface CuratedResourceItem {
  id: string;
  slug: string;
  skillId: string;
  skillSlug: string;
  skillName: string;
  skillCategory: string;
  title: string;
  provider: string;
  url: string;
  topic: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  resourceType: 'documentation' | 'tutorial' | 'course' | 'practice' | 'video';
  pricingTier: 'free' | 'freemium' | 'paid';
  priceNote: string;
  description: string;
  sourceMetadata: {
    curatedBy: string;
    verifiedDate: string;
    contentAccess: string;
  };
  isVerified: boolean;
  sourceClassification: 'curated_verified';
  reasonForRecommendation: string;
}

export interface WebGroundingSource {
  title: string;
  uri: string;
}

export interface LiveCourseSearchResult {
  mode: 'google_search_grounded' | 'unavailable';
  answer: string;
  webSources: WebGroundingSource[];
  fallbackReason: string | null;
}

export interface MentorChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  modelUsed?: string;
  webSources?: WebGroundingSource[];
  fallbackReason?: string | null;
  createdAt: string;
}

export interface MentorChatResponse {
  mode: 'ai_live' | 'rule_based_fallback';
  modelUsed: string;
  reply: string;
  webSources: WebGroundingSource[];
  fallbackReason: string | null;
}

export interface RagQueryResult {
  retrievalMode: 'vector_pgvector' | 'keyword_fallback';
  retrievalFallbackReason: string | null;
  retrievedChunks: Array<{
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
  }>;
  synthesisMode: 'ai_enhanced' | 'rule_based';
  synthesisFallbackReason: string | null;
  synthesis: {
    answer: string;
    keyTakeaways: string[];
    citedResourceIds: string[];
    insufficientContext: boolean;
  };
  verifiedCitations: Array<{
    resourceId: string;
    title: string;
    provider: string;
    url: string;
    topic: string;
  }>;
}

export interface PracticalProjectItem {
  id: string;
  slug: string;
  careerId: string;
  careerTitle: string;
  title: string;
  description: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  skillsPracticed: string[];
  departments: string[];
  departmentMatch: boolean;
  prerequisites: string[];
  expectedOutcome: string;
  developmentStages: string[];
  estimatedHours: number;
  matchedGapSkills: string[];
  gapMatchCount: number;
  recommendationReason: string;
  studentStatus: 'not_started' | 'in_progress' | 'completed';
  reflectionNote: string;
  completedAt: string | null;
}

export interface DashboardSnapshot {
  profile: StudentProfile;
  selectedCareer: {
    id: string;
    slug: string;
    title: string;
    tagline: string;
    estimatedMonths: number;
  } | null;
  hasCompletedAssessment: boolean;
  latestAssessment: {
    id: string;
    overallReadiness: number;
    completedAt: string | null;
  } | null;
  gapSummary: SkillGapSummary | null;
  activeRoadmap: ActiveRoadmapRecord | null;
  upcomingTasks: RoadmapItemRecord[];
  completedTasks: RoadmapItemRecord[];
  recommendedProjects: PracticalProjectItem[];
  progress: {
    roadmapCompletionPercent: number;
    totalActivities: number;
    completedActivities: number;
    completedHours: number;
    totalPlannedHours: number;
    completedProjectsCount: number;
  };
}

export interface ProgressDashboardData {
  roadmapCompletionPercent: number;
  totalActivities: number;
  completedActivities: number;
  remainingActivities: number;
  completedHours: number;
  totalPlannedHours: number;
  completedProjectsCount: number;
  inProgressProjectsCount: number;
  totalCareerProjects: number;
  stages: RoadmapStageRecord[];
  completedProjects: PracticalProjectItem[];
  recentActivity: Array<{
    id: string;
    entityType: string;
    title: string;
    status: string;
    reflectionNote: string;
    updatedAt: string;
  }>;
}

export const CAREER_IMAGE_MAP: Record<string, string> = {
  fullstack: '/src/assets/images/career_fullstack_1795942895443.jpg',
  aiml: '/src/assets/images/career_aiml_1795942895040.jpg',
  embedded: '/src/assets/images/career_embedded_1795942894677.jpg',
};

export const HERO_IMAGE_PATH = '/src/assets/images/hero_nexora_workspace_1795942894184.jpg';

export const DEPARTMENT_OPTIONS = [
  { tag: 'CSE', label: 'Computer Science & Engineering (CSE)' },
  { tag: 'IT', label: 'Information Technology (IT)' },
  { tag: 'AI & Data Science', label: 'AI & Data Science' },
  { tag: 'ECE', label: 'Electronics & Communication (ECE)' },
  { tag: 'EEE', label: 'Electrical & Electronics (EEE)' },
  { tag: 'Mechanical & Mechatronics', label: 'Mechanical & Mechatronics' },
] as const;

export const SUGGESTED_INTERESTS = [
  'Web Apps',
  'Full-Stack Systems',
  'AI & LLMs',
  'Computer Vision',
  'Data Science',
  'Robotics',
  'IoT & Sensors',
  'Firmware & MCUs',
  'Cloud & DevOps',
  'Open Source',
  'Cybersecurity',
  'Smart Grids',
] as const;

export const SUGGESTED_EXISTING_SKILLS = [
  'HTML & CSS',
  'JavaScript',
  'TypeScript',
  'React',
  'SQL',
  'Git & GitHub',
  'Python',
  'NumPy / Pandas',
  'C Programming',
  'C++',
  'Arduino',
  'Basic Circuits',
  'Linux CLI',
  'MATLAB',
] as const;

export function normalizeClientDepartment(raw: string | undefined | null): string | null {
  if (!raw) return null;
  const v = raw.trim().toLowerCase();
  if (!v) return null;
  if (v.includes('ai') || v.includes('data science') || v.includes('aiml')) return 'AI & Data Science';
  if (v.includes('ece') || v.includes('electronics & comm') || v.includes('electronics and comm')) return 'ECE';
  if (v.includes('eee') || v.includes('electrical') || v.includes('power')) return 'EEE';
  if (v.includes('mech') || v.includes('robot') || v.includes('mechatron')) return 'Mechanical & Mechatronics';
  if (v === 'it' || v.includes('information tech')) return 'IT';
  if (v.includes('cse') || v.includes('computer') || v.includes('software') || v === 'cs') return 'CSE';
  return null;
}
