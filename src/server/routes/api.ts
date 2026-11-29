import { Router } from 'express';
import { z } from 'zod';
import { getDatabaseConnectionInfo, pool } from '../../db/index.ts';
import { ensureSeeded } from '../../db/seed.ts';
import { requireAuth, optionalAuth, type AuthRequest } from '../../middleware/auth.ts';
import { createRateLimiter } from '../../middleware/rateLimit.ts';
import {
  getActiveRoadmap,
  getCareersWithSkills,
  getComputedSkillGaps,
  getProfileById,
  getProgressDashboard,
  getProjectsForStudent,
  getResourcesCatalogue,
  getStudentAssessmentState,
  getStudentDashboardSnapshot,
  persistGeneratedRoadmap,
  saveStudentAssessment,
  toggleRoadmapItemCompletion,
  updateProfileById,
  updateProjectProgress,
} from '../repositories/nexoraRepo.ts';
import { generateRuleBasedRoadmap } from '../engines/roadmapEngine.ts';
import {
  chatWithCareerMentor,
  explainSkillGapsWithAI,
  enrichRoadmapWithAI,
  searchLiveCoursesWithGoogle,
  synthesizeGroundedRagAnswer,
} from '../engines/aiService.ts';
import {
  ingestResourceEmbeddings,
  retrieveRelevantChunks,
} from '../engines/ragEngine.ts';

export const apiRouter = Router();

const aiRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  maxRequests: 25,
  keyPrefix: 'ai',
});

// Ensure structured seed catalogue exists lazily on API traffic (skip for /health)
apiRouter.use(async (req, res, next) => {
  if (req.path === '/health') {
    next();
    return;
  }

  try {
    await ensureSeeded();
    next();
  } catch (error) {
    console.error('Database seed initialization error:', error);
    const connInfo = getDatabaseConnectionInfo();
    const pgCode =
      (error as { code?: string; cause?: { code?: string } })?.code ||
      (error as { cause?: { code?: string } })?.cause?.code;

    if (connInfo.mode === 'none') {
      res.status(503).json({
        error: 'Database is not configured. Add DATABASE_URL (or connect Neon in Vercel) and redeploy.',
      });
      return;
    }

    if (pgCode === '42P01') {
      res.status(503).json({
        error: 'Database tables are not created yet. Run `npm run db:push` against your Neon database.',
      });
      return;
    }

    res.status(503).json({
      error: 'Unable to reach PostgreSQL database. Check your Neon DATABASE_URL and retry.',
    });
  }
});

// Validation Schemas
const UpdateProfileSchema = z.object({
  fullName: z.string().trim().min(1, 'Full name is required').max(120).optional(),
  college: z.string().trim().max(160).optional(),
  department: z.string().trim().max(120).optional(),
  academicYear: z
    .enum(['1st Year', '2nd Year', '3rd Year', '4th Year', 'Graduate'])
    .optional(),
  interests: z.array(z.string().trim().min(1).max(60)).max(15).optional(),
  careerGoal: z.string().trim().max(300).optional(),
  selectedCareerId: z.string().uuid().nullable().optional(),
  learningStyle: z
    .enum([
      'Hands-on Projects',
      'Official Documentation',
      'Video & Visual Walkthroughs',
      'Structured Courses',
      'Mixed Practical + Reading',
    ])
    .optional(),
  weeklyHours: z.number().int().min(2).max(60).optional(),
  existingSkills: z.array(z.string().trim().min(1).max(60)).max(30).optional(),
  onboardingCompleted: z.boolean().optional(),
});

const SubmitAssessmentSchema = z.object({
  careerId: z.string().uuid('Please select a valid career track'),
  notes: z.string().trim().max(500).optional().default(''),
  entries: z
    .array(
      z.object({
        skillId: z.string().uuid(),
        proficiency: z.number().int().min(0).max(3),
        evidence: z.string().trim().max(400).optional().default(''),
      })
    )
    .min(1, 'Please rate at least one skill before submitting'),
});

const GenerateRoadmapSchema = z.object({
  careerId: z.string().uuid().optional(),
  weeklyHours: z.number().int().min(2).max(60).optional(),
  useAiNarrative: z.boolean().optional().default(true),
});

const ToggleItemSchema = z.object({
  completed: z.boolean(),
  reflectionNote: z.string().trim().max(500).optional(),
});

