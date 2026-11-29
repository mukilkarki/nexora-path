import { useEffect, useState } from 'react';
import { ArrowRight, CheckSquare, Square } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useRouter } from '../context/RouterContext';
import type { ProgressDashboardData } from '../types/nexora';

export function ProgressPage() {
  const { apiFetch } = useAuth();
  const { navigate } = useRouter();

  const [data, setData] = useState<ProgressDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadProgress = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<ProgressDashboardData>('/api/progress');
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load progress tracking.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProgress();
  }, [apiFetch]);

  const handleToggle = async (itemId: string, completed: boolean) => {
    setTogglingId(itemId);
    try {
      await apiFetch(`/api/roadmap/items/${itemId}`, {
        method: 'PATCH',
        body: JSON.stringify({ completed }),
      });
      await loadProgress();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update activity.');
    } finally {
      setTogglingId(null);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-24 rounded-xl bg-[#0D1322] border border-slate-800 animate-pulse" />
          ))}
        </div>
        <div className="h-72 rounded-xl bg-[#0D1322] border border-slate-800 animate-pulse" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div role="alert" className="p-6 rounded-xl border border-rose-500/40 bg-rose-950/30 text-sm text-rose-200">
        {error || 'Progress data unavailable.'}
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-800/80 pb-6">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-50">Progress Tracking</h2>
          <p className="mt-1 text-sm text-slate-400">
            Completion percentages calculated directly from your persisted roadmap activities and
            practical projects.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/roadmap')}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-medium text-slate-100 whitespace-nowrap"
        >
          <span>Open Full Roadmap</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Real Database Progress KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-xl border border-slate-800/90 bg-[#0D1322]">
          <p className="text-xs text-slate-400">Roadmap Completion</p>
          <p className="mt-2 font-mono text-2xl font-bold text-cyan-400 tabular-nums">
            {data.roadmapCompletionPercent}%
          </p>
          <p className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
            {data.completedActivities} / {data.totalActivities} activities
          </p>
        </div>
        <div className="p-5 rounded-xl border border-slate-800/90 bg-[#0D1322]">
          <p className="text-xs text-slate-400">Study Hours Completed</p>
          <p className="mt-2 font-mono text-2xl font-bold text-slate-100 tabular-nums">
            {data.completedHours} hrs
          </p>
          <p className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
            of {data.totalPlannedHours} planned hrs
          </p>
        </div>
        <div className="p-5 rounded-xl border border-slate-800/90 bg-[#0D1322]">
          <p className="text-xs text-slate-400">Projects Completed</p>
          <p className="mt-2 font-mono text-2xl font-bold text-emerald-400 tabular-nums">
            {data.completedProjectsCount}
          </p>
          <p className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
            {data.inProgressProjectsCount} in progress · {data.totalCareerProjects} total
          </p>
        </div>
        <div className="p-5 rounded-xl border border-slate-800/90 bg-[#0D1322]">
          <p className="text-xs text-slate-400">Remaining Tasks</p>
          <p className="mt-2 font-mono text-2xl font-bold text-slate-100 tabular-nums">
            {data.remainingActivities}
          </p>
          <p className="mt-1 text-xs text-slate-500">Across active roadmap</p>
        </div>
      </div>

      {/* Stage-by-Stage Interactive Checklist */}
      {data.stages.length === 0 ? (
        <div className="p-8 rounded-xl border border-slate-800 bg-[#0D1322] text-center">
          <h3 className="font-display text-lg font-semibold text-slate-50">
            Generate a Roadmap to Track Stage Progress
          </h3>
          <p className="mt-2 text-sm text-slate-400">
            Once your roadmap is generated, every learning activity can be checked off or reopened here.
          </p>
          <button
            type="button"
            onClick={() => navigate('/roadmap')}
            className="mt-5 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold"
          >
            Go to Roadmap Generator
          </button>
        </div>
      ) : (
        <section className="space-y-5">
          <h3 className="font-display text-lg font-semibold text-slate-50">
            Stage Completion & Activity Checklist
          </h3>
          {data.stages.map((stage) => (
            <div
              key={stage.id}
              className="rounded-xl border border-slate-800/90 bg-[#0D1322] overflow-hidden"
            >
              <div className="p-5 border-b border-slate-800/80 bg-[#0A101E] space-y-2">
                <div className="flex items-center justify-between gap-4">
                  <h4 className="font-display text-sm font-semibold text-slate-100">
                    {stage.title}
                  </h4>
                  <span className="font-mono text-xs text-cyan-400 tabular-nums">
                    {stage.completedCount}/{stage.totalCount} ({stage.completionPercent}%)
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-blue-500 transition-all"
                    style={{ width: `${stage.completionPercent}%` }}
                  />
                </div>
              </div>

              <ul className="divide-y divide-slate-800/60">
                {stage.items.map((item) => (
                  <li
                    key={item.id}
                    className="px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-slate-800/25"
                  >
                    <button
                      type="button"
                      disabled={togglingId === item.id}
                      onClick={() => handleToggle(item.id, !item.completed)}
                      className="flex items-center gap-3 text-left min-w-0 flex-1"
                    >
                      {item.completed ? (
                        <CheckSquare className="w-4 h-4 text-emerald-400 shrink-0" />
                      ) : (
                        <Square className="w-4 h-4 text-slate-500 shrink-0" />
                      )}
                      <span
                        className={`text-sm truncate ${
                          item.completed ? 'text-slate-400 line-through' : 'text-slate-100'
                        }`}
                      >
                        {item.title}
                      </span>
                    </button>
                    <span className="font-mono text-xs text-slate-400 tabular-nums whitespace-nowrap">
                      {item.estimatedHours} hrs · {item.completed ? 'Done' : 'Open'}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      )}

      {/* Completed Projects & Activity Log */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="p-6 rounded-xl border border-slate-800/90 bg-[#0D1322] space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-semibold text-slate-50">
              Completed Projects
            </h3>
            <button
              type="button"
              onClick={() => navigate('/projects')}
              className="text-xs text-blue-400 hover:underline"
            >
              View All Projects
            </button>
          </div>
          {data.completedProjects.length === 0 ? (
            <p className="text-sm text-slate-400">
              No projects marked completed yet. Start a recommended project to build portfolio proof.
            </p>
          ) : (
            <ul className="divide-y divide-slate-800/70">
              {data.completedProjects.map((proj) => (
                <li key={proj.id} className="py-3">
                  <p className="text-sm font-medium text-slate-100">{proj.title}</p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {proj.skillsPracticed.slice(0, 4).join(' · ')}
                  </p>
                  {proj.reflectionNote && (
                    <p className="text-xs text-cyan-300 mt-1">{proj.reflectionNote}</p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="p-6 rounded-xl border border-slate-800/90 bg-[#0D1322] space-y-4">
          <h3 className="font-display text-base font-semibold text-slate-50">
            Recent Progress Activity
          </h3>
          {data.recentActivity.length === 0 ? (
            <p className="text-sm text-slate-400">
              Activity updates appear here as soon as you complete or reopen roadmap items or projects.
            </p>
          ) : (
            <ul className="divide-y divide-slate-800/70">
              {data.recentActivity.map((act) => (
                <li key={act.id} className="py-3 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm text-slate-100 truncate">{act.title}</p>
                    <p className="text-xs text-slate-400 mt-0.5 capitalize">
                      {act.entityType.replace('_', ' ')} · {act.status.replace('_', ' ')}
                    </p>
                  </div>
                  <span className="font-mono text-xs text-slate-500 whitespace-nowrap">
                    {new Date(act.updatedAt).toLocaleDateString()}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
