import { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, Lock, ShieldCheck } from 'lucide-react';
import { PublicFooter, PublicNavbar } from '../components/PublicLayout';
import { useAuth } from '../context/AuthContext';
import { useRouter } from '../context/RouterContext';

interface AuthScreenProps {
  mode: 'login' | 'register';
}

function AuthScreen({ mode }: AuthScreenProps) {
  const { user, profile, signInWithGoogle, authError, clearAuthError } = useAuth();
  const { navigate } = useRouter();
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    clearAuthError();
  }, [mode, clearAuthError]);

  useEffect(() => {
    if (user && profile) {
      navigate(profile.onboardingCompleted ? '/dashboard' : '/onboarding', { replace: true });
    }
  }, [user, profile, navigate]);

  const handleGoogleAuth = async () => {
    setSubmitting(true);
    const syncedProfile = await signInWithGoogle();
    setSubmitting(false);
    if (syncedProfile) {
      navigate(syncedProfile.onboardingCompleted ? '/dashboard' : '/onboarding', {
        replace: true,
      });
    }
  };

  const isRegister = mode === 'register';

  return (
    <div className="min-h-screen bg-[#070B14] text-slate-100 flex flex-col">
      <PublicNavbar />

      <main className="flex-1 flex items-center justify-center px-5 sm:px-8 py-14">
        <div className="w-full max-w-[960px] grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left Narrative Context */}
          <div className="lg:col-span-6 p-8 rounded-xl border border-slate-800/90 bg-[#0A101E] flex flex-col justify-between">
            <div>
              <p className="text-sm font-medium text-cyan-400">
                {isRegister ? 'Student Account Setup' : 'Welcome Back'}
              </p>
              <h1 className="mt-3 font-display text-3xl font-bold text-slate-50">
                {isRegister
                  ? 'Create your NEXORA PATH workspace'
                  : 'Sign in to continue your learning roadmap'}
              </h1>
              <p className="mt-4 text-sm text-slate-300 leading-relaxed">
                Your assessments, deterministic skill-gap scores, personalized roadmaps, and project
                milestones are securely stored in PostgreSQL and scoped exclusively to your account.
              </p>

              <ul className="mt-8 space-y-3 text-sm text-slate-300">
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-4 h-4 text-blue-400 mt-0.5 shrink-0" aria-hidden="true" />
                  <span>Complete student onboarding and select your engineering career track.</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-4 h-4 text-blue-400 mt-0.5 shrink-0" aria-hidden="true" />
                  <span>Track skill proficiency changes across semesters and regenerate roadmaps anytime.</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-4 h-4 text-blue-400 mt-0.5 shrink-0" aria-hidden="true" />
                  <span>Access verified official documentation and grounded RAG study synthesis.</span>
                </li>
              </ul>
            </div>

            <div className="mt-8 pt-6 border-t border-slate-800/80 flex items-center gap-3 text-xs text-slate-400">
              <ShieldCheck className="w-4 h-4 text-cyan-400 shrink-0" aria-hidden="true" />
              <span>Protected by verified Google Sign-In and server-side token validation.</span>
            </div>
          </div>

          {/* Right Auth Action Panel */}
          <div className="lg:col-span-6 p-8 rounded-xl border border-slate-800/90 bg-[#0D1322] flex flex-col justify-center">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <Lock className="w-3.5 h-3.5 text-blue-400" aria-hidden="true" />
              <span>Secure Google Authentication</span>
            </div>

            <h2 className="mt-3 font-display text-2xl font-bold text-slate-50">
              {isRegister ? 'Get started in seconds' : 'Sign in to your account'}
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              {isRegister
                ? 'Use your university or personal Google account to provision your student profile automatically.'
                : 'Sign in with your Google account to restore your saved profile, roadmap, and progress.'}
            </p>

            {authError && (
              <div
                role="alert"
                className="mt-6 p-4 rounded-lg border border-rose-500/40 bg-rose-950/30 text-sm text-rose-200"
              >
                {authError}
              </div>
            )}

            <button
              type="button"
              disabled={submitting}
              onClick={handleGoogleAuth}
              className="mt-6 w-full inline-flex items-center justify-center gap-3 px-5 py-3.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white text-sm font-semibold transition-colors"
            >
              <span>
                {submitting
                  ? 'Connecting to Google...'
                  : isRegister
                    ? 'Continue with Google to Register'
                    : 'Sign in with Google'}
              </span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>

            <div className="mt-6 pt-6 border-t border-slate-800/80 flex flex-col gap-3 text-sm">
              {isRegister ? (
                <p className="text-slate-400">
                  Already have a student account?{' '}
                  <button
                    type="button"
                    onClick={() => navigate('/login')}
                    className="text-blue-400 hover:text-blue-300 font-medium"
                  >
                    Sign in instead
                  </button>
                </p>
              ) : (
                <p className="text-slate-400">
                  New to NEXORA PATH?{' '}
                  <button
                    type="button"
                    onClick={() => navigate('/register')}
                    className="text-blue-400 hover:text-blue-300 font-medium"
                  >
                    Create a student account
                  </button>
                </p>
              )}

              <p className="text-xs text-slate-500 leading-relaxed">
                By continuing, you agree to the{' '}
                <button
                  type="button"
                  onClick={() => navigate('/terms')}
                  className="text-slate-300 underline hover:text-white"
                >
                  Terms of Service
                </button>{' '}
                and{' '}
                <button
                  type="button"
                  onClick={() => navigate('/privacy')}
                  className="text-slate-300 underline hover:text-white"
                >
                  Privacy Policy
                </button>
                .
              </p>
            </div>
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}

export function LoginPage() {
  return <AuthScreen mode="login" />;
}

export function RegisterPage() {
  return <AuthScreen mode="register" />;
}
