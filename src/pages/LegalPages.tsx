import { PublicFooter, PublicNavbar } from '../components/PublicLayout';
import { useRouter } from '../context/RouterContext';

export function PrivacyPolicyPage() {
  const { navigate } = useRouter();

  return (
    <div className="min-h-screen bg-[#070B14] text-slate-100 flex flex-col">
      <PublicNavbar />
      <main className="flex-1 max-w-[820px] mx-auto px-5 sm:px-8 py-14">
        <p className="text-xs text-slate-400">Legal Document · Last updated November 2026</p>
        <h1 className="mt-2 font-display text-3xl font-bold text-slate-50">Privacy Policy</h1>
        <p className="mt-4 text-sm text-slate-300 leading-relaxed">
          This Privacy Policy template is editable for your institution or deployment. NEXORA PATH
          processes only the information necessary to deliver personalized academic skill assessments,
          learning roadmaps, and progress tracking.
        </p>

        <div className="mt-10 space-y-8 text-sm text-slate-300 leading-relaxed">
          <section>
            <h2 className="font-display text-lg font-semibold text-slate-100">
              1. Information We Store
            </h2>
            <p className="mt-2">
              When you sign in, we store your account email, display name, college profile fields
              (college, department, academic year, weekly study availability, learning preferences),
              self-assessed skill ratings, generated learning roadmaps, and activity/project progress
              notes in our PostgreSQL database.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-semibold text-slate-100">
              2. How Your Data Is Protected
            </h2>
            <p className="mt-2">
              All protected API endpoints verify your identity token on the server before reading or
              updating records. Private student assessments, roadmaps, and progress entries are scoped
              strictly to your user account ID.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-semibold text-slate-100">
              3. AI Explanations & Grounded Resources
            </h2>
            <p className="mt-2">
              When you request AI explanations or RAG study guidance, only the relevant skill-gap
              context or study query is transmitted securely from our backend server to the configured
              AI provider. API keys are never exposed in client browsers.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-semibold text-slate-100">
              4. Data Control & Contact
            </h2>
            <p className="mt-2">
              You may edit your profile, update self-assessments, or sign out at any time from your
              workspace. Replace this placeholder contact email with your organization contact before
              public production release: privacy@nexorapath.example.edu.
            </p>
          </section>
        </div>

        <div className="mt-12 pt-6 border-t border-slate-800">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="text-sm font-medium text-blue-400 hover:text-blue-300"
          >
            Return to Home
          </button>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}

export function TermsPage() {
  const { navigate } = useRouter();

  return (
    <div className="min-h-screen bg-[#070B14] text-slate-100 flex flex-col">
      <PublicNavbar />
      <main className="flex-1 max-w-[820px] mx-auto px-5 sm:px-8 py-14">
        <p className="text-xs text-slate-400">Legal Document · Last updated November 2026</p>
        <h1 className="mt-2 font-display text-3xl font-bold text-slate-50">Terms of Service</h1>
        <p className="mt-4 text-sm text-slate-300 leading-relaxed">
          This Terms of Service document is structured with clear editable placeholders for university
          or production deployment of NEXORA PATH.
        </p>

        <div className="mt-10 space-y-8 text-sm text-slate-300 leading-relaxed">
          <section>
            <h2 className="font-display text-lg font-semibold text-slate-100">
              1. Educational Guidance Disclaimer
            </h2>
            <p className="mt-2">
              Skill assessments in NEXORA PATH are student self-assessments designed to guide personal
              study planning. They are not accredited academic transcripts, verified technical
              certifications, or guarantees of employment.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-semibold text-slate-100">
              2. External Learning Resources
            </h2>
            <p className="mt-2">
              Curated external documentation, courses, and tutorials belong to their respective
              publishers (such as MDN, React, PostgreSQL, Python, PyTorch, and Arduino). NEXORA PATH
              links to verified external URLs and clearly labels curated sources versus AI-generated
              summaries.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-semibold text-slate-100">
              3. Acceptable Use & Rate Limits
            </h2>
            <p className="mt-2">
              Students agree to use AI explanation and retrieval endpoints responsibly for personal
              learning. Automated abuse or excessive requests may be temporarily rate-limited to
              preserve fair availability for all learners.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-semibold text-slate-100">
              4. Editable Deployment Terms
            </h2>
            <p className="mt-2">
              Update this section with your institution governing jurisdiction and support address
              (support@nexorapath.example.edu) before launching to a public student cohort.
            </p>
          </section>
        </div>

        <div className="mt-12 pt-6 border-t border-slate-800">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="text-sm font-medium text-blue-400 hover:text-blue-300"
          >
            Return to Home
          </button>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
