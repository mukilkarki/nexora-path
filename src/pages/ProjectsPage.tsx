import { useEffect, useState } from 'react';
import { Check, Save } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  DEPARTMENT_OPTIONS,
  normalizeClientDepartment,
  type PracticalProjectItem,
} from '../types/nexora';

const STATUS_OPTIONS: Array<{
  value: 'not_started' | 'in_progress' | 'completed';
  label: string;
}> = [
  { value: 'not_started', label: 'Not Started' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'completed', label: 'Completed' },
];

export function ProjectsPage() {
  const { profile, apiFetch } = useAuth();
  const [projects, setProjects] = useState<PracticalProjectItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [notesDraft, setNotesDraft] = useState<Record<string, string>>({});
  const [savingId, setSavingId] = useState<string | null>(null);
  const [savedNoticeId, setSavedNoticeId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [difficultyFilter, setDifficultyFilter] = useState<string>('all');
  const [departmentFilter, setDepartmentFilter] = useState<string>('all');
  const [showAllCareers, setShowAllCareers] = useState(false);

  const studentDeptTag = normalizeClientDepartment(profile?.department);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const params = new URLSearchParams();
    if (departmentFilter !== 'all') {
      params.set('department', departmentFilter);
    }
    if (showAllCareers) {
      params.set('allCareers', 'true');
    }

    const queryString = params.toString();
    apiFetch<{ projects: PracticalProjectItem[] }>(
      `/api/projects${queryString ? `?${queryString}` : ''}`
    )
      .then((data) => {
        if (!active) return;
        setProjects(data.projects || []);
        setNotesDraft((prev) => {
          const drafts: Record<string, string> = { ...prev };
          for (const p of data.projects || []) {
            if (drafts[p.id] === undefined) {
              drafts[p.id] = p.reflectionNote || '';
            }
          }
          return drafts;
        });
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Unable to load projects.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [apiFetch, departmentFilter, showAllCareers]);

  const handleUpdateProject = async (
    projectId: string,
    status: 'not_started' | 'in_progress' | 'completed'
  ) => {
    setSavingId(projectId);
    setError(null);
    setSavedNoticeId(null);
    try {
      const reflectionNote = (notesDraft[projectId] || '').trim();
      await apiFetch(`/api/projects/${projectId}/progress`, {
        method: 'PATCH',
        body: JSON.stringify({ status, reflectionNote }),
      });

      setProjects((prev) =>
        prev.map((p) =>
          p.id === projectId
            ? {
                ...p,
                studentStatus: status,
                reflectionNote,
                completedAt: status === 'completed' ? new Date().toISOString() : null,
              }
            : p
        )
      );
      setSavedNoticeId(projectId);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save project progress.');
    } finally {
      setSavingId(null);
    }
  };

  const visibleProjects =
    difficultyFilter === 'all'
      ? projects
      : projects.filter((p) => p.difficulty === difficultyFilter);

  const deptMatchCount = visibleProjects.filter((p) => p.departmentMatch).length;

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-800/80 pb-6">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-50">
            Practical Project Recommendations
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Ranked by your active skill gaps and engineering department
            {studentDeptTag ? (
              <>
                {' '}
                (<span className="text-cyan-400 font-medium">{studentDeptTag}</span> ·{' '}
                <span className="font-mono tabular-nums text-slate-200">{deptMatchCount}</span>{' '}
                direct match{deptMatchCount === 1 ? '' : 'es'})
              </>
            ) : (
              ' — set your department in Student Profile to unlock department-first ranking.'
            )}
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-lg bg-[#0D1322] border border-slate-800 self-start">
          {['all', 'beginner', 'intermediate', 'advanced'].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDifficultyFilter(d)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium capitalize transition-colors ${
                difficultyFilter === d
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      {/* Department Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-lg bg-[#0D1322] border border-slate-800">
          <button
            type="button"
            onClick={() => setDepartmentFilter('all')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
              departmentFilter === 'all'
                ? 'bg-cyan-600 text-white'
                : 'text-slate-400 hover:text-slate-100'
            }`}
          >
            All Departments
          </button>
          {studentDeptTag && (
            <button
              type="button"
              onClick={() => setDepartmentFilter(studentDeptTag)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                departmentFilter === studentDeptTag
                  ? 'bg-cyan-600 text-white'
                  : 'text-cyan-300 hover:text-white'
              }`}
            >
              My Dept ({studentDeptTag})
            </button>
          )}
          {DEPARTMENT_OPTIONS.filter((d) => d.tag !== studentDeptTag).map((dept) => (
            <button
              key={dept.tag}
              type="button"
              onClick={() => setDepartmentFilter(dept.tag)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                departmentFilter === dept.tag
                  ? 'bg-slate-700 text-white'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              {dept.tag}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-4">
          <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={showAllCareers}
              onChange={(e) => setShowAllCareers(e.target.checked)}
              className="accent-blue-500"
            />
            <span>Show All Career Tracks</span>
          </label>
          <p className="text-xs text-slate-400 font-mono tabular-nums">
            {visibleProjects.length} project{visibleProjects.length === 1 ? '' : 's'} shown
          </p>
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

      {loading ? (
        <div className="space-y-6">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-56 rounded-xl bg-[#0D1322] border border-slate-800 animate-pulse"
            />
          ))}
        </div>
      ) : visibleProjects.length === 0 ? (
        <div className="p-8 rounded-xl border border-slate-800 bg-[#0D1322] text-center space-y-3">
          <p className="text-sm text-slate-300">
            No projects in your selected career track match this combination of department and
            difficulty filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setDifficultyFilter('all');
              setDepartmentFilter('all');
              setShowAllCareers(false);
            }}
            className="text-xs text-blue-400 hover:underline"
          >
            Reset Project Filters
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {visibleProjects.map((project) => (
            <article
              key={project.id}
              className="p-6 sm:p-7 rounded-xl border border-slate-800/90 bg-[#0D1322] space-y-5"
            >
              <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                <div className="max-w-3xl">
                  <p className="text-xs text-slate-400">
                    <span className="capitalize text-cyan-400 font-medium">
                      {project.difficulty}
                    </span>
                    {' · '}
                    <span>{project.careerTitle}</span>
                    {' · '}
                    <span className="font-mono tabular-nums">~{project.estimatedHours} hrs</span>
                    {project.departmentMatch && (
                      <>
                        {' · '}
                        <span className="text-blue-400 font-medium">Matches Your Department</span>
                      </>
                    )}
                    {project.gapMatchCount > 0 && (
                      <>
                        {' · '}
                        <span className="text-emerald-400 font-medium">
                          Bridges {project.gapMatchCount} active gap
                          {project.gapMatchCount === 1 ? '' : 's'}
                        </span>
                      </>
                    )}
                  </p>
                  <h3 className="mt-1.5 font-display text-xl font-semibold text-slate-50">
                    {project.title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                    {project.description}
                  </p>
                  <p className="mt-2 text-xs text-cyan-300">{project.recommendationReason}</p>
                </div>

                {/* Project Status Control */}
                <div className="flex items-center gap-1 p-1 rounded-lg bg-[#070B14] border border-slate-800 shrink-0 self-start">
                  {STATUS_OPTIONS.map((opt) => {
                    const active = project.studentStatus === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        disabled={savingId === project.id}
                        onClick={() => handleUpdateProject(project.id, opt.value)}
                        className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                          active
                            ? opt.value === 'completed'
                              ? 'bg-emerald-600 text-white'
                              : opt.value === 'in_progress'
                                ? 'bg-blue-600 text-white'
                                : 'bg-slate-700 text-white'
                            : 'text-slate-400 hover:text-slate-100'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-800/80 text-sm">
                <div className="space-y-3">
                  <div>
                    <p className="text-xs font-medium text-slate-400">Best-Fit Departments</p>
                    <p className="mt-1 text-xs text-blue-300">
                      {project.departments && project.departments.length > 0
                        ? project.departments.join(' · ')
                        : 'All Engineering Departments'}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-slate-400">Skills Practiced</p>
                    <p className="mt-1 text-xs text-slate-200">
                      {project.skillsPracticed.join(' · ')}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-slate-400">Prerequisites</p>
                    <p className="mt-1 text-xs text-slate-300">
                      {project.prerequisites.length > 0
                        ? project.prerequisites.join(' · ')
                        : 'No prerequisites'}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-slate-400">Expected Outcome</p>
                    <p className="mt-1 text-xs text-slate-300 leading-relaxed">
                      {project.expectedOutcome}
                    </p>
                  </div>
                </div>

                <div>
                  <p className="text-xs font-medium text-slate-400 mb-2">
                    Suggested Development Stages
                  </p>
                  <ol className="space-y-1.5 text-xs text-slate-300 list-decimal list-inside">
                    {project.developmentStages.map((st, idx) => (
                      <li key={idx} className="leading-relaxed">
                        {st}
                      </li>
                    ))}
                  </ol>
                </div>
              </div>

              {/* Reflection / Repository Link Saver */}
              <div className="pt-4 border-t border-slate-800/80 flex flex-col sm:flex-row gap-3 items-stretch sm:items-end">
                <div className="flex-1">
                  <label
                    htmlFor={`proj-note-${project.id}`}
                    className="block text-xs text-slate-400 mb-1.5"
                  >
                    Project Notes or GitHub Repository URL
                  </label>
                  <input
                    id={`proj-note-${project.id}`}
                    type="text"
                    value={notesDraft[project.id] || ''}
                    onChange={(e) =>
                      setNotesDraft((prev) => ({ ...prev, [project.id]: e.target.value }))
                    }
                    placeholder="Add repository link, demo notes, or lessons learned..."
                    className="w-full px-3.5 py-2 rounded-lg bg-[#070B14] border border-slate-800 text-slate-100 text-xs focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <button
                  type="button"
                  disabled={savingId === project.id}
                  onClick={() => handleUpdateProject(project.id, project.studentStatus)}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 text-xs font-medium whitespace-nowrap shrink-0"
                >
                  {savedNoticeId === project.id ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Saved</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-3.5 h-3.5" />
                      <span>Save Notes</span>
                    </>
                  )}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
