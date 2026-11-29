import { useAuth } from '../context/AuthContext';
import { useRouter } from '../context/RouterContext';

export function PublicNavbar() {
  const { navigate, route } = useRouter();
  const { user } = useAuth();

  const scrollOrGo = (sectionId: string) => {
    if (route !== '/') {
      navigate('/');
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#070B14]/95 backdrop-blur-sm">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => navigate('/')}
          className="font-display text-lg font-bold tracking-tight text-slate-50 whitespace-nowrap shrink-0"
        >
          NEXORA PATH
        </button>

        {/* Zone 2: 4 concise single-line nav links */}
        <nav aria-label="Main navigation" className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-300">
          <button
            type="button"
            onClick={() => scrollOrGo('how-it-works')}
            className="hover:text-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            How It Works
          </button>
          <button
            type="button"
            onClick={() => scrollOrGo('features')}
            className="hover:text-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            Features
          </button>
          <button
            type="button"
            onClick={() => scrollOrGo('careers')}
            className="hover:text-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            Career Paths
          </button>
          <button
            type="button"
            onClick={() => navigate(user ? '/dashboard' : '/login')}
            className="hover:text-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            {user ? 'Dashboard' : 'Sign In'}
          </button>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={() => navigate(user ? '/dashboard' : '/register')}
            className="px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            {user ? 'Open Workspace' : 'Get Started'}
          </button>
        </div>
      </div>
    </header>
  );
}

export function PublicFooter() {
  const { navigate } = useRouter();

  return (
    <footer className="border-t border-slate-800/80 bg-[#060911]">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-12 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div>
          <p className="font-display text-base font-bold text-slate-100">NEXORA PATH</p>
          <p className="mt-1 text-sm text-slate-400">
            Discover Your Skills. Bridge Your Gaps. Build Your Future.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-sm text-slate-400">
          <button
            type="button"
            onClick={() => navigate('/login')}
            className="hover:text-slate-100 transition-colors"
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => navigate('/register')}
            className="hover:text-slate-100 transition-colors"
          >
            Create Account
          </button>
          <button
            type="button"
            onClick={() => navigate('/privacy')}
            className="hover:text-slate-100 transition-colors"
          >
            Privacy Policy
          </button>
          <button
            type="button"
            onClick={() => navigate('/terms')}
            className="hover:text-slate-100 transition-colors"
          >
            Terms of Service
          </button>
        </div>
      </div>
      <div className="border-t border-slate-800/60">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-4 text-xs text-slate-500">
          © {new Date().getFullYear()} NEXORA PATH. Built for college engineering students.
        </div>
      </div>
    </footer>
  );
}
