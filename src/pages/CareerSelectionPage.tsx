import { useEffect, useState } from 'react';
import { ArrowRight, Check, ChevronDown, ChevronUp } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useRouter } from '../context/RouterContext';
import { CAREER_IMAGE_MAP, type CareerItem } from '../types/nexora';

const LEVEL_NAMES: Record<number, string> = {
  1: 'Beginner (1)',
  2: 'Intermediate (2)',
  3: 'Advanced (3)',
};

export function CareerSelectionPage() {
  const { profile, apiFetch, refreshProfile } = useAuth();
  const { navigate } = useRouter();
  const [careers, setCareers] = useState<CareerItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [selectingId, setSelectingId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/careers')
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error('Failed to load'))))
      .then((data: { careers: CareerItem[] }) => {
        setCareers(data.careers || []);
        if (profile?.selectedCareerId) {
          setExpandedId(profile.selectedCareerId);
        } else if (data.careers?.[0]) {
          setExpandedId(data.careers[0].id);
        }
      })
      .catch(() => setError('Unable to load structured career tracks.'))
      .finally(() => setLoading(false));
  }, [profile?.selectedCareerId]);

  const handleSelectCareer = async (career: CareerItem) => {
    setSelectingId(career.id);
    setError(null);
    setMessage(null);
    try {
      await apiFetch('/api/profile', {
        method: 'PUT',
        body: JSON.stringify({
          selectedCareerId: career.id,
          onboardingCompleted: true,
        }),
      });
      await refreshProfile();
      setMessage(`Target career updated to ${career.title}. You can now run your skill assessment.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to switch career track.');
    } finally {
      setSelectingId(null);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-24 rounded-xl bg-[#0D1322] border border-slate-800 animate-pulse" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-96 rounded-xl bg-[#0D1322] border border-slate-800 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-800/80 pb-6">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-50">
            Career Tracks & Skill Requirements
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Explore structured, database-backed curricula. Requirements are versioned and never
            invented dynamically by AI.
          </p>
        </div>
        {profile?.selectedCareerId && (
          <button
            type="button"
            onClick={() => navigate('/assessment')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold whitespace-nowrap shrink-0"
          >
            <span>Proceed to Skill Assessment</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>

      {message && (
        <div
          role="status"
          className="p-4 rounded-lg border border-emerald-500/40 bg-emerald-950/30 text-sm text-emerald-200 flex flex-wrap items-center justify-between gap-4"
        >
          <span>{message}</span>
          <button
            type="button"
            onClick={() => navigate('/assessment')}
            className="text-emerald-100 underline font-medium"
          >
            Start Assessment
          </button>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="p-4 rounded-lg border border-rose-500/40 bg-rose-950/30 text-sm text-rose-200"
        >
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {careers.map((career) => {
          const isSelected = profile?.selectedCareerId === career.id;
          return (
            <article
              key={career.id}
              className={`rounded-xl border overflow-hidden flex flex-col bg-[#0D1322] transition-colors ${
                isSelected ? 'border-blue-500' : 'border-slate-800/90'
              }`}
            >
              <div className="aspect-[16/10] w-full bg-[#090E1A] overflow-hidden border-b border-slate-800/80">
                <img
                  src={CAREER_IMAGE_MAP[career.imageKey] || CAREER_IMAGE_MAP.fullstack}
                  alt={career.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <p className="text-xs text-slate-400">
                    <span className="font-mono">{career.skillCount}</span> skills ·{' '}
                    <span className="font-mono">{career.totalBaseHours}</span> base hrs · ~
                    <span className="font-mono">{career.estimatedMonths}</span> mos
                    {isSelected && (
                      <>
                        {' · '}
                        <span className="text-cyan-400 font-medium">Selected Track</span>
                      </>
                    )}
                  </p>
                  <h3 className="mt-2 font-display text-xl font-semibold text-slate-50">
                    {career.title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                    {career.description}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-800/80 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedId((prev) => (prev === career.id ? null : career.id))
                    }
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white"
                  >
                    <span>{expandedId === career.id ? 'Hide Skills' : 'Inspect Skills'}</span>
                    {expandedId === career.id ? (
                      <ChevronUp className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                  </button>

                  <button
                    type="button"
                    disabled={isSelected || selectingId === career.id}
                    onClick={() => handleSelectCareer(career)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                      isSelected
                        ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 cursor-default'
                        : 'bg-blue-600 hover:bg-blue-500 text-white'
                    }`}
                  >
                    {isSelected && <Check className="w-3.5 h-3.5" />}
                    <span>
                      {isSelected
                        ? 'Active Target'
                        : selectingId === career.id
                          ? 'Selecting...'
                          : 'Select Track'}
                    </span>
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Detailed Structured Skill Matrix for Expanded Career */}
      {expandedId && (() => {
        const activeCareer = careers.find((c) => c.id === expandedId);
        if (!activeCareer) return null;
        return (
          <section className="rounded-xl border border-slate-800/90 bg-[#0D1322] overflow-hidden">
            <div className="p-6 border-b border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-lg font-semibold text-slate-50">
                  {activeCareer.title} — Structured Skill Graph
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Target proficiency, prerequisite dependencies, and stage placement
                </p>
              </div>
              <span className="text-xs font-mono text-slate-400">
                {activeCareer.skills.length} Required Skills
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-xs text-slate-400 bg-[#0A101E]">
                    <th className="py-3 px-6 font-medium">Skill</th>
                    <th className="py-3 px-4 font-medium">Stage</th>
                    <th className="py-3 px-4 font-medium">Target Level</th>
                    <th className="py-3 px-4 font-medium">Prerequisites</th>
                    <th className="py-3 px-6 font-medium text-right">Est. Base Hours</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70 text-sm">
                  {activeCareer.skills.map((sk) => (
                    <tr key={sk.skillId} className="hover:bg-slate-800/30 transition-colors">
                      <td className="py-3.5 px-6">
                        <p className="font-medium text-slate-100">{sk.name}</p>
                        <p className="text-xs text-slate-400 mt-0.5 max-w-md">{sk.description}</p>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs text-slate-300 tabular-nums whitespace-nowrap">
                        Stage {sk.stageOrder}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-cyan-300 whitespace-nowrap">
                        {LEVEL_NAMES[sk.recommendedProficiency]}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-400">
                        {sk.prerequisites.length > 0 ? sk.prerequisites.join(', ') : 'None (Foundation)'}
                      </td>
                      <td className="py-3.5 px-6 text-right font-mono text-xs text-slate-300 tabular-nums whitespace-nowrap">
                        {sk.estimatedHours} hrs
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        );
      })()}
    </div>
  );
}