const ProjectProgressSchema = z.object({
  status: z.enum(['not_started', 'in_progress', 'completed']),
  reflectionNote: z.string().trim().max(600).optional().default(''),
});

const RagQuerySchema = z.object({
  query: z.string().trim().min(2, 'Enter a topic or question').max(300),
  skillSlug: z.string().trim().max(80).optional(),
  limit: z.number().int().min(1).max(8).optional().default(5),
});

const LiveCourseSearchSchema = z.object({
  query: z.string().trim().min(2, 'Enter a skill or course topic').max(250),
  pricingPreference: z.enum(['all', 'free', 'paid']).optional().default('all'),
});

const MentorChatSchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(['user', 'model']),
        text: z.string().trim().min(1).max(2000),
      })
    )
    .min(1, 'Enter a message to send')
    .max(24),
  speedMode: z.enum(['balanced', 'fast']).optional().default('balanced'),
  useWebSearch: z.boolean().optional().default(false),
});

function formatZodError(error: z.ZodError): string {
  return error.issues.map((i) => `${i.path.join('.') || 'input'}: ${i.message}`).join('; ');
}

// 1. Health Check (includes safe live DB ping without exposing credentials)
apiRouter.get('/health', async (_req, res) => {
  const connInfo = getDatabaseConnectionInfo();
  let databaseConnected = false;
  let tablesReady = false;
  let databaseStatus: string = connInfo.mode === 'none' ? 'not_configured' : 'checking';

  if (connInfo.mode !== 'none') {
    try {
      await pool.query('SELECT 1');
      databaseConnected = true;
      try {
        await pool.query('SELECT 1 FROM careers LIMIT 1');
        tablesReady = true;
        databaseStatus = 'ready';
      } catch (tableErr) {
        const code = (tableErr as { code?: string })?.code;
        databaseStatus = code === '42P01' ? 'tables_missing_run_db_push' : 'connected_check_schema';
      }
    } catch (connErr) {
      const errObj = connErr as { code?: string; message?: string };
      databaseStatus = errObj.code || 'connection_failed';
    }
  }

  res.json({
    status: 'ok',
    service: 'nexora-path-api',
    databaseConfigured: connInfo.mode !== 'none',
    databaseSource: connInfo.sourceEnvVar || 'none',
    databaseConnected,
    tablesReady,
    databaseStatus,
    timestamp: new Date().toISOString(),
  });
});

// 2. Public Career Knowledge Catalogue
apiRouter.get('/careers', async (_req, res) => {
  try {
    const data = await getCareersWithSkills();
    res.json({ careers: data });
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to load careers' });
  }
});

// 3. Student Profile (Protected)
apiRouter.get('/profile', requireAuth, async (req: AuthRequest, res) => {
  try {
    const profile = await getProfileById(req.profile!.id);
    if (!profile) {
      res.status(404).json({ error: 'Student profile not found.' });
      return;
    }
    res.json({ profile });
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to load profile' });
  }
});

apiRouter.put('/profile', requireAuth, async (req: AuthRequest, res) => {
  const parsed = UpdateProfileSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: formatZodError(parsed.error) });
    return;
  }

  try {
    const updated = await updateProfileById(req.profile!.id, parsed.data);
    res.json({ profile: updated });
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to update profile' });
  }
});

// 4. Skill Assessment Engine (Protected)
apiRouter.get('/assessment', requireAuth, async (req: AuthRequest, res) => {
  const careerId = typeof req.query.careerId === 'string' ? req.query.careerId : undefined;
  try {
    const state = await getStudentAssessmentState(req.profile!.id, careerId);
    res.json(state);
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to load assessment' });
  }
});

apiRouter.post('/assessment', requireAuth, async (req: AuthRequest, res) => {
  const parsed = SubmitAssessmentSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: formatZodError(parsed.error) });
    return;
  }

  try {
    // Also ensure profile selectedCareerId stays aligned
    await updateProfileById(req.profile!.id, { selectedCareerId: parsed.data.careerId });

    const result = await saveStudentAssessment({
      profileId: req.profile!.id,
      careerId: parsed.data.careerId,
      notes: parsed.data.notes,
      entries: parsed.data.entries.map((e) => ({
        skillId: e.skillId,
        proficiency: e.proficiency as 0 | 1 | 2 | 3,
        evidence: e.evidence,
      })),
    });

    res.status(201).json(result);
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to save assessment' });
  }
});

