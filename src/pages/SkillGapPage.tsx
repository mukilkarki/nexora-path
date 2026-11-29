import { useEffect, useState } from 'react';
import { AlertCircle, ArrowRight, Calculator, Sparkles } from 'lucide-react';
import { SkillRadarChart } from '../components/SkillRadarChart';
import { useAuth } from '../context/AuthContext';
import { useRouter } from '../context/RouterContext';
import type { AiGapExplanationResponse, SkillGapSummary } from '../types/nexora';

function priorityTextStyle(label: string): { text: string; display: string } {
  switch (label) {
    case 'critical':
      return { text: 'text-rose-400', display: 'Critical Priority' };
    case 'high':
      return { text: 'text-amber-400', display: 'High Priority' };
    case 'medium':
      return { text: 'text-cyan-400', display: 'Medium Priority' };
    default:
      return { text: 'text-emerald-400', display: 'On Target' };
  }
}

export function SkillGapPage() {
  const { apiFetch } = useAuth();
  const { navigate } = useRouter();

  const [career, setCareer] = useState<{ id: string; title: string } | null>(null);
  const [gapSummary, setGapSummary] = useState<SkillGapSummary | null>(null);
  const [hasAssessment, setHasAssessment] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState<AiGapExplanationResponse | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);
  const [expandedSkillId, setExpandedSkillId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    apiFetch<{
      career: { id: string; title: string } | null;
      latestAssessment: { id: string } | null;
      gapSummary: SkillGapSummary | null;
    }>('/api/skill-gap')
      .then((data) => {
        if (!active) return;
        setCareer(data.career);
        setGapSummary(data.gapSummary);
        setHasAssessment(Boolean(data.latestAssessment));
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Unable to compute skill gaps.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [apiFetch]);

  const handleExplainGaps = async () => {
    setAiLoading(true);
    setAiError(null);
    try {
      const res = await apiFetch<AiGapExplanationResponse>('/api/ai/explain-gaps', {
        method: 'POST',
      });
      setAiResult(res);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Unable to generate explanation.');
    } finally {
      setAiLoading(false);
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
        <div className="h-96 rounded-xl bg-[#0D1322] border border-slate-800 animate-pulse" />
      </div>
    );
  }

  if (error) {
    return (
      <div role="alert" className="p-6 rounded-xl border border-rose-500/40 bg-rose-950/30 text-sm text-rose-200">
        {error}
      </div>
    );
  }

  if (!career || !gapSummary) {
    return (
      <div className="p-8 rounded-xl border border-slate-800 bg-[#0D1322] text-center max-w-xl mx-auto">
        <h2 className="font-display text-xl font-semibold text-slate-50">
          No Target Career Configured
        </h2>
        <p className="mt-2 text-sm text-slate-400">
          Select a target career and complete your skill self-assessment to compute deterministic skill gaps.
        </p>
        <button
          type="button"
          onClick={() => navigate('/careers')}
          className="mt-6 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold"
        >
          Select Career Track
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-800/80 pb-6">
        <div>
          <p className="text-xs text-cyan-400 font-medium">
            Deterministic Comparison · {career.title}
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold text-slate-50">
            Skill-Gap Analysis
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Exact level-by-level comparison between your self-assessment and career requirements.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => navigate('/assessment')}
            className="px-4 py-2 rounded-lg border border-slate-700 hover:border-slate-500 text-slate-200 text-xs font-medium whitespace-nowrap"
          >
            Edit Assessment
          </button>
          <button
            type="button"
            onClick={() => navigate('/roadmap')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold whitespace-nowrap"
          >
            <span>Generate Roadmap</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {!hasAssessment && (
        <div className="p-4 rounded-xl border border-amber-500/40 bg-amber-950/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-4 h-4 text-amber-400 mt-0.5 shrink-0" />
            <p className="text-sm text-amber-100">
              You have not saved a skill assessment for {career.title} yet. All skills currently default to Not Practiced (0).
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/assessment')}
            className="px-3.5 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold whitespace-nowrap shrink-0"
          >
            Complete Assessment
          </button>
        </div>
      )}

      {/* Deterministic KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-xl border border-slate-800/90 bg-[#0D1322]">
          <p className="text-xs text-slate-400">Career Readiness</p>
          <p className="mt-2 font-mono text-2xl font-bold text-cyan-400 tabular-nums">
            {gapSummary.overallReadiness}%
          </p>
          <p className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
            {gapSummary.achievedPoints} / {gapSummary.maxPossiblePoints} proficiency pts
          </p>
        </div>
        <div className="p-5 rounded-xl border border-slate-800/90 bg-[#0D1322]">
          <p className="text-xs text-slate-400">Skills Meeting Target</p>
          <p className="mt-2 font-mono text-2xl font-bold text-emerald-400 tabular-nums">
            {gapSummary.skillsMeetingTarget} / {gapSummary.totalSkills}
          </p>
          <p className="mt-1 text-xs text-slate-500">Gap = 0 levels</p>
        </div>
        <div className="p-5 rounded-xl border border-slate-800/90 bg-[#0D1322]">
          <p className="text-xs text-slate-400">Critical Priority Gaps</p>
          <p className="mt-2 font-mono text-2xl font-bold text-rose-400 tabular-nums">
            {gapSummary.criticalGapCount}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            +{gapSummary.highGapCount} high priority
          </p>
        </div>
        <div className="p-5 rounded-xl border border-slate-800/90 bg-[#0D1322]">
          <p className="text-xs text-slate-400">Total Gap Levels</p>
          <p className="mt-2 font-mono text-2xl font-bold text-slate-100 tabular-nums">
            {gapSummary.totalGapPoints}
          </p>
          <p className="mt-1 text-xs text-slate-500">Sum of required - current</p>
        </div>
      </div>

      {/* Transparent Formula Methodology */}
      <div className="p-5 rounded-xl border border-slate-800/80 bg-[#0A101E] flex items-start gap-3">
        <Calculator className="w-4 h-4 text-blue-400 mt-0.5 shrink-0" aria-hidden="true" />
        <div className="text-xs sm:text-sm text-slate-300 leading-relaxed">
          <span className="font-semibold text-slate-100">How this score was calculated: </span>
          {gapSummary.methodologyNote} Click any skill row below to inspect its exact formula breakdown.
        </div>
      </div>

      {/* D3 Proficiency vs. Industry Standard Radar Chart */}
      <SkillRadarChart gaps={gapSummary.gaps} careerTitle={career.title} />

      {/* Tabular Skill-Gap Matrix */}
      <section className="rounded-xl border border-slate-800/90 bg-[#0D1322] overflow-hidden">
        <div className="p-5 border-b border-slate-800/80 flex items-center justify-between">
          <h3 className="font-display text-base font-semibold text-slate-50">
            Required Skills & Calculated Gaps
          </h3>
          <span className="text-xs text-slate-400">Sorted by calculated priority score</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 bg-[#0A101E] text-xs text-slate-400">
                <th className="py-3 px-5 font-medium">Skill</th>
                <th className="py-3 px-4 font-medium">Current</th>
                <th className="py-3 px-4 font-medium">Required</th>
                <th className="py-3 px-4 font-medium text-right">Gap</th>
                <th className="py-3 px-4 font-medium">Priority</th>
                <th className="py-3 px-5 font-medium">Recommended Next Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70 text-sm">
              {gapSummary.gaps.map((g) => {
                const style = priorityTextStyle(g.priorityLabel);
                const isExpanded = expandedSkillId === g.skillId;
                return (
                  <tr
                    key={g.skillId}
                    onClick={() =>
                      setExpandedSkillId((prev) => (prev === g.skillId ? null : g.skillId))
                    }
                    className="hover:bg-slate-800/35 cursor-pointer transition-colors align-top"
                  >
                    <td className="py-4 px-5">
                      <p className="font-medium text-slate-100">{g.skillName}</p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {g.category} · Stage {g.stageOrder}
                      </p>
                      {!g.prerequisitesMet && g.gap > 0 && (
                        <p className="text-xs text-amber-400 mt-1">
                          Needs prereqs: {g.missingPrerequisites.join(', ')}
                        </p>
                      )}
                      {isExpanded && (
                        <p className="mt-2 text-xs font-mono text-slate-400 bg-[#070B14] p-2.5 rounded border border-slate-800">
                          {g.calculationBreakdown}
                        </p>
                      )}
                    </td>
                    <td className="py-4 px-4 text-xs text-slate-300 whitespace-nowrap font-mono tabular-nums">
                      {g.currentLevelLabel}
                    </td>
                    <td className="py-4 px-4 text-xs text-slate-200 whitespace-nowrap font-mono tabular-nums">
                      {g.requiredLevelLabel}
                    </td>
                    <td className="py-4 px-4 text-right font-mono text-sm font-semibold tabular-nums whitespace-nowrap">
                      <span className={g.gap > 0 ? 'text-rose-300' : 'text-emerald-400'}>
                        {g.gap > 0 ? `-${g.gap}` : '0'}
                      </span>
                    </td>
                    <td className="py-4 px-4 whitespace-nowrap">
                      <p className={`text-xs font-semibold ${style.text}`}>{style.display}</p>
                      <p className="text-xs font-mono text-slate-500 tabular-nums">
                        Score {g.priorityScore}/100
                      </p>
                    </td>
                    <td className="py-4 px-5 text-xs text-slate-300 leading-relaxed max-w-sm">
                      {g.recommendedAction}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* AI Plain-Language Explanation Panel */}
      <section className="p-6 rounded-xl border border-slate-800/90 bg-[#0D1322] space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-display text-lg font-semibold text-slate-50">
              Plain-Language Gap Advisor
            </h3>
            <p className="text-sm text-slate-400 mt-1">
              Get a clear explanation of why your top gaps matter for {career.title}. Scores remain
              strictly locked to the deterministic engine above.
            </p>
          </div>
          <button
            type="button"
            disabled={aiLoading}
            onClick={handleExplainGaps}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            <Sparkles className="w-4 h-4 text-cyan-400" />
            <span>{aiLoading ? 'Generating Explanation...' : 'Explain My Top Gaps'}</span>
          </button>
        </div>

        {aiError && (
          <div role="alert" className="p-3.5 rounded-lg border border-rose-500/40 bg-rose-950/30 text-sm text-rose-200">
            {aiError}
          </div>
        )}

        {aiResult && (
          <div className="pt-4 border-t border-slate-800/80 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-medium text-cyan-400">
                Source:{' '}
                {aiResult.mode === 'ai_enhanced'
                  ? 'AI Advisor (Zod-validated structured output)'
                  : 'Deterministic Rule-Based Fallback'}
              </span>
              {aiResult.fallbackReason && (
                <span className="text-amber-300">{aiResult.fallbackReason}</span>
              )}
            </div>

            <p className="text-sm text-slate-200 leading-relaxed">
              {aiResult.explanation.executiveSummary}
            </p>

            {aiResult.explanation.whyTopGapsMatter.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {aiResult.explanation.whyTopGapsMatter.map((item) => (
                  <div
                    key={item.skillName}
                    className="p-4 rounded-lg bg-[#080D19] border border-slate-800 space-y-2"
                  >
                    <h4 className="font-display text-sm font-semibold text-slate-100">
                      {item.skillName}
                    </h4>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {item.plainLanguageExplanation}
                    </p>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      <span className="text-slate-200 font-medium">Why it matters:</span>{' '}
                      {item.careerImpact}
                    </p>
                    <p className="text-xs text-cyan-300 leading-relaxed">
                      <span className="font-medium">First week action:</span> {item.firstWeekTip}
                    </p>
                  </div>
                ))}
              </div>
            )}

            <p className="text-xs text-slate-400">{aiResult.explanation.encouragementNote}</p>
          </div>
        )}
      </section>
    </div>
  );
}
