import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

export type AppRoute =
  | '/'
  | '/login'
  | '/register'
  | '/privacy'
  | '/terms'
  | '/onboarding'
  | '/dashboard'
  | '/profile'
  | '/careers'
  | '/assessment'
  | '/skill-gap'
  | '/roadmap'
  | '/resources'
  | '/projects'
  | '/progress'
  | '/mentor'
  | '/settings';

const KNOWN_ROUTES = new Set<string>([
  '/',
  '/login',
  '/register',
  '/privacy',
  '/terms',
  '/onboarding',
  '/dashboard',
  '/profile',
  '/careers',
  '/assessment',
  '/skill-gap',
  '/roadmap',
  '/resources',
  '/projects',
  '/progress',
  '/mentor',
  '/settings',
]);

export const PROTECTED_ROUTES = new Set<AppRoute>([
  '/onboarding',
  '/dashboard',
  '/profile',
  '/careers',
  '/assessment',
  '/skill-gap',
  '/roadmap',
  '/resources',
  '/projects',
  '/progress',
  '/mentor',
  '/settings',
]);

function normalizePath(pathname: string): AppRoute {
  const clean = pathname.replace(/\/+$/, '') || '/';
  return KNOWN_ROUTES.has(clean) ? (clean as AppRoute) : '/';
}

interface RouterContextValue {
  route: AppRoute;
  navigate: (to: AppRoute, options?: { replace?: boolean }) => void;
}

const RouterContext = createContext<RouterContextValue | null>(null);

export function RouterProvider({ children }: { children: React.ReactNode }) {
  const [route, setRoute] = useState<AppRoute>(() =>
    normalizePath(window.location.pathname)
  );

  useEffect(() => {
    const handlePopState = () => {
      setRoute(normalizePath(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = useCallback((to: AppRoute, options?: { replace?: boolean }) => {
    if (options?.replace) {
      window.history.replaceState({}, '', to);
    } else if (window.location.pathname !== to) {
      window.history.pushState({}, '', to);
    }
    setRoute(to);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  return (
    <RouterContext.Provider value={{ route, navigate }}>
      {children}
    </RouterContext.Provider>
  );
}

export function useRouter() {
  const ctx = useContext(RouterContext);
  if (!ctx) {
    throw new Error('useRouter must be used inside RouterProvider');
  }
  return ctx;
}