// 5. Skill-Gap Analysis Engine (Protected)
apiRouter.get('/skill-gap', requireAuth, async (req: AuthRequest, res) => {
  const careerId = typeof req.query.careerId === 'string' ? req.query.careerId : undefined;
  try {
    const data = await getComputedSkillGaps(req.profile!.id, careerId);
    if (!data) {
      res.json({
        career: null,
        latestAssessment: null,
        gapSummary: null,
      });
      return;
    }
    res.json({
      career: data.career,
      latestAssessment: data.latestAssessment,
      gapSummary: data.gapSummary,
    });
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to compute skill gaps' });
  }
});

apiRouter.post('/ai/explain-gaps', requireAuth, aiRateLimiter, async (req: AuthRequest, res) => {
  try {
    const profile = await getProfileById(req.profile!.id);
    const gapData = await getComputedSkillGaps(req.profile!.id);
    if (!profile || !gapData) {
      res.status(400).json({ error: 'Select a target career and complete a skill assessment first.' });
      return;
    }

    const result = await explainSkillGapsWithAI({
      studentName: profile.fullName,
      academicYear: profile.academicYear,
      learningStyle: profile.learningStyle,
      gapSummary: gapData.gapSummary,
    });

    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to generate gap explanation' });
  }
});

// 6. Personalized Learning Roadmap Engine (Protected)
apiRouter.get('/roadmap', requireAuth, async (req: AuthRequest, res) => {
  try {
    const roadmap = await getActiveRoadmap(req.profile!.id);
    res.json({ roadmap });
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to load roadmap' });
  }
});

apiRouter.post('/roadmap/generate', requireAuth, aiRateLimiter, async (req: AuthRequest, res) => {
  const parsed = GenerateRoadmapSchema.safeParse(req.body ?? {});
  if (!parsed.success) {
    res.status(400).json({ error: formatZodError(parsed.error) });
    return;
  }

  try {
    const profile = await getProfileById(req.profile!.id);
    if (!profile) {
      res.status(404).json({ error: 'Student profile not found.' });
      return;
    }

    const careerId = parsed.data.careerId || profile.selectedCareerId;
    if (!careerId) {
      res.status(400).json({ error: 'Please select a target career before generating a roadmap.' });
      return;
    }

    const weeklyHours = parsed.data.weeklyHours ?? profile.weeklyHours;
    if (parsed.data.weeklyHours && parsed.data.weeklyHours !== profile.weeklyHours) {
      await updateProfileById(profile.id, { weeklyHours });
    }

    const gapData = await getComputedSkillGaps(profile.id, careerId);
    if (!gapData) {
      res.status(404).json({ error: 'Selected career could not be found.' });
      return;
    }

    // Step 1: Always run deterministic prerequisite-aware rule engine first
    const basePlan = generateRuleBasedRoadmap({
      careerTitle: gapData.career.title,
      studentName: profile.fullName,
      academicYear: profile.academicYear,
      learningStyle: profile.learningStyle,
      weeklyHours,
      requirements: gapData.requirements,
      gaps: gapData.gapSummary.gaps,
    });

    // Step 2: Optionally enrich narrative explanations with Gemini (strictly preserving order & metrics)
    let finalPlan = basePlan;
    let generationMode: 'ai_enhanced' | 'rule_based' = 'rule_based';
    let aiFallbackReason: string | null = parsed.data.useAiNarrative
      ? null
      : 'Generated directly via deterministic rule-based roadmap engine as requested.';

    if (parsed.data.useAiNarrative) {
      const enriched = await enrichRoadmapWithAI({
        plan: basePlan,
        studentName: profile.fullName,
        academicYear: profile.academicYear,
        learningStyle: profile.learningStyle,
        careerGoal: profile.careerGoal,
      });
      finalPlan = enriched.plan;
      generationMode = enriched.generationMode;
      aiFallbackReason = enriched.aiFallbackReason;
    }

    const saved = await persistGeneratedRoadmap({
      profileId: profile.id,
      careerId,
      assessmentId: gapData.latestAssessment?.id ?? null,
      plan: finalPlan,
      generationMode,
      aiFallbackReason,
    });

    res.status(201).json({ roadmap: saved });
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to generate roadmap' });
  }
});

