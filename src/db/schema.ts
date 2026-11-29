import { relations } from 'drizzle-orm';
import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  vector,
} from 'drizzle-orm/pg-core';

// 1. Careers catalogue (extensible architecture for adding careers without code changes)
export const careers = pgTable(
  'careers',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    slug: text('slug').notNull().unique(),
    title: text('title').notNull(),
    tagline: text('tagline').notNull(),
    description: text('description').notNull(),
    targetAudience: text('target_audience').notNull().default('First-year college students'),
    estimatedMonths: integer('estimated_months').notNull().default(6),
    accentColor: text('accent_color').notNull().default('#3B82F6'),
    imageKey: text('image_key').notNull().default('fullstack'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [uniqueIndex('careers_slug_idx').on(table.slug)]
);

// 2. Student profiles (linked to Firebase Auth UID)
export const profiles = pgTable(
  'profiles',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    uid: text('uid').notNull().unique(),
    email: text('email').notNull(),
    fullName: text('full_name').notNull().default(''),
    college: text('college').notNull().default(''),
    department: text('department').notNull().default(''),
    academicYear: text('academic_year').notNull().default('1st Year'),
    interests: jsonb('interests').$type<string[]>().notNull().default([]),
    careerGoal: text('career_goal').notNull().default(''),
    selectedCareerId: uuid('selected_career_id').references(() => careers.id, {
      onDelete: 'set null',
    }),
    learningStyle: text('learning_style').notNull().default('Hands-on Projects'),
    weeklyHours: integer('weekly_hours').notNull().default(8),
    existingSkills: jsonb('existing_skills').$type<string[]>().notNull().default([]),
    onboardingCompleted: boolean('onboarding_completed').notNull().default(false),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('profiles_uid_idx').on(table.uid),
    index('profiles_selected_career_idx').on(table.selectedCareerId),
  ]
);

// 3. Skills master taxonomy
export const skills = pgTable(
  'skills',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    slug: text('slug').notNull().unique(),
    name: text('name').notNull(),
    description: text('description').notNull(),
    category: text('category').notNull(),
    relatedSkills: jsonb('related_skills').$type<string[]>().notNull().default([]),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [uniqueIndex('skills_slug_idx').on(table.slug)]
);

// 4. Career-to-Skill requirements mapping (structured source of truth; LLM never mutates)
export const careerSkills = pgTable(
  'career_skills',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    careerId: uuid('career_id')
      .references(() => careers.id, { onDelete: 'cascade' })
      .notNull(),
    skillId: uuid('skill_id')
      .references(() => skills.id, { onDelete: 'cascade' })
      .notNull(),
    recommendedProficiency: integer('recommended_proficiency').notNull().default(2), // 1=Beginner, 2=Intermediate, 3=Advanced
    priority: integer('priority').notNull().default(3), // 1 (lowest) to 5 (highest)
    stageOrder: integer('stage_order').notNull().default(1), // 1..5 roadmap stage bucket
    careerRelevance: integer('career_relevance').notNull().default(80), // 1..100 weight
    estimatedHours: integer('estimated_hours').notNull().default(16),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('career_skills_pair_idx').on(table.careerId, table.skillId),
    index('career_skills_career_idx').on(table.careerId),
  ]
);

// 5. Skill prerequisite DAG edges
export const skillPrerequisites = pgTable(
  'skill_prerequisites',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    skillId: uuid('skill_id')
      .references(() => skills.id, { onDelete: 'cascade' })
      .notNull(),
    prerequisiteSkillId: uuid('prerequisite_skill_id')
      .references(() => skills.id, { onDelete: 'cascade' })
      .notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('skill_prereq_pair_idx').on(table.skillId, table.prerequisiteSkillId),
    index('skill_prereq_skill_idx').on(table.skillId),
  ]
);

// 6. Skill assessment sessions
export const assessments = pgTable(
  'assessments',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    profileId: uuid('profile_id')
      .references(() => profiles.id, { onDelete: 'cascade' })
      .notNull(),
    careerId: uuid('career_id')
      .references(() => careers.id, { onDelete: 'cascade' })
      .notNull(),
    status: text('status').notNull().default('completed'), // 'in_progress' | 'completed'
    notes: text('notes').notNull().default(''),
    overallReadiness: integer('overall_readiness').notNull().default(0), // 0..100
    completedAt: timestamp('completed_at').defaultNow(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    index('assessments_profile_idx').on(table.profileId),
    index('assessments_career_idx').on(table.careerId),
  ]
);

// 7. Student self-assessed skill proficiencies (0=Never practiced, 1=Beginner, 2=Intermediate, 3=Advanced)
export const studentSkills = pgTable(
  'student_skills',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    profileId: uuid('profile_id')
      .references(() => profiles.id, { onDelete: 'cascade' })
      .notNull(),
    assessmentId: uuid('assessment_id').references(() => assessments.id, {
      onDelete: 'set null',
    }),
    skillId: uuid('skill_id')
      .references(() => skills.id, { onDelete: 'cascade' })
      .notNull(),
    proficiency: integer('proficiency').notNull().default(0),
    evidence: text('evidence').notNull().default(''),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('student_skills_profile_skill_idx').on(table.profileId, table.skillId),
    index('student_skills_profile_idx').on(table.profileId),
  ]
);

