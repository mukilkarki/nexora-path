import { useEffect } from 'react';
import { AppShell } from './components/AppShell';
import { AuthProvider, useAuth } from './context/AuthContext';
import { PROTECTED_ROUTES, RouterProvider, useRouter } from './context/RouterContext';
import { AssessmentPage } from './pages/AssessmentPage';
import { LoginPage, RegisterPage } from './pages/AuthPages';
import { CareerSelectionPage } from './pages/CareerSelectionPage';
import { DashboardPage } from './pages/DashboardPage';
import { LandingPage } from './pages/LandingPage';
import { PrivacyPolicyPage, TermsPage } from './pages/LegalPages';
import { MentorChatPage } from './pages/MentorChatPage';
import { OnboardingPage } from './pages/OnboardingPage';
import { ProfilePage } from './pages/ProfilePage';
import { ProgressPage } from './pages/ProgressPage';
import { ProjectsPage } from './pages/ProjectsPage';
import { ResourcesPage } from './pages/ResourcesPage';
import { RoadmapPage } from './pages/RoadmapPage';
import { SettingsPage } from './pages/SettingsPage';
import { SkillGapPage } from './pages/SkillGapPage';

function AppRoutes() {
  const { route, navigate } = useRouter();
  const { user, loading } = useAuth();

  const isProtected = PROTECTED_ROUTES.has(route);

  useEffect(() => {
    if (!loading && isProtected && !user) {
      navigate('/login', { replace: true });
    }
  }, [loading, isProtected, user, navigate]);

  if (isProtected) {
    if (loading || !user) {
      return (
        <div className="min-h-screen bg-[#070B14] flex items-center justify-center">
          <div className="text-center space-y-3">
            <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-xs text-slate-400">Verifying student session...</p>
          </div>
        </div>
      );
    }

    let content = <DashboardPage />;
    switch (route) {
      case '/onboarding':
        content = <OnboardingPage />;
        break;
      case '/dashboard':
        content = <DashboardPage />;
        break;
      case '/profile':
        content = <ProfilePage />;
        break;
      case '/careers':
        content = <CareerSelectionPage />;
        break;
      case '/assessment':
        content = <AssessmentPage />;
        break;
      case '/skill-gap':
        content = <SkillGapPage />;
        break;
      case '/roadmap':
        content = <RoadmapPage />;
        break;
      case '/resources':
        content = <ResourcesPage />;
        break;
      case '/projects':
        content = <ProjectsPage />;
        break;
      case '/mentor':
        content = <MentorChatPage />;
        break;
      case '/progress':
        content = <ProgressPage />;
        break;
      case '/settings':
        content = <SettingsPage />;
        break;
    }

    return <AppShell>{content}</AppShell>;
  }

  switch (route) {
    case '/login':
      return <LoginPage />;
    case '/register':
      return <RegisterPage />;
    case '/privacy':
      return <PrivacyPolicyPage />;
    case '/terms':
      return <TermsPage />;
    case '/':
    default:
      return <LandingPage />;
  }
}

export default function App() {
  return (
    <RouterProvider>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </RouterProvider>
  );
}