apiRouter.patch('/roadmap/items/:itemId', requireAuth, async (req: AuthRequest, res) => {
  const itemId = String(req.params.itemId ?? '');
  if (!z.string().uuid().safeParse(itemId).success) {
    res.status(400).json({ error: 'Invalid roadmap item ID.' });
    return;
  }

  const parsed = ToggleItemSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: formatZodError(parsed.error) });
    return;
  }

  try {
    const updated = await toggleRoadmapItemCompletion(
      req.profile!.id,
      itemId,
      parsed.data.completed,
      parsed.data.reflectionNote
    );
    if (!updated) {
      res.status(404).json({ error: 'Roadmap activity not found.' });
      return;
    }
    res.json({ item: updated });
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to update activity' });
  }
});

// 7. Curated Learning Resources + pgvector RAG Pipeline
apiRouter.get('/resources', optionalAuth, async (req: AuthRequest, res) => {
  try {
    const skillSlug = typeof req.query.skillSlug === 'string' ? req.query.skillSlug : undefined;
    const difficulty = typeof req.query.difficulty === 'string' ? req.query.difficulty : undefined;
    const resourceType =
      typeof req.query.resourceType === 'string' ? req.query.resourceType : undefined;
    const pricingTier =
      typeof req.query.pricingTier === 'string' ? req.query.pricingTier : undefined;
    const search = typeof req.query.search === 'string' ? req.query.search : undefined;
    const careerOnly = req.query.careerOnly === 'true';

    let careerId: string | undefined;
    if (careerOnly && req.profile) {
      const profile = await getProfileById(req.profile.id);
      careerId = profile?.selectedCareerId ?? undefined;
    }

    const data = await getResourcesCatalogue({
      skillSlug,
      difficulty,
      resourceType,
      pricingTier,
      search,
      careerId,
    });
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to load resources' });
  }
});

apiRouter.post('/rag/query', requireAuth, aiRateLimiter, async (req: AuthRequest, res) => {
  const parsed = RagQuerySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: formatZodError(parsed.error) });
    return;
  }

  try {
    const profile = await getProfileById(req.profile!.id);
    let careerTitle: string | undefined;
    if (profile?.selectedCareerId) {
      const gapData = await getComputedSkillGaps(profile.id);
      careerTitle = gapData?.career.title;
    }

    const retrieval = await retrieveRelevantChunks({
      query: parsed.data.query,
      skillSlug: parsed.data.skillSlug,
      limit: parsed.data.limit,
    });

    const grounded = await synthesizeGroundedRagAnswer({
      query: parsed.data.query,
      careerTitle,
      retrievedChunks: retrieval.chunks,
    });

    res.json({
      retrievalMode: retrieval.mode,
      retrievalFallbackReason: retrieval.fallbackReason,
      retrievedChunks: retrieval.chunks,
      synthesisMode: grounded.mode,
      synthesisFallbackReason: grounded.fallbackReason,
      synthesis: grounded.synthesis,
      verifiedCitations: grounded.verifiedCitations,
    });
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'RAG query failed' });
  }
});

apiRouter.post('/rag/ingest', requireAuth, aiRateLimiter, async (_req: AuthRequest, res) => {
  try {
    const stats = await ingestResourceEmbeddings();
    res.json({
      message: stats.embeddingProviderAvailable
        ? `Indexed ${stats.embeddedChunks} of ${stats.totalChunks} chunks with pgvector embeddings.`
        : `Chunked ${stats.totalChunks} verified passages. Embedding provider unavailable; keyword search remains active.`,
      stats,
    });
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to ingest RAG index' });
  }
});

// 7b. Live Google Search Grounded Course Discovery & Multi-Turn Career Mentor
apiRouter.post('/ai/search-courses', requireAuth, aiRateLimiter, async (req: AuthRequest, res) => {
  const parsed = LiveCourseSearchSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: formatZodError(parsed.error) });
    return;
  }

  try {
    const profile = await getProfileById(req.profile!.id);
    const gapData = profile?.selectedCareerId
      ? await getComputedSkillGaps(req.profile!.id)
      : null;

    const result = await searchLiveCoursesWithGoogle({
      query: parsed.data.query,
      careerTitle: gapData?.career.title ?? 'Software & Engineering',
      department: profile?.department || 'Engineering',
      academicYear: profile?.academicYear || '1st Year',
      pricingPreference: parsed.data.pricingPreference,
    });

    res.json(result);
  } catch (error) {
    res.status(500).json({
      error: error instanceof Error ? error.message : 'Live course search failed',
    });
  }
});

