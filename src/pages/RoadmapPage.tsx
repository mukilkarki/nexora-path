import { useEffect, useState } from 'react';
import {
  CheckSquare,
  ExternalLink,
  Info,
  RefreshCw,
  Square,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useRouter } from '../context/RouterContext';
import type { ActiveRoadmapRecord } from '../types/nexora';

export function RoadmapPage() {
  const { profile, apiFetch } = useAuth();
  const { navigate } = useRouter();

  const [roadmap, setRoadmap] = useState<ActiveRoadmapRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [weeklyHours, setWeeklyHours] = useState(profile?.weeklyHours ?? 8);
  const [useAiNarrative, setUseAiNarrative] = useState(true);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadRoadmap = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch<{ roadmap: ActiveRoadmapRecord | null }>('/api/roadmap');
      setRoadmap(data.roadmap);
      if (data.roadmap) {
        setWeeklyHours(data.roadmap.weeklyHours);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load learning roadmap.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRoadmap();
  }, [apiFetch]);

  useEffect(() => {
    if (profile?.weeklyHours && !roadmap) {
      setWeeklyHours(profile.weeklyHours);
    }
  }, [profile?.weeklyHours, roadmap]);

  const handleGenerate = async () => {
    setGenerating(true);
    setError(null);
    try {
      const data = await apiFetch<{ roadmap: ActiveRoadmapRecord }>('/api/roadmap/generate', {
        method: 'POST',
        body: JSON.stringify({
          weeklyHours,
          useAiNarrative,
        }),
      });
      setRoadmap(data.roadmap);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to generate roadmap.');
    } finally {
      setGenerating(false);
    }
  };

  const handleToggleItem = async (itemId: string, nextCompleted: boolean) => {
    setTogglingId(itemId);
    setError(null);
    try {
      await apiFetch(`/api/roadmap/items/${itemId}`, {
        method: 'PATCH',
        body: JSON.stringify({ completed: nextCompleted }),
      });

      // Optimistically update local roadmap state cleanly
      setRoadmap((prev) => {
        if (!prev) return prev;
        let completedTotal = 0;
        let itemTotal = 0;
        const stages = prev.stages.map((st) => {
          const items = st.items.map((it) =>
            it.id === itemId
              ? {
                  ...it,
                  completed: nextCompleted,
                  completedAt: nextCompleted ? new Date().toISOString() : null,
                }
              : it
          );
          const stCompleted = items.filter((i) => i.completed).length;
          completedTotal += stCompleted;
          itemTotal += items.length;
          return {
            ...st,
            items,
            completedCount: stCompleted,
            completionPercent:
              items.length > 0 ? Math.round((stCompleted / items.length) * 100) : 0,
          };
        });
        return {
          ...prev,
          stages,
          completedItems: completedTotal,
          totalItems: itemTotal,
          completionPercent: itemTotal > 0 ? Math.round((completedTotal / itemTotal) * 100) : 0,
        };
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save activity progress.');
    } finally {
      setTogglingId(null);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-28 rounded-xl bg-[#0D1322] border border-slate-800 animate-pulse" />
        <div className="h-72 rounded-xl bg-[#0D1322] border border-slate-800 animate-pulse" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-slate-800/80 pb-6">
        <div>
          <p className="text-xs text-cyan-400 font-medium">
            Prerequisite-Ordered Learning Plan
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold text-slate-50">
            {roadmap ? roadmap.title : 'Generate Your Personalized Roadmap'}
          </h2>
          <p className="mt-1 text-sm text-slate-400 max-w-2xl">
            Every skill is topologically ordered so foundations precede advanced frameworks, with
            effort scaled to your weekly availability.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#0D1322] border border-slate-800 text-xs">
            <label htmlFor="rm-hours" className="text-slate-400 whitespace-nowrap">
              Weekly Hours
            </label>
            <input
              id="rm-hours"
              type="number"
              min={2}
              max={60}
              value={weeklyHours}
              onChange={(e) =>
                setWeeklyHours(Math.max(2, Math.min(60, Number(e.target.value) || 8)))
              }
              className="w-14 bg-[#070B14] border border-slate-700 rounded px-2 py-1 text-slate-100 font-mono tabular-nums"
            />
          </div>

          <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer select-none px-2">
            <input
              type="checkbox"
              checked={useAiNarrative}
              onChange={(e) => setUseAiNarrative(e.target.checked)}
              className="accent-blue-500 rounded"
            />
            <span>AI Stage Narratives</span>
          </label>

          <button
            type="button"
            disabled={generating}
            onClick={handleGenerate}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white text-xs font-semibold transition-colors whitespace-nowrap"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${generating ? 'animate-spin' : ''}`} />
            <span>
              {generating
                ? 'Generating Roadmap...'
                : roadmap
                  ? 'Regenerate Roadmap'
                  : 'Generate Roadmap'}
            </span>
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="p-4 rounded-lg border border-rose-500/40 bg-rose-950/30 text-sm text-rose-200"
        >
          {error}
        </div>
      )}

      {!roadmap ? (
        <div className="p-10 rounded-xl border border-slate-800 bg-[#0D1322] text-center max-w-2xl mx-auto">
          <h3 className="font-display text-xl font-semibold text-slate-50">
            No Active Roadmap Saved Yet
          </h3>
          <p className="mt-2 text-sm text-slate-400 leading-relaxed">
            Generate your roadmap to convert your skill-gap scores into a 5-stage study plan with
            topics, practical assignments, verified documentation links, and weekly durations.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              disabled={generating}
              onClick={handleGenerate}
              className="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold"
            >
              {generating ? 'Building Roadmap...' : 'Generate My Roadmap'}
            </button>
            <button
              type="button"
              onClick={() => navigate('/assessment')}
              className="px-5 py-2.5 rounded-lg border border-slate-700 text-slate-300 hover:text-white text-sm font-medium"
            >
              Review Skill Assessment
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Roadmap Overview & Honest AI/Rule-Based Mode Notice */}
          <div className="p-6 rounded-xl border border-slate-800/90 bg-[#0D1322] space-y-5">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <p className="text-sm text-slate-200 leading-relaxed max-w-3xl">{roadmap.summary}</p>
              <div className="flex items-center gap-6 shrink-0 text-right">
                <div>
                  <p className="text-xs text-slate-400">Estimated Effort</p>
                  <p className="font-mono text-base font-semibold text-slate-100 tabular-nums">
                    {roadmap.totalEstimatedHours} hrs · ~{roadmap.totalEstimatedWeeks} wks
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-400">Completion</p>
                  <p className="font-mono text-base font-semibold text-cyan-400 tabular-nums">
                    {roadmap.completionPercent}% ({roadmap.completedItems}/{roadmap.totalItems})
                  </p>
                </div>
              </div>
            </div>

            <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-blue-500 to-cyan-400 transition-all duration-300"
                style={{ width: `${roadmap.completionPercent}%` }}
              />
            </div>

            <div className="pt-3 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5 text-cyan-400" />
                <span>
                  Generation Mode:{' '}
                  <strong className="text-slate-200 font-medium">
                    {roadmap.generationMode === 'ai_enhanced'
                      ? 'Rule-Based Graph + AI Narrative Enhancement'
                      : 'Deterministic Rule-Based Engine'}
                  </strong>
                </span>
              </span>
              {roadmap.aiFallbackReason && (
                <span className="text-amber-300">{roadmap.aiFallbackReason}</span>
              )}
            </div>
          </div>

          {/* Ordered Stages */}
          <div className="space-y-8">
            {roadmap.stages.map((stage) => (
              <section
                key={stage.id}
                className="rounded-xl border border-slate-800/90 bg-[#0D1322] overflow-hidden"
              >
                <div className="p-6 border-b border-slate-800/80 bg-[#0A101E]">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h3 className="font-display text-lg font-semibold text-slate-50">
                        {stage.title}
                      </h3>
                      <p className="mt-1 text-sm text-slate-300">{stage.description}</p>
                    </div>
                    <div className="text-left sm:text-right shrink-0">
                      <p className="font-mono text-xs text-slate-300 tabular-nums">
                        ~{stage.estimatedWeeks} week{stage.estimatedWeeks === 1 ? '' : 's'}
                      </p>
                      <p className="font-mono text-xs text-cyan-400 tabular-nums mt-0.5">
                        {stage.completedCount}/{stage.totalCount} completed ({stage.completionPercent}%)
                      </p>
                    </div>
                  </div>

                  {stage.aiExplanation && (
                    <p className="mt-3 pt-3 border-t border-slate-800/80 text-xs text-slate-300 leading-relaxed">
                      <span className="text-cyan-400 font-medium">Advisor Note: </span>
                      {stage.aiExplanation}
                    </p>
                  )}
                </div>

                <div className="divide-y divide-slate-800/70">
                  {stage.items.map((item) => (
                    <div
                      key={item.id}
                      className={`p-6 transition-colors ${
                        item.completed ? 'bg-[#09111D]/60' : 'hover:bg-slate-800/20'
                      }`}
                    >
                      <div className="flex items-start gap-4">
                        <button
                          type="button"
                          disabled={togglingId === item.id}
                          onClick={() => handleToggleItem(item.id, !item.completed)}
                          aria-label={
                            item.completed
                              ? `Reopen ${item.title}`
                              : `Mark ${item.title} as complete`
                          }
                          className="mt-0.5 text-blue-400 hover:text-cyan-300 disabled:opacity-50 shrink-0"
                        >
                          {item.completed ? (
                            <CheckSquare className="w-5 h-5 text-emerald-400" />
                          ) : (
                            <Square className="w-5 h-5 text-slate-500" />
                          )}
                        </button>

                        <div className="flex-1 min-w-0 space-y-3">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                            <div>
                              <h4
                                className={`font-display text-base font-semibold ${
                                  item.completed
                                    ? 'text-slate-400 line-through'
                                    : 'text-slate-100'
                                }`}
                              >
                                {item.title}
                              </h4>
                              <p className="text-xs text-slate-400 mt-0.5">
                                Priority: <span className="capitalize text-slate-200">{item.priority}</span>
                                {' · '}
                                Level <span className="font-mono">{item.currentLevel}</span> →{' '}
                                <span className="font-mono">{item.requiredLevel}</span>
                                {' · '}
                                <span className="font-mono tabular-nums">{item.estimatedHours} hrs</span>
                                {item.completed && ' · Completed'}
                              </p>
                            </div>
                          </div>

                          <p className="text-sm text-slate-300 leading-relaxed">
                            {item.learningObjective}
                          </p>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                            <div>
                              <p className="text-xs font-medium text-slate-400 mb-1.5">
                                Suggested Topics
                              </p>
                              <ul className="space-y-1 text-xs text-slate-300 list-disc list-inside">
                                {item.topics.map((topic) => (
                                  <li key={topic}>{topic}</li>
                                ))}
                              </ul>
                            </div>

                            <div>
                              <p className="text-xs font-medium text-slate-400 mb-1.5">
                                Practical Assignment
                              </p>
                              <p className="text-xs text-slate-300 leading-relaxed">
                                {item.practicalAssignment}
                              </p>

                              {item.resources.length > 0 && (
                                <div className="mt-3">
                                  <p className="text-xs font-medium text-slate-400 mb-1">
                                    Curated Verified Resources
                                  </p>
                                  <div className="space-y-1">
                                    {item.resources.map((res) => (
                                      <a
                                        key={res.id}
                                        href={res.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1.5 text-xs text-blue-400 hover:text-blue-300 hover:underline mr-4"
                                      >
                                        <span>
                                          {res.title} ({res.provider})
                                        </span>
                                        <ExternalLink className="w-3 h-3 shrink-0" />
                                      </a>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