// 8. Generated personalized roadmaps
export const roadmaps = pgTable(
  'roadmaps',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    profileId: uuid('profile_id')
      .references(() => profiles.id, { onDelete: 'cascade' })
      .notNull(),
    careerId: uuid('career_id')
      .references(() => careers.id, { onDelete: 'cascade' })
      .notNull(),
    assessmentId: uuid('assessment_id').references(() => assessments.id, {
      onDelete: 'set null',
    }),
    title: text('title').notNull(),
    summary: text('summary').notNull(),
    weeklyHours: integer('weekly_hours').notNull().default(8),
    totalEstimatedHours: integer('total_estimated_hours').notNull().default(0),
    totalEstimatedWeeks: integer('total_estimated_weeks').notNull().default(0),
    generationMode: text('generation_mode').notNull().default('rule_based'), // 'ai_enhanced' | 'rule_based'
    aiFallbackReason: text('ai_fallback_reason'),
    isActive: boolean('is_active').notNull().default(true),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    index('roadmaps_profile_idx').on(table.profileId),
    index('roadmaps_active_idx').on(table.profileId, table.isActive),
  ]
);

// 9. Ordered roadmap stages (Stage 1..5)
export const roadmapStages = pgTable(
  'roadmap_stages',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    roadmapId: uuid('roadmap_id')
      .references(() => roadmaps.id, { onDelete: 'cascade' })
      .notNull(),
    stageNumber: integer('stage_number').notNull(),
    title: text('title').notNull(),
    description: text('description').notNull(),
    aiExplanation: text('ai_explanation'),
    estimatedWeeks: integer('estimated_weeks').notNull().default(1),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('roadmap_stages_roadmap_idx').on(table.roadmapId)]
);

// 10. Individual actionable learning items within stages
export const roadmapItems = pgTable(
  'roadmap_items',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    stageId: uuid('stage_id')
      .references(() => roadmapStages.id, { onDelete: 'cascade' })
      .notNull(),
    roadmapId: uuid('roadmap_id')
      .references(() => roadmaps.id, { onDelete: 'cascade' })
      .notNull(),
    skillId: uuid('skill_id').references(() => skills.id, { onDelete: 'set null' }),
    title: text('title').notNull(),
    learningObjective: text('learning_objective').notNull(),
    topics: jsonb('topics').$type<string[]>().notNull().default([]),
    practicalAssignment: text('practical_assignment').notNull(),
    estimatedHours: integer('estimated_hours').notNull().default(8),
    priority: text('priority').notNull().default('high'), // 'critical' | 'high' | 'medium' | 'maintenance'
    currentLevel: integer('current_level').notNull().default(0),
    requiredLevel: integer('required_level').notNull().default(2),
    gapSize: integer('gap_size').notNull().default(2),
    orderIndex: integer('order_index').notNull().default(0),
    completed: boolean('completed').notNull().default(false),
    completedAt: timestamp('completed_at'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    index('roadmap_items_stage_idx').on(table.stageId),
    index('roadmap_items_roadmap_idx').on(table.roadmapId),
  ]
);

// 11. Verified curated learning resources
export const learningResources = pgTable(
  'learning_resources',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    skillId: uuid('skill_id')
      .references(() => skills.id, { onDelete: 'cascade' })
      .notNull(),
    slug: text('slug').notNull().unique(),
    title: text('title').notNull(),
    provider: text('provider').notNull(),
    url: text('url').notNull(),
    topic: text('topic').notNull(),
    difficulty: text('difficulty').notNull().default('beginner'), // 'beginner' | 'intermediate' | 'advanced'
    resourceType: text('resource_type').notNull().default('documentation'), // 'documentation' | 'tutorial' | 'course' | 'practice' | 'video'
    pricingTier: text('pricing_tier').notNull().default('free'), // 'free' | 'freemium' | 'paid'
    priceNote: text('price_note').notNull().default('100% Free'),
    description: text('description').notNull(),
    contentBody: text('content_body').notNull().default(''),
    sourceMetadata: jsonb('source_metadata')
      .$type<{
        curatedBy: string;
        verifiedDate: string;
        license?: string;
        contentAccess: 'full_summary' | 'metadata_only';
      }>()
      .notNull(),
    isVerified: boolean('is_verified').notNull().default(true),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('learning_resources_slug_idx').on(table.slug),
    index('learning_resources_skill_idx').on(table.skillId),
  ]
);

