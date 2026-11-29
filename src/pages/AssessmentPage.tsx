import { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, Info, Save } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useRouter } from '../context/RouterContext';
import type { AssessmentSkillItem, ProficiencyLevel } from '../types/nexora';

const PROFICIENCY_OPTIONS: Array<{ value: ProficiencyLevel; label: string; short: string }> = [
  { value: 0, label: 'Never Practiced', short: '0 · None' },
  { value: 1, label: 'Beginner', short: '1 · Beginner' },
  { value: 2, label: 'Intermediate', short: '2 · Intermediate' },
  { value: 3, label: 'Advanced', short: '3 · Advanced' },
];

export function AssessmentPage() {
  const { apiFetch } = useAuth();
  const { navigate } = useRouter();

  const [career, setCareer] = useState<{ id: string; title: string } | null>(null);
  const [skills, setSkills] = useState<AssessmentSkillItem[]>([]);
  const [ratings, setRatings] = useState<Record<string, ProficiencyLevel>>({});
  const [evidenceMap, setEvidenceMap] = useState<Record<string, string>>({});
  const [notes, setNotes] = useState('');
  const [lastCompletedAt, setLastCompletedAt] = useState<string | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedReadiness, setSavedReadiness] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    apiFetch<{
      career: { id: string; title: string } | null;
      skills: AssessmentSkillItem[];
      latestAssessment: { notes: string; completedAt: string | null; overallReadiness: number } | null;
    }>('/api/assessment')
      .then((data) => {
        if (!active) return;
        setCareer(data.career);
        setSkills(data.skills || []);
        const nextRatings: Record<string, ProficiencyLevel> = {};
        const nextEvidence: Record<string, string> = {};
        for (const s of data.skills || []) {
          nextRatings[s.skillId] = s.currentProficiency;
          nextEvidence[s.skillId] = s.evidence || '';
        }
        setRatings(nextRatings);
        setEvidenceMap(nextEvidence);
        setNotes(data.latestAssessment?.notes || '');
        setLastCompletedAt(data.latestAssessment?.completedAt || null);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Unable to load skill assessment.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [apiFetch]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!career || skills.length === 0) return;

    setSaving(true);
    setError(null);
    setSavedReadiness(null);
    try {
      const entries = skills.map((s) => ({
        skillId: s.skillId,
        proficiency: ratings[s.skillId] ?? 0,
        evidence: (evidenceMap[s.skillId] || '').trim(),
      }));

      const res = await apiFetch<{
        assessment: { overallReadiness: number; completedAt: string };
      }>('/api/assessment', {
        method: 'POST',
        body: JSON.stringify({
          careerId: career.id,
          notes: notes.trim(),
          entries,
        }),
      });
      setSavedReadiness(res.assessment.overallReadiness);
      setLastCompletedAt(res.assessment.completedAt);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save assessment.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-24 rounded-xl bg-[#0D1322] border border-slate-800 animate-pulse" />
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-32 rounded-xl bg-[#0D1322] border border-slate-800 animate-pulse" />
        ))}
      </div>
    );
  }

  if (!career) {
    return (
      <div className="p-8 rounded-xl border border-slate-800 bg-[#0D1322] text-center max-w-xl mx-auto">
        <h2 className="font-display text-xl font-semibold text-slate-50">
          Select a Career Track First
        </h2>
        <p className="mt-2 text-sm text-slate-400">
          Choose your target engineering track so we can load the structured skills required for your
          self-assessment.
        </p>
        <button
          type="button"
          onClick={() => navigate('/careers')}
          className="mt-6 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold"
        >
          Choose Career Track
        </button>
      </div>
    );
  }

  const practicedCount = skills.filter((s) => (ratings[s.skillId] ?? 0) > 0).length;

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-800/80 pb-6">
        <div>
          <p className="text-xs text-cyan-400 font-medium">
            Target Career · {career.title}
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold text-slate-50">
            Technical Skill Self-Assessment
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Rate your practical comfort level across all{' '}
            <span className="font-mono">{skills.length}</span> required skills. Update anytime as
            you complete coursework or projects.
          </p>
        </div>

        <div className="text-left md:text-right">
          <p className="text-xs text-slate-400">Skills Marked Practiced</p>
          <p className="font-mono text-lg font-semibold text-slate-100 tabular-nums">
            {practicedCount} / {skills.length}
          </p>
          {lastCompletedAt && (
            <p className="text-xs text-slate-500 mt-0.5">
              Last saved {new Date(lastCompletedAt).toLocaleDateString()}
            </p>
          )}
        </div>
      </div>

      {/* Mandatory Self-Assessment Transparency Disclaimer */}
      <div className="p-4 rounded-xl border border-slate-700/80 bg-[#0A101E] flex items-start gap-3">
        <Info className="w-4 h-4 text-cyan-400 mt-0.5 shrink-0" aria-hidden="true" />
        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
          <strong className="text-slate-100 font-medium">Self-Assessment Notice:</strong> Ratings
          here represent your personal self-assessment (Beginner = 1, Intermediate = 2, Advanced = 3)
          used to prioritize learning topics—they are not verified technical certifications. Being
          honest produces a sharper, more realistic roadmap.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="p-4 rounded-lg border border-rose-500/40 bg-rose-950/30 text-sm text-rose-200"
        >
          {error}
        </div>
      )}

      {savedReadiness !== null && (
        <div
          role="status"
          className="p-5 rounded-xl border border-emerald-500/40 bg-emerald-950/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 mt-0.5 shrink-0" />
            <div>
              <p className="text-sm font-semibold text-emerald-100">
                Assessment saved to database · Deterministic Readiness:{' '}
                <span className="font-mono">{savedReadiness}%</span>
              </p>
              <p className="text-xs text-emerald-200/80 mt-0.5">
                Your skill-gap scores have been recalculated and are ready to inspect.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate('/skill-gap')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold whitespace-nowrap shrink-0"
          >
            <span>View Skill-Gap Analysis</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Skills Rating List */}
      <div className="space-y-4">
        {skills.map((skill, idx) => {
          const currentVal = ratings[skill.skillId] ?? 0;
          return (
            <section
              key={skill.skillId}
              className="p-5 sm:p-6 rounded-xl border border-slate-800/90 bg-[#0D1322] space-y-4"
            >
              <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                <div className="max-w-2xl">
                  <p className="text-xs text-slate-400">
                    <span className="font-mono">{String(idx + 1).padStart(2, '0')}</span> ·{' '}
                    {skill.category} · Stage <span className="font-mono">{skill.stageOrder}</span> ·
                    Target Level <span className="font-mono">{skill.recommendedProficiency}/3</span>
                  </p>
                  <h3 className="mt-1 font-display text-base font-semibold text-slate-50">
                    {skill.skillName}
                  </h3>
                  <p className="mt-1 text-sm text-slate-300 leading-relaxed">{skill.description}</p>
                  {skill.prerequisiteNames.length > 0 && (
                    <p className="mt-2 text-xs text-slate-400">
                      Prerequisites: {skill.prerequisiteNames.join(', ')}
                    </p>
                  )}
                </div>

                {/* Segmented Proficiency Selector */}
                <div
                  role="radiogroup"
                  aria-label={`${skill.skillName} proficiency level`}
                  className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 rounded-lg bg-[#070B14] border border-slate-800 shrink-0"
                >
                  {PROFICIENCY_OPTIONS.map((opt) => {
                    const active = currentVal === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() =>
                          setRatings((prev) => ({ ...prev, [skill.skillId]: opt.value }))
                        }
                        className={`px-3 py-2 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                          active
                            ? 'bg-blue-600 text-white'
                            : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/70'
                        }`}
                      >
                        {opt.short}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label
                  htmlFor={`ev-${skill.skillId}`}
                  className="block text-xs text-slate-400 mb-1.5"
                >
                  Optional Project / Coursework Evidence
                </label>
                <input
                  id={`ev-${skill.skillId}`}
                  type="text"
                  value={evidenceMap[skill.skillId] || ''}
                  onChange={(e) =>
                    setEvidenceMap((prev) => ({ ...prev, [skill.skillId]: e.target.value }))
                  }
                  placeholder="e.g. Built a CLI tool in lab assignment, completed intro workshop..."
                  className="w-full px-3.5 py-2 rounded-lg bg-[#070B14] border border-slate-800 text-slate-200 text-xs focus:border-blue-500 focus:outline-none"
                />
              </div>
            </section>
          );
        })}
      </div>

      {/* Assessment Notes & Submit */}
      <div className="p-6 rounded-xl border border-slate-800/90 bg-[#0D1322] space-y-4">
        <div>
          <label htmlFor="assess-notes" className="block text-sm font-medium text-slate-200">
            Self-Reflection Notes (optional)
          </label>
          <textarea
            id="assess-notes"
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Note any upcoming exams, lab hardware you already own, or focus areas..."
            className="mt-2 w-full px-3.5 py-2.5 rounded-lg bg-[#070B14] border border-slate-700 text-slate-100 text-sm focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <button
            type="button"
            onClick={() => navigate('/careers')}
            className="text-xs text-slate-400 hover:text-slate-200"
          >
            Switch Career Track
          </button>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white text-sm font-semibold transition-colors"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Calculating Skill Gaps...' : 'Save Assessment & Calculate Gaps'}</span>
          </button>
        </div>
      </div>
    </form>
  );
}
