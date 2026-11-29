import React, { useEffect, useState } from 'react';
import { Check, Circle, Plus, Save, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  DEPARTMENT_OPTIONS,
  SUGGESTED_EXISTING_SKILLS,
  SUGGESTED_INTERESTS,
  type CareerItem,
} from '../types/nexora';

const ACADEMIC_YEARS = ['1st Year', '2nd Year', '3rd Year', '4th Year', 'Graduate'];
const LEARNING_STYLES = [
  'Hands-on Projects',
  'Official Documentation',
  'Video & Visual Walkthroughs',
  'Structured Courses',
  'Mixed Practical + Reading',
];

const KNOWN_DEPT_LABELS = new Set<string>(DEPARTMENT_OPTIONS.map((d) => d.label));

export function ProfilePage() {
  const { profile, apiFetch, refreshProfile } = useAuth();
  const [careers, setCareers] = useState<CareerItem[]>([]);

  const [fullName, setFullName] = useState('');
  const [college, setCollege] = useState('');
  const [departmentChoice, setDepartmentChoice] = useState<string>(DEPARTMENT_OPTIONS[0].label);
  const [customDepartment, setCustomDepartment] = useState('');
  const [academicYear, setAcademicYear] = useState('1st Year');
  const [selectedCareerId, setSelectedCareerId] = useState<string>('');
  const [careerGoal, setCareerGoal] = useState('');
  const [learningStyle, setLearningStyle] = useState('Hands-on Projects');
  const [weeklyHours, setWeeklyHours] = useState(8);
  const [interests, setInterests] = useState<string[]>([]);
  const [customInterest, setCustomInterest] = useState('');
  const [existingSkills, setExistingSkills] = useState<string[]>([]);
  const [customSkill, setCustomSkill] = useState('');

  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  useEffect(() => {
    fetch('/api/careers')
      .then((res) => res.json())
      .then((data: { careers: CareerItem[] }) => setCareers(data.careers || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (profile) {
      setFullName(profile.fullName || '');
      setCollege(profile.college || '');
      if (profile.department) {
        if (KNOWN_DEPT_LABELS.has(profile.department)) {
          setDepartmentChoice(profile.department);
          setCustomDepartment('');
        } else {
          setDepartmentChoice('Other');
          setCustomDepartment(profile.department);
        }
      }
      setAcademicYear(profile.academicYear || '1st Year');
      setSelectedCareerId(profile.selectedCareerId || '');
      setCareerGoal(profile.careerGoal || '');
      setLearningStyle(profile.learningStyle || 'Hands-on Projects');
      setWeeklyHours(profile.weeklyHours || 8);
      setInterests(profile.interests || []);
      setExistingSkills(profile.existingSkills || []);
    }
  }, [profile]);

  const resolvedDepartment =
    departmentChoice === 'Other' ? customDepartment.trim() : departmentChoice;

  const toggleItem = (
    list: string[],
    setList: React.Dispatch<React.SetStateAction<string[]>>,
    item: string,
    max: number
  ) => {
    if (list.includes(item)) {
      setList(list.filter((x) => x !== item));
    } else if (list.length < max) {
      setList([...list, item]);
    }
  };

  const addCustomInterest = () => {
    const val = customInterest.trim();
    if (!val || interests.includes(val) || interests.length >= 15) return;
    setInterests([...interests, val]);
    setCustomInterest('');
  };

  const addCustomSkill = () => {
    const val = customSkill.trim();
    if (!val || existingSkills.includes(val) || existingSkills.length >= 30) return;
    setExistingSkills([...existingSkills, val]);
    setCustomSkill('');
  };

  const readinessChecks = [
    { label: 'Full Name', done: fullName.trim().length >= 2 },
    { label: 'College', done: college.trim().length >= 2 },
    { label: 'Department', done: resolvedDepartment.length >= 2 },
    { label: 'Target Career', done: Boolean(selectedCareerId) },
    { label: 'Career Goal', done: careerGoal.trim().length >= 3 },
    { label: 'Interests', done: interests.length > 0 },
  ];
  const liveCompletion = Math.round(
    (readinessChecks.filter((c) => c.done).length / readinessChecks.length) * 100
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (fullName.trim().length < 2) {
      setFeedback({ type: 'error', text: 'Full name must be at least 2 characters.' });
      return;
    }

    setSaving(true);
    setFeedback(null);
    try {
      await apiFetch('/api/profile', {
        method: 'PUT',
        body: JSON.stringify({
          fullName: fullName.trim(),
          college: college.trim(),
          department: resolvedDepartment,
          academicYear,
          selectedCareerId: selectedCareerId || null,
          careerGoal: careerGoal.trim(),
          learningStyle,
          weeklyHours,
          interests,
          existingSkills,
          onboardingCompleted: true,
        }),
      });
      await refreshProfile();
      setFeedback({
        type: 'success',
        text: 'Student profile saved. Your project ranking and AI mentor context are now updated.',
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to save profile.',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-800/80 pb-6">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-50">Student Profile</h2>
          <p className="mt-1 text-sm text-slate-400">
            Your department, target career, and weekly study hours directly drive project matching,
            roadmap pacing, and AI Career Mentor guidance.
          </p>
        </div>
        <div className="text-left sm:text-right">
          <p className="text-xs text-slate-400">Profile Readiness</p>
          <p className="font-mono text-xl font-semibold text-cyan-400 tabular-nums">
            {liveCompletion}%
          </p>
        </div>
      </div>

      {/* Live Profile Readiness Checklist */}
      <div className="p-4 rounded-xl border border-slate-800/90 bg-[#0D1322] flex flex-wrap items-center gap-x-6 gap-y-2 text-xs">
        {readinessChecks.map((item) => (
          <div key={item.label} className="inline-flex items-center gap-1.5">
            {item.done ? (
              <Check className="w-3.5 h-3.5 text-emerald-400" />
            ) : (
              <Circle className="w-3.5 h-3.5 text-slate-600" />
            )}
            <span className={item.done ? 'text-slate-200' : 'text-slate-500'}>{item.label}</span>
          </div>
        ))}
      </div>

      {feedback && (
        <div
          role="status"
          className={`p-4 rounded-lg border text-sm ${
            feedback.type === 'success'
              ? 'border-emerald-500/40 bg-emerald-950/30 text-emerald-200'
              : 'border-rose-500/40 bg-rose-950/30 text-rose-200'
          }`}
        >
          {feedback.text}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="p-6 sm:p-8 rounded-xl border border-slate-800/90 bg-[#0D1322] space-y-6"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <label htmlFor="prof-name" className="block text-sm font-medium text-slate-200">
              Full Name
            </label>
            <input
              id="prof-name"
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="mt-2 w-full px-3.5 py-2.5 rounded-lg bg-[#070B14] border border-slate-700 text-slate-100 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="prof-email" className="block text-sm font-medium text-slate-200">
              Account Email
            </label>
            <input
              id="prof-email"
              type="email"
              disabled
              value={profile?.email || ''}
              className="mt-2 w-full px-3.5 py-2.5 rounded-lg bg-[#070B14]/60 border border-slate-800 text-slate-400 text-sm cursor-not-allowed"
            />
          </div>

          <div>
            <label htmlFor="prof-college" className="block text-sm font-medium text-slate-200">
              College / University
            </label>
            <input
              id="prof-college"
              type="text"
              value={college}
              onChange={(e) => setCollege(e.target.value)}
              placeholder="e.g. State Engineering University"
              className="mt-2 w-full px-3.5 py-2.5 rounded-lg bg-[#070B14] border border-slate-700 text-slate-100 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="prof-dept" className="block text-sm font-medium text-slate-200">
              Engineering Department
            </label>
            <select
              id="prof-dept"
              value={departmentChoice}
              onChange={(e) => setDepartmentChoice(e.target.value)}
              className="mt-2 w-full px-3.5 py-2.5 rounded-lg bg-[#070B14] border border-slate-700 text-slate-100 text-sm focus:border-blue-500 focus:outline-none"
            >
              {DEPARTMENT_OPTIONS.map((d) => (
                <option key={d.tag} value={d.label}>
                  {d.label}
                </option>
              ))}
              <option value="Other">Other / Custom Department</option>
            </select>
            {departmentChoice === 'Other' && (
              <input
                type="text"
                value={customDepartment}
                onChange={(e) => setCustomDepartment(e.target.value)}
                placeholder="Enter custom department name..."
                aria-label="Custom department name"
                className="mt-2 w-full px-3.5 py-2 rounded-lg bg-[#070B14] border border-slate-700 text-slate-100 text-xs focus:border-blue-500 focus:outline-none"
              />
            )}
          </div>

          <div>
            <label htmlFor="prof-year" className="block text-sm font-medium text-slate-200">
              Current Academic Year
            </label>
            <select
              id="prof-year"
              value={academicYear}
              onChange={(e) => setAcademicYear(e.target.value)}
              className="mt-2 w-full px-3.5 py-2.5 rounded-lg bg-[#070B14] border border-slate-700 text-slate-100 text-sm focus:border-blue-500 focus:outline-none"
            >
              {ACADEMIC_YEARS.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="prof-career" className="block text-sm font-medium text-slate-200">
              Target Career Track
            </label>
            <select
              id="prof-career"
              value={selectedCareerId}
              onChange={(e) => setSelectedCareerId(e.target.value)}
              className="mt-2 w-full px-3.5 py-2.5 rounded-lg bg-[#070B14] border border-slate-700 text-slate-100 text-sm focus:border-blue-500 focus:outline-none"
            >
              <option value="">Select a career path...</option>
              {careers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="prof-style" className="block text-sm font-medium text-slate-200">
              Preferred Learning Style
            </label>
            <select
              id="prof-style"
              value={learningStyle}
              onChange={(e) => setLearningStyle(e.target.value)}
              className="mt-2 w-full px-3.5 py-2.5 rounded-lg bg-[#070B14] border border-slate-700 text-slate-100 text-sm focus:border-blue-500 focus:outline-none"
            >
              {LEARNING_STYLES.map((style) => (
                <option key={style} value={style}>
                  {style}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="prof-hours" className="block text-sm font-medium text-slate-200">
              Available Weekly Learning Time (hours)
            </label>
            <input
              id="prof-hours"
              type="number"
              min={2}
              max={60}
              value={weeklyHours}
              onChange={(e) =>
                setWeeklyHours(Math.max(2, Math.min(60, Number(e.target.value) || 8)))
              }
              className="mt-2 w-full px-3.5 py-2.5 rounded-lg bg-[#070B14] border border-slate-700 text-slate-100 text-sm font-mono tabular-nums focus:border-blue-500 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label htmlFor="prof-goal" className="block text-sm font-medium text-slate-200">
            Career Goal
          </label>
          <textarea
            id="prof-goal"
            rows={2}
            value={careerGoal}
            onChange={(e) => setCareerGoal(e.target.value)}
            placeholder="Describe what you want to build or achieve during college..."
            className="mt-2 w-full px-3.5 py-2.5 rounded-lg bg-[#070B14] border border-slate-700 text-slate-100 text-sm focus:border-blue-500 focus:outline-none"
          />
        </div>

        {/* Interactive Interests Selector */}
        <div className="space-y-2.5 pt-2 border-t border-slate-800/80">
          <div className="flex items-center justify-between">
            <label className="block text-sm font-medium text-slate-200">Technical Interests</label>
            <span className="text-xs text-slate-400 font-mono tabular-nums">
              {interests.length} selected
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {SUGGESTED_INTERESTS.map((item) => {
              const selected = interests.includes(item);
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => toggleItem(interests, setInterests, item, 15)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                    selected
                      ? 'bg-cyan-500/20 border-cyan-500 text-cyan-200'
                      : 'bg-[#070B14] border-slate-800 text-slate-300 hover:border-slate-600'
                  }`}
                >
                  {item}
                </button>
              );
            })}
            {interests
              .filter((x) => !(SUGGESTED_INTERESTS as readonly string[]).includes(x))
              .map((custom) => (
                <button
                  key={custom}
                  type="button"
                  onClick={() => toggleItem(interests, setInterests, custom, 15)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium border bg-cyan-500/20 border-cyan-500 text-cyan-200"
                >
                  <span>{custom}</span>
                  <X className="w-3 h-3" />
                </button>
              ))}
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={customInterest}
              onChange={(e) => setCustomInterest(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addCustomInterest();
                }
              }}
              placeholder="Add custom interest..."
              aria-label="Add custom interest"
              className="flex-1 px-3.5 py-2 rounded-lg bg-[#070B14] border border-slate-700 text-slate-100 text-xs focus:border-blue-500 focus:outline-none"
            />
            <button
              type="button"
              onClick={addCustomInterest}
              className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg border border-slate-700 hover:border-slate-500 text-xs font-medium text-slate-200"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
          </div>
        </div>

        {/* Interactive Existing Skills Selector */}
        <div className="space-y-2.5 pt-2 border-t border-slate-800/80">
          <div className="flex items-center justify-between">
            <label className="block text-sm font-medium text-slate-200">
              Existing Technical Skills
            </label>
            <span className="text-xs text-slate-400 font-mono tabular-nums">
              {existingSkills.length} selected
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {SUGGESTED_EXISTING_SKILLS.map((sk) => {
              const selected = existingSkills.includes(sk);
              return (
                <button
                  key={sk}
                  type="button"
                  onClick={() => toggleItem(existingSkills, setExistingSkills, sk, 30)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                    selected
                      ? 'bg-blue-600/20 border-blue-500 text-blue-200'
                      : 'bg-[#070B14] border-slate-800 text-slate-300 hover:border-slate-600'
                  }`}
                >
                  {sk}
                </button>
              );
            })}
            {existingSkills
              .filter((x) => !(SUGGESTED_EXISTING_SKILLS as readonly string[]).includes(x))
              .map((custom) => (
                <button
                  key={custom}
                  type="button"
                  onClick={() => toggleItem(existingSkills, setExistingSkills, custom, 30)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium border bg-blue-600/20 border-blue-500 text-blue-200"
                >
                  <span>{custom}</span>
                  <X className="w-3 h-3" />
                </button>
              ))}
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={customSkill}
              onChange={(e) => setCustomSkill(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addCustomSkill();
                }
              }}
              placeholder="Add custom existing skill..."
              aria-label="Add custom skill"
              className="flex-1 px-3.5 py-2 rounded-lg bg-[#070B14] border border-slate-700 text-slate-100 text-xs focus:border-blue-500 focus:outline-none"
            />
            <button
              type="button"
              onClick={addCustomSkill}
              className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg border border-slate-700 hover:border-slate-500 text-xs font-medium text-slate-200"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-800/80 flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white text-sm font-semibold transition-colors"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save Profile'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
