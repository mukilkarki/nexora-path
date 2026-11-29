import React, { useState } from 'react';
import {
  BarChart3,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Map as MapIcon,
  Menu,
  MessageSquare,
  Settings,
  UserCircle,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useRouter, type AppRoute } from '../context/RouterContext';

interface NavEntry {
  route: AppRoute;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const PRIMARY_NAV: NavEntry[] = [
  { route: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { route: '/careers', label: 'Career Tracks', icon: Compass },
  { route: '/assessment', label: 'Skill Assessment', icon: ClipboardCheck },
  { route: '/skill-gap', label: 'Skill-Gap Analysis', icon: BarChart3 },
  { route: '/roadmap', label: 'Learning Roadmap', icon: MapIcon },
  { route: '/resources', label: 'Resources & RAG', icon: BookOpen },
  { route: '/projects', label: 'Projects', icon: FolderKanban },
  { route: '/mentor', label: 'AI Career Mentor', icon: MessageSquare },
  { route: '/progress', label: 'Progress', icon: CheckCircle2 },
];

const ACCOUNT_NAV: NavEntry[] = [
  { route: '/profile', label: 'Student Profile', icon: UserCircle },
  { route: '/settings', label: 'Account Settings', icon: Settings },
];

const ROUTE_TITLES: Record<AppRoute, string> = {
  '/': 'Home',
  '/login': 'Sign In',
  '/register': 'Register',
  '/privacy': 'Privacy Policy',
  '/terms': 'Terms of Service',
  '/onboarding': 'Student Onboarding',
  '/dashboard': 'Dashboard',
  '/profile': 'Student Profile',
  '/careers': 'Career Selection',
  '/assessment': 'Skill Assessment',
  '/skill-gap': 'Skill-Gap Analysis',
  '/roadmap': 'Personalized Roadmap',
  '/resources': 'Learning Resources & RAG',
  '/projects': 'Practical Projects',
  '/mentor': 'AI Career Mentor',
  '/progress': 'Progress Tracking',
  '/settings': 'Account Settings',
};

export function AppShell({ children }: { children: React.ReactNode }) {
  const { route, navigate } = useRouter();
  const { user, profile, signOutUser } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNav = (to: AppRoute) => {
    setMobileMenuOpen(false);
    navigate(to);
  };

  const handleLogout = async () => {
    await signOutUser();
    navigate('/', { replace: true });
  };

  const displayName = profile?.fullName || user?.displayName || user?.email?.split('@')[0] || 'Student';

  const renderNavList = (entries: NavEntry[]) => (
    <ul className="space-y-1">
      {entries.map((item) => {
        const Icon = item.icon;
        const active = route === item.route;
        return (
          <li key={item.route}>
            <button
              type="button"
              onClick={() => handleNav(item.route)}
              aria-current={active ? 'page' : undefined}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                active
                  ? 'bg-blue-500/15 text-blue-300 border border-blue-500/30'
                  : 'text-slate-300 hover:bg-slate-800/70 hover:text-slate-100 border border-transparent'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{item.label}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );

  return (
    <div className="min-h-screen bg-[#070B14] text-slate-100 flex">
      {/* Desktop Sidebar */}
      <aside
        aria-label="Workspace navigation"
        className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 border-r border-slate-800/80 bg-[#0A101E]"
      >
        <div className="h-16 px-6 flex items-center border-b border-slate-800/80">
          <button
            type="button"
            onClick={() => handleNav('/dashboard')}
            className="font-display text-base font-bold tracking-tight text-slate-50 whitespace-nowrap"
          >
            NEXORA PATH
          </button>
        </div>

        <nav className="flex-1 px-3 py-5 overflow-y-auto flex flex-col justify-between gap-8">
          <div className="space-y-6">
            <div>
              <p className="px-3 mb-2 text-xs font-medium text-slate-500">Learning Workspace</p>
              {renderNavList(PRIMARY_NAV)}
            </div>
            <div>
              <p className="px-3 mb-2 text-xs font-medium text-slate-500">Account</p>
              {renderNavList(ACCOUNT_NAV)}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-800/80 px-2">
            <div className="mb-3 px-1">
              <p className="text-sm font-medium text-slate-100 truncate">{displayName}</p>
              <p className="text-xs text-slate-400 truncate">
                {profile?.academicYear || '1st Year'} · {profile?.weeklyHours ?? 8} hrs/wk
              </p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-400 hover:text-slate-100 hover:bg-slate-800/70 transition-colors"
            >
              <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </nav>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 max-w-[85vw] bg-[#0A101E] border-r border-slate-800 flex flex-col h-full">
            <div className="h-14 px-5 flex items-center justify-between border-b border-slate-800">
              <span className="font-display text-base font-bold text-slate-50">NEXORA PATH</span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="p-2 text-slate-400 hover:text-slate-100 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 p-4 overflow-y-auto space-y-6">
              {renderNavList(PRIMARY_NAV)}
              <div className="pt-4 border-t border-slate-800">{renderNavList(ACCOUNT_NAV)}</div>
            </nav>
            <div className="p-4 border-t border-slate-800">
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium text-slate-200 bg-slate-800 hover:bg-slate-700"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-16 px-4 sm:px-8 border-b border-slate-800/80 bg-[#070B14]/95 sticky top-0 z-30 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-2 text-slate-300 hover:text-slate-50 rounded-lg"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="text-slate-500 hidden sm:inline">Workspace</span>
              <span className="text-slate-600 hidden sm:inline" aria-hidden="true">
                /
              </span>
              <h1 className="font-display text-sm sm:text-base font-semibold text-slate-100 truncate">
                {ROUTE_TITLES[route]}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {!profile?.onboardingCompleted && route !== '/onboarding' && (
              <button
                type="button"
                onClick={() => navigate('/onboarding')}
                className="px-3.5 py-2 rounded-lg text-xs font-medium bg-blue-600 hover:bg-blue-500 text-white transition-colors whitespace-nowrap shrink-0"
              >
                Complete Setup
              </button>
            )}
            {route !== '/assessment' && profile?.onboardingCompleted && (
              <button
                type="button"
                onClick={() => navigate('/assessment')}
                className="px-3.5 py-2 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 transition-colors whitespace-nowrap shrink-0"
              >
                Update Assessment
              </button>
            )}
          </div>
        </header>

        <main className="flex-1 w-full max-w-[1220px] mx-auto px-4 sm:px-8 py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