apiRouter.post('/ai/chat', requireAuth, aiRateLimiter, async (req: AuthRequest, res) => {
  const parsed = MentorChatSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: formatZodError(parsed.error) });
    return;
  }

  try {
    const profile = await getProfileById(req.profile!.id);
    const gapData = profile?.selectedCareerId
      ? await getComputedSkillGaps(req.profile!.id)
      : null;
    const activeRoadmap = await getActiveRoadmap(req.profile!.id);

    const topGaps =
      gapData?.gapSummary.gaps
        .filter((g) => g.gap > 0)
        .slice(0, 5)
        .map((g) => `${g.skillName} (${g.currentLevelLabel} -> ${g.requiredLevelLabel})`) ?? [];

    const nextRoadmapTasks =
      activeRoadmap?.stages
        .flatMap((st) => st.items)
        .filter((item) => !item.completed)
        .slice(0, 3)
        .map((item) => item.title) ?? [];

    const result = await chatWithCareerMentor({
      messages: parsed.data.messages,
      speedMode: parsed.data.speedMode,
      useWebSearch: parsed.data.useWebSearch,
      studentContext: {
        fullName: profile?.fullName || '',
        college: profile?.college || '',
        department: profile?.department || '',
        academicYear: profile?.academicYear || '1st Year',
        careerTitle: gapData?.career.title || '',
        careerGoal: profile?.careerGoal || '',
        weeklyHours: profile?.weeklyHours ?? 8,
        learningStyle: profile?.learningStyle || 'Hands-on Projects',
        overallReadiness: gapData?.latestAssessment
          ? gapData.gapSummary.overallReadiness
          : null,
        topGaps,
        roadmapPercent: activeRoadmap ? activeRoadmap.completionPercent : null,
        nextRoadmapTasks,
      },
    });

    res.json(result);
  } catch (error) {
    res.status(500).json({
      error: error instanceof Error ? error.message : 'Career mentor request failed',
    });
  }
});

// 8. Practical Project Recommendations & Progress
apiRouter.get('/projects', optionalAuth, async (req: AuthRequest, res) => {
  const careerId = typeof req.query.careerId === 'string' ? req.query.careerId : undefined;
  const department =
    typeof req.query.department === 'string' ? req.query.department : undefined;
  const allCareers = req.query.allCareers === 'true';
  try {
    const list = await getProjectsForStudent(req.profile?.id, careerId, department, allCareers);
    res.json({ projects: list });
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to load projects' });
  }
});

apiRouter.patch('/projects/:projectId/progress', requireAuth, async (req: AuthRequest, res) => {
  const projectId = String(req.params.projectId ?? '');
  if (!z.string().uuid().safeParse(projectId).success) {
    res.status(400).json({ error: 'Invalid project ID.' });
    return;
  }

  const parsed = ProjectProgressSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: formatZodError(parsed.error) });
    return;
  }

  try {
    const updated = await updateProjectProgress({
      profileId: req.profile!.id,
      projectId,
      status: parsed.data.status,
      reflectionNote: parsed.data.reflectionNote,
    });
    if (!updated) {
      res.status(404).json({ error: 'Project not found.' });
      return;
    }
    res.json({ progress: updated });
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to update project status' });
  }
});

// 9. Progress Tracking & Main Dashboard (Protected)
apiRouter.get('/progress', requireAuth, async (req: AuthRequest, res) => {
  try {
    const summary = await getProgressDashboard(req.profile!.id);
    res.json(summary);
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to load progress data' });
  }
});

apiRouter.get('/dashboard', requireAuth, async (req: AuthRequest, res) => {
  try {
    const snapshot = await getStudentDashboardSnapshot(req.profile!.id);
    if (!snapshot) {
      res.status(404).json({ error: 'Student dashboard not found.' });
      return;
    }
    res.json(snapshot);
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to load dashboard' });
  }
});
