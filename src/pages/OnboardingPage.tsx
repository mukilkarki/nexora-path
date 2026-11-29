import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Plus, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useRouter } from '../context/RouterContext';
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

export function OnboardingPage() {
  const { profile, apiFetch, refreshProfile } = useAuth();
  const { navigate } = useRouter();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [careers, setCareers] = useState<CareerItem[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [fullName, setFullName] = useState(profile?.fullName || '');
  const [college, setCollege] = useState(profile?.college || '');
  const [departmentChoice, setDepartmentChoice] = useState(
    profile?.department && KNOWN_DEPT_LABELS.has(profile.department)
      ? profile.department
      : profile?.department
        ? 'Other'
        : DEPARTMENT_OPTIONS[0].label
  );
  const [customDepartment, setCustomDepartment] = useState(
    profile?.department && !KNOWN_DEPT_LABELS.has(profile.department) ? profile.department : ''
  );
  const [academicYear, setAcademicYear] = useState(profile?.academicYear || '1st Year');
  const [selectedCareerId, setSelectedCareerId] = useState(profile?.selectedCareerId || '');
  const [careerGoal, setCareerGoal] = useState(profile?.careerGoal || '');
  const [learningStyle, setLearningStyle] = useState(
    profile?.learningStyle || 'Hands-on Projects'
  );
  const [weeklyHours, setWeeklyHours] = useState(profile?.weeklyHours || 8);

  const [interests, setInterests] = useState<string[]>(profile?.interests || []);
  const [customInterest, setCustomInterest] = useState('');
  const [existingSkills, setExistingSkills] = useState<string[]>(profile?.existingSkills || []);
  const [customSkill, setCustomSkill] = useState('');

  useEffect(() => {
    fetch('/api/careers')
      .then((res) => res.json())
      .then((data: { careers: CareerItem[] }) => {
        setCareers(data.careers || []);
        if (!selectedCareerId && data.careers?.[0]) {
          setSelectedCareerId(data.careers[0].id);
        }
      })
      .catch(() => setError('Unable to load career options.'));
  }, []);

  useEffect(() => {
    if (profile) {
      setFullName((prev) => prev || profile.fullName);
      setCollege((prev) => prev || profile.college);
      if (profile.department) {
        if (KNOWN_DEPT_LABELS.has(profile.department)) {
          setDepartmentChoice(profile.department);
        } else {
          setDepartmentChoice('Other');
          setCustomDepartment((prev) => prev || profile.department);
        }
      }
      if (profile.selectedCareerId) {
        setSelectedCareerId((prev) => prev || profile.selectedCareerId || '');
      }
      if (profile.interests?.length) {
        setInterests((prev) => (prev.length > 0 ? prev : profile.interests));
      }
      if (profile.existingSkills?.length) {
        setExistingSkills((prev) => (prev.length > 0 ? prev : profile.existingSkills));
      }
    }
  }, [profile]);

  const resolvedDepartment =
    departmentChoice === 'Other' ? customDepartment.trim() : departmentChoice;

  const toggleItem = (
    list: string[],
    setList: React.Dispatch<React.SetStateAction<string[]>>,
    item: string
  ) => {
    if (list.includes(item)) {
      setList(list.filter((x) => x !== item));
    } else if (list.length < 15) {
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

  const validateStep1 = () => {
    if (fullName.trim().length < 2) {
      setError('Please enter your full name (at least 2 characters).');
      return false;
    }
    if (college.trim().length < 2) {
      setError('Please enter your college or university name.');
      return false;
    }
    if (resolvedDepartment.length < 2) {
      setError('Please select or enter your engineering department.');
      return false;
    }
    setError(null);
    return true;
  };

  const validateStep2 = () => {
    if (!selectedCareerId) {
      setError('Please select a target career track to continue.');
      return false;
    }
    setError(null);
    return true;
  };

  const handleFinish = async () => {
    if (!validateStep1() || !validateStep2()) return;
    setSaving(true);
    setError(null);
    try {
      await apiFetch('/api/profile', {
        method: 'PUT',
        body: JSON.stringify({
          fullName: fullName.trim(),
          college: college.trim(),
          department: resolvedDepartment,
          academicYear,
          selectedCareerId,
          careerGoal:
            careerGoal.trim() ||
            `Build strong engineering foundations toward ${
              careers.find((c) => c.id === selectedCareerId)?.title || 'my chosen track'
            }`,
          learningStyle,
          weeklyHours,
          interests,
          existingSkills,
          onboardingCompleted: true,
        }),
      });
      await refreshProfile();
      navigate('/assessment');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save onboarding details.');
    } finally {
      setSaving(false);
    }
  };

  const selectedCareerObj = careers.find((c) => c.id === selectedCareerId);

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-8">
        <p className="text-xs text-cyan-400 font-medium">
          Step <span className="font-mono">{step}</span> of <span className="font-mono">3</span> ·
          Student Onboarding
        </p>
        <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-slate-50">
          Set up your academic profile & career target
        </h2>
        <p className="mt-2 text-sm text-slate-400">
          NEXORA PATH pairs your engineering department with your target career to rank projects,
          free/paid courses, and roadmap schedules accurately.
        </p>

        {/* Step progress bar */}
        <div className="mt-6 grid grid-cols-3 gap-3">
          {[
            { num: 1, label: '01. Academic & Dept' },
            { num: 2, label: '02. Career Target' },
            { num: 3, label: '03. Skills & Cadence' },
          ].map((s) => (
            <div key={s.num} className="space-y-2">
              <div
                className={`h-1.5 rounded-full transition-colors ${
                  step >= s.num ? 'bg-blue-500' : 'bg-slate-800'
                }`}
              />
              <p
                className={`text-xs font-medium ${
                  step >= s.num ? 'text-slate-200' : 'text-slate-500'
                }`}
              >
                {s.label}
              </p>
            </div>
          ))}
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-6 p-4 rounded-lg border border-rose-500/40 bg-rose-950/30 text-sm text-rose-200"
        >
          {error}
        </div>
      )}

      <div className="p-6 sm:p-8 rounded-xl border border-slate-800/90 bg-[#0D1322]">
        {step === 1 && (
          <div className="space-y-6">
            <div>
              <label htmlFor="onb-name" className="block text-sm font-medium text-slate-200">
                Full Name
              </label>
              <input
                id="onb-name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Aarav Sharma"
                className="mt-2 w-full px-3.5 py-2.5 rounded-lg bg-[#070B14] border border-slate-700 text-slate-100 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label htmlFor="onb-college" className="block text-sm font-medium text-slate-200">
                  College / University
                </label>
                <input
                  id="onb-college"
                  type="text"
                  value={college}
                  onChange={(e) => setCollege(e.target.value)}
                  placeholder="e.g. National Institute of Technology"
                  className="mt-2 w-full px-3.5 py-2.5 rounded-lg bg-[#070B14] border border-slate-700 text-slate-100 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="onb-dept" className="block text-sm font-medium text-slate-200">
                  Engineering Department / Major
                </label>
                <select
                  id="onb-dept"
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
                    placeholder="Enter your department or major..."
                    aria-label="Custom department name"
                    className="mt-2 w-full px-3.5 py-2 rounded-lg bg-[#070B14] border border-slate-700 text-slate-100 text-xs focus:border-blue-500 focus:outline-none"
                  />
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-200">
                Current Academic Year
              </label>
              <div className="mt-2 flex flex-wrap gap-2">
                {ACADEMIC_YEARS.map((yr) => (
                  <button
                    key={yr}
                    type="button"
                    onClick={() => setAcademicYear(yr)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors ${
                      academicYear === yr
                        ? 'bg-blue-600/20 border-blue-500 text-blue-200'
                        : 'bg-[#070B14] border-slate-700 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    {yr}
                  </button>
                ))}
              </div>
            </div>

            {/* Interactive Technical Interests Selector */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="block text-sm font-medium text-slate-200">
                  Technical Interests
                </label>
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
                      onClick={() => toggleItem(interests, setInterests, item)}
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
                      onClick={() => toggleItem(interests, setInterests, custom)}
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
                  placeholder="Add a custom interest (e.g. VLSI, FinTech, Drone Control)..."
                  aria-label="Add custom technical interest"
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

            <div className="pt-4 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  if (validateStep1()) setStep(2);
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition-colors"
              >
                <span>Continue</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6">
            <div>
              <h3 className="font-display text-lg font-semibold text-slate-50">
                Select your target career path
              </h3>
              <p className="mt-1 text-sm text-slate-400">
                Your <span className="text-cyan-400 font-medium">{resolvedDepartment}</span>{' '}
                department will automatically prioritize cross-disciplinary projects inside your
                chosen track.
              </p>
            </div>

            <div className="space-y-3">
              {careers.map((career) => {
                const selected = selectedCareerId === career.id;
                return (
                  <button
                    key={career.id}
                    type="button"
                    onClick={() => setSelectedCareerId(career.id)}
                    className={`w-full text-left p-5 rounded-xl border transition-colors ${
                      selected
                        ? 'border-blue-500 bg-blue-500/10'
                        : 'border-slate-800 bg-[#080D19] hover:border-slate-600'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="font-display text-base font-semibold text-slate-50">
                          {career.title}
                        </p>
                        <p className="mt-1 text-sm text-slate-300">{career.tagline}</p>
                        <p className="mt-2 text-xs text-slate-400">
                          <span className="font-mono">{career.skillCount}</span> mapped skills · ~
                          <span className="font-mono">{career.estimatedMonths}</span> months ·{' '}
                          <span className="text-cyan-400">7 tailored projects</span>
                        </p>
                      </div>
                      <div
                        className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${
                          selected ? 'bg-blue-500 border-blue-500 text-white' : 'border-slate-600'
                        }`}
                      >
                        {selected && <Check className="w-3.5 h-3.5" />}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            <div>
              <label htmlFor="onb-goal" className="block text-sm font-medium text-slate-200">
                Personal Career Goal (optional)
              </label>
              <input
                id="onb-goal"
                type="text"
                value={careerGoal}
                onChange={(e) => setCareerGoal(e.target.value)}
                placeholder="e.g. Land a summer software or hardware engineering internship by 2nd year"
                className="mt-2 w-full px-3.5 py-2.5 rounded-lg bg-[#070B14] border border-slate-700 text-slate-100 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div className="pt-4 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-700 text-slate-300 hover:text-white text-sm font-medium"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  if (validateStep2()) setStep(3);
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold"
              >
                <span>Continue</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6">
            {/* Live summary strip */}
            <div className="p-4 rounded-lg bg-[#080D19] border border-slate-800 text-xs text-slate-300 flex flex-wrap items-center justify-between gap-2">
              <span>
                Track:{' '}
                <strong className="text-slate-100">
                  {selectedCareerObj?.title || 'Selected Track'}
                </strong>
                {' · '}
                Dept: <strong className="text-cyan-400">{resolvedDepartment}</strong>
                {' · '}
                Year: <strong className="text-slate-100">{academicYear}</strong>
              </span>
              <span className="font-mono text-emerald-400 tabular-nums">
                Est. ~
                {selectedCareerObj
                  ? Math.max(4, Math.ceil(selectedCareerObj.totalBaseHours / Math.max(2, weeklyHours)))
                  : 12}{' '}
                wks at {weeklyHours}h/wk
              </span>
            </div>

            <div>
              <label
                htmlFor="onb-hours"
                className="flex items-center justify-between text-sm font-medium text-slate-200"
              >
                <span>Available Weekly Learning Time</span>
                <span className="font-mono text-cyan-400 tabular-nums">
                  {weeklyHours} hours / week
                </span>
              </label>
              <input
                id="onb-hours"
                type="range"
                min={2}
                max={35}
                step={1}
                value={weeklyHours}
                onChange={(e) => setWeeklyHours(Number(e.target.value))}
                className="mt-3 w-full accent-blue-500"
              />
              <div className="mt-1 flex justify-between text-xs text-slate-500 font-mono">
                <span>2 hrs/wk (Light)</span>
                <span>10 hrs/wk (Balanced)</span>
                <span>35 hrs/wk (Intensive)</span>
              </div>
            </div>

            <div>
              <label htmlFor="onb-style" className="block text-sm font-medium text-slate-200">
                Preferred Learning Style
              </label>
              <select
                id="onb-style"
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

            {/* Interactive Existing Technical Skills Selector */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="block text-sm font-medium text-slate-200">
                  Existing Technical Skills (optional)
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
                      onClick={() => toggleItem(existingSkills, setExistingSkills, sk)}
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
                      onClick={() => toggleItem(existingSkills, setExistingSkills, custom)}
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
                  placeholder="Add another existing skill (e.g. STM32, Docker, Tailwind)..."
                  aria-label="Add custom existing skill"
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

            <div className="pt-4 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-700 text-slate-300 hover:text-white text-sm font-medium"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={handleFinish}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white text-sm font-semibold"
              >
                <span>{saving ? 'Saving Profile...' : 'Save & Start Skill Assessment'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
