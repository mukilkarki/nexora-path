import { useEffect, useState } from 'react';
import { ArrowRight, BookOpen, CheckCircle2, Compass, Layers, Target } from 'lucide-react';
import { PublicFooter, PublicNavbar } from '../components/PublicLayout';
import { useAuth } from '../context/AuthContext';
import { useRouter } from '../context/RouterContext';
import { CAREER_IMAGE_MAP, HERO_IMAGE_PATH, type CareerItem } from '../types/nexora';

export function LandingPage() {
  const { navigate } = useRouter();
  const { user } = useAuth();
  const [careers, setCareers] = useState<CareerItem[]>([]);
  const [loadingCareers, setLoadingCareers] = useState(true);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  useEffect(() => {
    let active = true;
    fetch('/api/careers')
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error('Failed'))))
      .then((data: { careers: CareerItem[] }) => {
        if (active) setCareers(data.careers || []);
      })
      .catch(() => {
        // Fallback handled smoothly by empty state
      })
      .finally(() => {
        if (active) setLoadingCareers(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const primaryDestination = user ? '/dashboard' : '/register';

  return (
    <div className="min-h-screen bg-[#070B14] text-slate-100 flex flex-col">
      <PublicNavbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="border-b border-slate-800/80">
          <div className="max-w-[1200px] mx-auto px-5 sm:px-8 pt-14 pb-16 lg:pt-20 lg:pb-24">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-center">
                <p className="text-sm font-medium text-cyan-400">
                  Personalized Career Engineering for College Students
                </p>
                <h1 className="mt-4 font-display text-4xl sm:text-5xl font-bold tracking-tight text-slate-50 leading-[1.1]">
                  Discover Your Skills. Bridge Your Gaps. Build Your Future.
                </h1>
                <p className="mt-5 text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
                  NEXORA PATH replaces scattered tutorials and career guesswork with a transparent
                  skill assessment, deterministic gap scoring, prerequisite-ordered roadmaps, and
                  verified learning resources persisted to your workspace.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => navigate(primaryDestination)}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition-colors whitespace-nowrap"
                  >
                    <span>{user ? 'Continue to Dashboard' : 'Start Your Path Free'}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      document.getElementById('careers')?.scrollIntoView({ behavior: 'smooth' })
                    }
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-slate-700 hover:border-slate-500 text-slate-200 hover:text-white text-sm font-medium transition-colors whitespace-nowrap"
                  >
                    Explore Career Tracks
                  </button>
                </div>

                <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-400">
                  <span>Built for 1st-year through senior students</span>
                  <span aria-hidden="true">·</span>
                  <span>Prerequisite-safe curriculum graph</span>
                  <span aria-hidden="true">·</span>
                  <span>Verified documentation sources</span>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="h-full min-h-[280px] sm:min-h-[360px] rounded-xl overflow-hidden border border-slate-800 bg-[#0D1322] relative">
                  {!heroImgFailed ? (
                    <img
                      src={HERO_IMAGE_PATH}
                      alt="NEXORA PATH interconnected engineering learning network diagram"
                      referrerPolicy="no-referrer"
                      onError={() => setHeroImgFailed(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center p-8 bg-gradient-to-br from-[#0D1528] to-[#08101E] text-center">
                      <Compass className="w-10 h-10 text-cyan-400 mb-3" />
                      <p className="font-display text-lg font-semibold text-slate-100">
                        Structured Skill Graph & Roadmap Engine
                      </p>
                      <p className="mt-1 text-sm text-slate-400">
                        From baseline assessment to production-ready projects.
                      </p>
                    </div>
                  )}
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#070B14]/90 via-[#070B14]/40 to-transparent p-5">
                    <p className="text-xs text-slate-300">
                      Three structured engineering curricula · 34 mapped technical skills · 12 guided portfolio projects
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Full-width structural proof strip below hero split */}
            <div className="mt-14 pt-8 border-t border-slate-800/80 grid grid-cols-2 lg:grid-cols-4 gap-6">
              <div>
                <p className="font-mono text-2xl font-semibold text-slate-50 tabular-nums">3</p>
                <p className="mt-1 text-sm text-slate-400">Structured engineering career tracks</p>
              </div>
              <div>
                <p className="font-mono text-2xl font-semibold text-slate-50 tabular-nums">34</p>
                <p className="mt-1 text-sm text-slate-400">Prerequisite-linked technical skills</p>
              </div>
              <div>
                <p className="font-mono text-2xl font-semibold text-slate-50 tabular-nums">5 Stages</p>
                <p className="mt-1 text-sm text-slate-400">Ordered from foundations to career prep</p>
              </div>
              <div>
                <p className="font-mono text-2xl font-semibold text-slate-50 tabular-nums">100%</p>
                <p className="mt-1 text-sm text-slate-400">Transparent gap scoring with verified URLs</p>
              </div>
            </div>
          </div>
        </section>

        {/* Product Introduction & How It Works */}
        <section id="how-it-works" className="border-b border-slate-800/80 py-20">
          <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
            <div className="max-w-2xl">
              <p className="text-sm font-medium text-blue-400">How NEXORA PATH Works</p>
              <h2 className="mt-2 font-display text-3xl font-bold text-slate-50">
                Move from career uncertainty to a measurable weekly plan
              </h2>
              <p className="mt-3 text-base text-slate-300 leading-relaxed">
                Every stage builds on your saved database profile—never generic advice, never random
                percentages, and never advanced frameworks before core foundations.
              </p>
            </div>

            <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                {
                  step: '01. Build Your Profile',
                  body: 'Enter your academic year, weekly study hours, preferred learning style, and target engineering discipline.',
                },
                {
                  step: '02. Assess Current Skills',
                  body: 'Rate each required skill honestly from Not Practiced (0) to Advanced (3) and attach project evidence.',
                },
                {
                  step: '03. Analyze Exact Gaps',
                  body: 'Inspect deterministic gap sizes, prerequisite blockers, priority rankings, and plain-language AI explanations.',
                },
                {
                  step: '04. Execute & Track',
                  body: 'Follow your 5-stage roadmap, study curated verified documentation, build portfolio projects, and log progress.',
                },
              ].map((item) => (
                <div
                  key={item.step}
                  className="p-6 rounded-xl border border-slate-800/90 bg-[#0D1322] flex flex-col justify-between"
                >
                  <div>
                    <h3 className="font-display text-base font-semibold text-slate-50">
                      {item.step}
                    </h3>
                    <p className="mt-3 text-sm text-slate-300 leading-relaxed">{item.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Main Features & Student Benefits */}
        <section id="features" className="border-b border-slate-800/80 py-20 bg-[#090E1B]">
          <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
              <div className="lg:col-span-5">
                <p className="text-sm font-medium text-cyan-400">Core Platform Capabilities</p>
                <h2 className="mt-2 font-display text-3xl font-bold text-slate-50">
                  Engineered for academic rigor and real student progress
                </h2>
                <p className="mt-4 text-base text-slate-300 leading-relaxed">
                  Unlike black-box chatbots that invent learning requirements or broken links, NEXORA
                  PATH separates structured career data from AI explanations so your plan stays
                  reliable and verifiable.
                </p>

                <div className="mt-8 pt-6 border-t border-slate-800 space-y-4">
                  <p className="text-sm font-semibold text-slate-100">Why first-year students use it</p>
                  <ul className="space-y-3 text-sm text-slate-300">
                    <li className="flex items-start gap-3">
                      <CheckCircle2 className="w-4 h-4 text-cyan-400 mt-0.5 shrink-0" aria-hidden="true" />
                      <span>Eliminates tutorial overload by sequencing prerequisites first.</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <CheckCircle2 className="w-4 h-4 text-cyan-400 mt-0.5 shrink-0" aria-hidden="true" />
                      <span>Adapts total roadmap duration realistically to your weekly class schedule.</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <CheckCircle2 className="w-4 h-4 text-cyan-400 mt-0.5 shrink-0" aria-hidden="true" />
                      <span>Matches portfolio projects directly to the exact skills you need to practice.</span>
                    </li>
                  </ul>
                </div>
              </div>

              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
                {[
                  {
                    icon: Target,
                    title: 'Transparent Skill-Gap Engine',
                    desc: 'Compares your self-assessed proficiency (0–3) against required career benchmarks with visible calculation formulas and prerequisite status.',
                  },
                  {
                    icon: Layers,
                    title: 'Prerequisite-Aware Roadmaps',
                    desc: 'Topologically sorts skills across five stages—Foundations through Career Prep—and scales effort hours to your exact weekly availability.',
                  },
                  {
                    icon: BookOpen,
                    title: 'Grounded RAG Resource Retrieval',
                    desc: 'Searches chunked official documentation and tutorials via PostgreSQL pgvector with keyword fallback and strictly verified source links.',
                  },
                  {
                    icon: CheckCircle2,
                    title: 'Persistent Progress Tracking',
                    desc: 'Check off roadmap activities, log project milestones with reflection notes, and view real completion statistics calculated from PostgreSQL.',
                  },
                ].map((feat) => {
                  const Icon = feat.icon;
                  return (
                    <div
                      key={feat.title}
                      className="p-6 rounded-xl border border-slate-800/90 bg-[#0D1322]"
                    >
                      <Icon className="w-5 h-5 text-blue-400" aria-hidden="true" />
                      <h3 className="mt-4 font-display text-base font-semibold text-slate-50">
                        {feat.title}
                      </h3>
                      <p className="mt-2 text-sm text-slate-300 leading-relaxed">{feat.desc}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* Career Paths Section */}
        <section id="careers" className="border-b border-slate-800/80 py-20">
          <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="max-w-2xl">
                <p className="text-sm font-medium text-blue-400">Structured Career Tracks</p>
                <h2 className="mt-2 font-display text-3xl font-bold text-slate-50">
                  Three foundational engineering pathways ready on day one
                </h2>
              </div>
              <p className="text-sm text-slate-400">
                Extensible database schema supports additional tracks without code rewrites.
              </p>
            </div>

            {loadingCareers ? (
              <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
                {[1, 2, 3].map((idx) => (
                  <div
                    key={idx}
                    className="h-96 rounded-xl border border-slate-800 bg-[#0D1322] animate-pulse"
                  />
                ))}
              </div>
            ) : (
              <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
                {careers.map((career) => (
                  <article
                    key={career.id}
                    className="rounded-xl border border-slate-800/90 bg-[#0D1322] overflow-hidden flex flex-col"
                  >
                    <div className="aspect-[4/3] w-full bg-[#090F1C] overflow-hidden border-b border-slate-800/80">
                      <img
                        src={CAREER_IMAGE_MAP[career.imageKey] || CAREER_IMAGE_MAP.fullstack}
                        alt={`${career.title} technical visual`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-6 flex-1 flex flex-col justify-between">
                      <div>
                        <p className="text-xs text-slate-400">
                          <span className="font-mono tabular-nums">{career.skillCount}</span> skills
                          <span aria-hidden="true"> · </span>
                          ~<span className="font-mono tabular-nums">{career.estimatedMonths}</span> months
                        </p>
                        <h3 className="mt-2 font-display text-xl font-semibold text-slate-50">
                          {career.title}
                        </h3>
                        <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                          {career.description}
                        </p>
                        <p className="mt-4 text-xs text-slate-400">
                          Key skills:{' '}
                          {career.skills
                            .slice(0, 5)
                            .map((s) => s.name)
                            .join(', ')}
                          {career.skills.length > 5 ? ` +${career.skills.length - 5} more` : ''}
                        </p>
                      </div>

                      <div className="mt-6 pt-4 border-t border-slate-800/80">
                        <button
                          type="button"
                          onClick={() => navigate(user ? '/careers' : '/register')}
                          className="inline-flex items-center gap-2 text-sm font-medium text-blue-400 hover:text-blue-300 transition-colors"
                        >
                          <span>Explore {career.title}</span>
                          <ArrowRight className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Final Call to Action */}
        <section className="py-20 bg-[#090E1B]">
          <div className="max-w-[900px] mx-auto px-5 sm:px-8 text-center">
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-slate-50">
              Ready to map your engineering path with clarity?
            </h2>
            <p className="mt-4 text-base text-slate-300 max-w-xl mx-auto leading-relaxed">
              Sign in to save your profile, complete your first skill self-assessment, and generate a
              structured roadmap calibrated to your weekly study schedule.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <button
                type="button"
                onClick={() => navigate(primaryDestination)}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition-colors"
              >
                <span>{user ? 'Go to Dashboard' : 'Create Student Account'}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              {!user && (
                <button
                  type="button"
                  onClick={() => navigate('/login')}
                  className="px-6 py-3 rounded-lg border border-slate-700 hover:border-slate-500 text-slate-200 text-sm font-medium transition-colors"
                >
                  Sign In
                </button>
              )}
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
