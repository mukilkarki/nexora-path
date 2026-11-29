import { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckSquare,
  Square,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useRouter } from '../context/RouterContext';
import type { DashboardSnapshot } from '../types/nexora';

export function DashboardPage() {
  const { apiFetch } = useAuth();
  const { navigate } = useRouter();

  const [snapshot, setSnapshot] = useState<DashboardSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch<DashboardSnapshot>('/api/dashboard');
      setSnapshot(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load dashboard.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, [apiFetch]);

  const handleQuickComplete = async (itemId: string, completed: boolean) => {
    setTogglingId(itemId);
    try {
      await apiFetch(`/api/roadmap/items/${itemId}`, {
        method: 'PATCH',
        body: JSON.stringify({ completed }),
      });
      await loadDashboard();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update task.');
    } finally {
      setTogglingId(null);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-24 rounded-xl bg-[#0D1322] border border-slate-800 animate-pulse" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 rounded-xl bg-[#0D1322] border border-slate-800 animate-pulse" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 h-72 rounded-xl bg-[#0D1322] border border-slate-800 animate-pulse" />
          <div className="lg:col-span-5 h-72 rounded-xl bg-[#0D1322] border border-slate-800 animate-pulse" />
        </div>
      </div>
    );
  }

  if (error || !snapshot) {
    return (
      <div role="alert" className="p-6 rounded-xl border border-rose-500/40 bg-rose-950/30 text-sm text-rose-200">
        {error || 'Unable to load student dashboard.'}
      </div>
    );
  }

  const firstName = snapshot.profile.fullName.trim().split(' ')[0] || 'Student';
  const topGaps = snapshot.gapSummary?.gaps.filter((g) => g.gap > 0).slice(0, 4) ?? [];

  // Determine the clearest next milestone for new or in-progress students
  const nextSetupAction = !snapshot.selectedCareer
    ? {
        title: 'Choose Your Engineering Career Track',
        body: 'Select Full-stack Developer, AI/ML Engineer, or Embedded Systems Engineer to unlock your structured skill graph.',
        cta: 'Select Career Track',
        to: '/careers' as const,
      }
    : !snapshot.hasCompletedAssessment
      ? {
          title: `Complete Your ${snapshot.selectedCareer.title} Skill Assessment`,
          body: 'Rate your current proficiency across required skills so NEXORA PATH can calculate your exact gaps.',
          cta: 'Start Skill Assessment',
          to: '/assessment' as const,
        }
      : !snapshot.activeRoadmap
        ? {
            title: 'Generate Your Personalized Learning Roadmap',
            body: `Convert your calculated ${snapshot.gapSummary?.overallReadiness ?? 0}% readiness into a prerequisite-ordered 5-stage study plan.`,
            cta: 'Generate Roadmap',
            to: '/roadmap' as const,
          }
        : null;

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-800/80 pb-6">
        <div>
          <p className="text-xs text-cyan-400 font-medium">
            {snapshot.selectedCareer ? snapshot.selectedCareer.title : 'No Career Selected Yet'}
            {' · '}
            {snapshot.profile.academicYear}
            {snapshot.profile.college ? ` · ${snapshot.profile.college}` : ''}
          </p>
          <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-bold text-slate-50">
            Welcome back, {firstName}
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            {snapshot.profile.careerGoal ||
              'Track your technical readiness, close skill gaps systematically, and ship practical projects.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => navigate('/resources')}
            className="px-4 py-2 rounded-lg border border-slate-700 hover:border-slate-500 text-slate-200 text-xs font-medium whitespace-nowrap"
          >
            Ask RAG Assistant
          </button>
          <button
            type="button"
            onClick={() => navigate(nextSetupAction ? nextSetupAction.to : '/roadmap')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold whitespace-nowrap"
          >
            <span>{nextSetupAction ? nextSetupAction.cta : 'Continue Roadmap'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Guided Empty/Next-Step Callout for New Students */}
      {nextSetupAction && (
        <section className="p-6 rounded-xl border border-blue-500/40 bg-blue-950/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-blue-300">Recommended Next Step</p>
            <h3 className="mt-1 font-display text-lg font-semibold text-slate-50">
              {nextSetupAction.title}
            </h3>
            <p className="mt-1 text-sm text-slate-300">{nextSetupAction.body}</p>
          </div>
          <button
            type="button"
            onClick={() => navigate(nextSetupAction.to)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold whitespace-nowrap shrink-0"
          >
            <span>{nextSetupAction.cta}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </section>
      )}

      {/* Database-Backed KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-xl border border-slate-800/90 bg-[#0D1322]">
          <p className="text-xs text-slate-400">Profile Completion</p>
          <p className="mt-2 font-mono text-2xl font-bold text-slate-50 tabular-nums">
            {snapshot.profile.profileCompletionPercent}%
          </p>
          <button
            type="button"
            onClick={() => navigate('/profile')}
            className="mt-1 text-xs text-blue-400 hover:underline"
          >
            Edit profile
          </button>
        </div>

        <div className="p-5 rounded-xl border border-slate-800/90 bg-[#0D1322]">
          <p className="text-xs text-slate-400">Skills Assessed</p>
          <p className="mt-2 font-mono text-2xl font-bold text-slate-50 tabular-nums">
            {snapshot.gapSummary
              ? `${snapshot.gapSummary.assessedSkills} / ${snapshot.gapSummary.totalSkills}`
              : '0 / 0'}
          </p>
          <p className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
            Readiness: {snapshot.gapSummary ? `${snapshot.gapSummary.overallReadiness}%` : '—'}
          </p>
        </div>

        <div className="p-5 rounded-xl border border-slate-800/90 bg-[#0D1322]">
          <p className="text-xs text-slate-400">Roadmap Progress</p>
          <p className="mt-2 font-mono text-2xl font-bold text-cyan-400 tabular-nums">
            {snapshot.progress.roadmapCompletionPercent}%
          </p>
          <p className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
            {snapshot.progress.completedActivities} / {snapshot.progress.totalActivities} tasks done
          </p>
        </div>

        <div className="p-5 rounded-xl border border-slate-800/90 bg-[#0D1322]">
          <p className="text-xs text-slate-400">Completed Projects</p>
          <p className="mt-2 font-mono text-2xl font-bold text-emerald-400 tabular-nums">
            {snapshot.progress.completedProjectsCount}
          </p>
          <p className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
            {snapshot.progress.completedHours} / {snapshot.progress.totalPlannedHours} study hrs
          </p>
        </div>
      </div>

      {/* Main Two-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Upcoming Roadmap Tasks & Active Roadmap Overview */}
        <section className="lg:col-span-7 p-6 rounded-xl border border-slate-800/90 bg-[#0D1322] space-y-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h3 className="font-display text-lg font-semibold text-slate-50">
                Upcoming Learning Tasks
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                {snapshot.activeRoadmap
                  ? `${snapshot.activeRoadmap.title} · ${snapshot.activeRoadmap.weeklyHours} hrs/wk`
                  : 'Generate a roadmap to populate your ordered weekly tasks'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/roadmap')}
              className="text-xs font-medium text-blue-400 hover:underline whitespace-nowrap"
            >
              View Roadmap
            </button>
          </div>

          {!snapshot.activeRoadmap ? (
            <div className="py-8 text-center border-t border-slate-800/80">
              <p className="text-sm text-slate-400">
                No active roadmap tasks yet. Generate your personalized roadmap to start checking off
                milestones.
              </p>
              <button
                type="button"
                onClick={() => navigate('/roadmap')}
                className="mt-4 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold"
              >
                Open Roadmap Generator
              </button>
            </div>
          ) : snapshot.upcomingTasks.length === 0 ? (
            <div className="py-8 text-center border-t border-slate-800/80">
              <p className="text-sm text-emerald-300 font-medium">
                All activities in your active roadmap are completed.
              </p>
              <button
                type="button"
                onClick={() => navigate('/assessment')}
                className="mt-3 text-xs text-blue-400 hover:underline"
              >
                Re-assess your skills to plan your next level
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-slate-800/70 border-t border-slate-800/80">
              {snapshot.upcomingTasks.map((task) => (
                <li key={task.id} className="py-3.5 flex items-start justify-between gap-4">
                  <button
                    type="button"
                    disabled={togglingId === task.id}
                    onClick={() => handleQuickComplete(task.id, true)}
                    className="flex items-start gap-3 text-left min-w-0 flex-1 group"
                  >
                    <Square className="w-4 h-4 text-slate-500 group-hover:text-blue-400 mt-0.5 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-100 group-hover:text-white truncate">
                        {task.title}
                      </p>
                      <p className="text-xs text-slate-400 mt-0.5 line-clamp-1">
                        {task.practicalAssignment}
                      </p>
                    </div>
                  </button>
                  <span className="font-mono text-xs text-slate-400 tabular-nums whitespace-nowrap shrink-0">
                    {task.estimatedHours} hrs
                  </span>
                </li>
              ))}
            </ul>
          )}

          {snapshot.completedTasks.length > 0 && (
            <div className="pt-4 border-t border-slate-800/80">
              <p className="text-xs font-medium text-slate-400 mb-2">Recently Completed</p>
              <ul className="space-y-2">
                {snapshot.completedTasks.slice(0, 3).map((task) => (
                  <li key={task.id} className="flex items-center justify-between gap-3 text-xs">
                    <button
                      type="button"
                      disabled={togglingId === task.id}
                      onClick={() => handleQuickComplete(task.id, false)}
                      className="inline-flex items-center gap-2 text-slate-400 hover:text-slate-200 truncate"
                    >
                      <CheckSquare className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span className="line-through truncate">{task.title}</span>
                    </button>
                    <span className="font-mono text-slate-500 tabular-nums whitespace-nowrap">
                      {task.estimatedHours} hrs
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        {/* Right: Skill-Gap Overview */}
        <section className="lg:col-span-5 p-6 rounded-xl border border-slate-800/90 bg-[#0D1322] space-y-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h3 className="font-display text-lg font-semibold text-slate-50">
                Top Skill Gaps
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Highest-priority competencies to bridge next
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/skill-gap')}
              className="text-xs font-medium text-blue-400 hover:underline whitespace-nowrap"
            >
              Full Matrix
            </button>
          </div>

          {!snapshot.gapSummary ? (
            <p className="text-sm text-slate-400 pt-4 border-t border-slate-800/80">
              Select a career track and save an assessment to view calculated skill gaps.
            </p>
          ) : topGaps.length === 0 ? (
            <p className="text-sm text-emerald-300 pt-4 border-t border-slate-800/80">
              All required skills for {snapshot.gapSummary.careerTitle} currently meet target levels.
            </p>
          ) : (
            <div className="divide-y divide-slate-800/70 border-t border-slate-800/80">
              {topGaps.map((g) => (
                <div key={g.skillId} className="py-3.5 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium text-slate-100">{g.skillName}</p>
                    <span className="font-mono text-xs text-rose-300 tabular-nums">
                      Gap -{g.gap} · Score {g.priorityScore}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">
                    Current: {g.currentLevel}/3 · Target: {g.requiredLevel}/3
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Recommended Practical Projects Row */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-display text-lg font-semibold text-slate-50">
              Recommended Practical Projects
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Matched to your active skill gaps and target career track
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/projects')}
            className="text-xs font-medium text-blue-400 hover:underline whitespace-nowrap"
          >
            All Projects
          </button>
        </div>

        {snapshot.recommendedProjects.length === 0 ? (
          <div className="p-6 rounded-xl border border-slate-800 bg-[#0D1322] text-sm text-slate-400">
            Select a career track to view tailored project recommendations.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {snapshot.recommendedProjects.map((proj) => (
              <article
                key={proj.id}
                className="p-5 rounded-xl border border-slate-800/90 bg-[#0D1322] flex flex-col justify-between gap-4"
              >
                <div>
                  <p className="text-xs text-slate-400">
                    <span className="capitalize text-cyan-400">{proj.difficulty}</span>
                    {' · '}
                    <span className="font-mono tabular-nums">~{proj.estimatedHours} hrs</span>
                    {' · '}
                    <span className="capitalize">{proj.studentStatus.replace('_', ' ')}</span>
                  </p>
                  <h4 className="mt-2 font-display text-base font-semibold text-slate-100">
                    {proj.title}
                  </h4>
                  <p className="mt-1.5 text-xs text-slate-300 leading-relaxed line-clamp-3">
                    {proj.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-800/80">
                  <button
                    type="button"
                    onClick={() => navigate('/projects')}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-400 hover:text-blue-300"
                  >
                    <span>Open Project Blueprint</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