// 12. Chunked & embedded knowledge units for pgvector RAG retrieval
export const resourceChunks = pgTable(
  'resource_chunks',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    resourceId: uuid('resource_id')
      .references(() => learningResources.id, { onDelete: 'cascade' })
      .notNull(),
    skillId: uuid('skill_id')
      .references(() => skills.id, { onDelete: 'cascade' })
      .notNull(),
    chunkIndex: integer('chunk_index').notNull().default(0),
    content: text('content').notNull(),
    tokenCount: integer('token_count').notNull().default(0),
    metadata: jsonb('metadata')
      .$type<{
        title: string;
        provider: string;
        url: string;
        topic: string;
        skillSlug: string;
        resourceType: string;
        difficulty: string;
      }>()
      .notNull(),
    embedding: vector('embedding', { dimensions: 768 }),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    index('resource_chunks_resource_idx').on(table.resourceId),
    index('resource_chunks_skill_idx').on(table.skillId),
  ]
);

// 13. Practical project recommendations catalogue
export const projects = pgTable(
  'projects',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    careerId: uuid('career_id')
      .references(() => careers.id, { onDelete: 'cascade' })
      .notNull(),
    slug: text('slug').notNull().unique(),
    title: text('title').notNull(),
    description: text('description').notNull(),
    difficulty: text('difficulty').notNull().default('beginner'), // 'beginner' | 'intermediate' | 'advanced'
    skillsPracticed: jsonb('skills_practiced').$type<string[]>().notNull().default([]),
    departments: jsonb('departments').$type<string[]>().notNull().default([]),
    prerequisites: jsonb('prerequisites').$type<string[]>().notNull().default([]),
    expectedOutcome: text('expected_outcome').notNull(),
    developmentStages: jsonb('development_stages').$type<string[]>().notNull().default([]),
    estimatedHours: integer('estimated_hours').notNull().default(12),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('projects_slug_idx').on(table.slug),
    index('projects_career_idx').on(table.careerId),
  ]
);

// 14. Student progress ledger (roadmap activities + project completions)
export const studentProgress = pgTable(
  'student_progress',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    profileId: uuid('profile_id')
      .references(() => profiles.id, { onDelete: 'cascade' })
      .notNull(),
    roadmapItemId: uuid('roadmap_item_id').references(() => roadmapItems.id, {
      onDelete: 'cascade',
    }),
    projectId: uuid('project_id').references(() => projects.id, {
      onDelete: 'cascade',
    }),
    entityType: text('entity_type').notNull(), // 'roadmap_item' | 'project'
    status: text('status').notNull().default('not_started'), // 'not_started' | 'in_progress' | 'completed'
    reflectionNote: text('reflection_note').notNull().default(''),
    completedAt: timestamp('completed_at'),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    index('student_progress_profile_idx').on(table.profileId),
    index('student_progress_item_idx').on(table.roadmapItemId),
    index('student_progress_project_idx').on(table.projectId),
  ]
);

// Relations
export const careersRelations = relations(careers, ({ many }) => ({
  careerSkills: many(careerSkills),
  projects: many(projects),
  profiles: many(profiles),
}));

export const profilesRelations = relations(profiles, ({ one, many }) => ({
  selectedCareer: one(careers, {
    fields: [profiles.selectedCareerId],
    references: [careers.id],
  }),
  assessments: many(assessments),
  studentSkills: many(studentSkills),
  roadmaps: many(roadmaps),
  progressEntries: many(studentProgress),
}));

export const skillsRelations = relations(skills, ({ many }) => ({
  careerSkills: many(careerSkills),
  resources: many(learningResources),
  chunks: many(resourceChunks),
}));

export const careerSkillsRelations = relations(careerSkills, ({ one }) => ({
  career: one(careers, {
    fields: [careerSkills.careerId],
    references: [careers.id],
  }),
  skill: one(skills, {
    fields: [careerSkills.skillId],
    references: [skills.id],
  }),
}));

export const roadmapsRelations = relations(roadmaps, ({ one, many }) => ({
  profile: one(profiles, {
    fields: [roadmaps.profileId],
    references: [profiles.id],
  }),
  career: one(careers, {
    fields: [roadmaps.careerId],
    references: [careers.id],
  }),
  stages: many(roadmapStages),
  items: many(roadmapItems),
}));

export const roadmapStagesRelations = relations(roadmapStages, ({ one, many }) => ({
  roadmap: one(roadmaps, {
    fields: [roadmapStages.roadmapId],
    references: [roadmaps.id],
  }),
  items: many(roadmapItems),
}));

export const roadmapItemsRelations = relations(roadmapItems, ({ one }) => ({
  stage: one(roadmapStages, {
    fields: [roadmapItems.stageId],
    references: [roadmapStages.id],
  }),
  roadmap: one(roadmaps, {
    fields: [roadmapItems.roadmapId],
    references: [roadmaps.id],
  }),
  skill: one(skills, {
    fields: [roadmapItems.skillId],
    references: [skills.id],
  }),
}));
