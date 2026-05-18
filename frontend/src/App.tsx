import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { AnimatePresence, motion } from 'framer-motion';
import type { RootState, AppDispatch } from './store';
import { checkSession } from './store/authSlice';
import type { User } from './types';
import { Toaster } from 'react-hot-toast';
import React, { Suspense, lazy } from 'react';
import ErrorBoundary from './components/ui/ErrorBoundary';
import GlobalLoader from './components/ui/GlobalLoader';

// Public
const Landing = lazy(() => import('./pages/public/Landing'));
const About = lazy(() => import('./pages/public/About'));
const Pricing = lazy(() => import('./pages/public/Pricing'));
const Features = lazy(() => import('./pages/public/Features'));

// Auth
const Login = lazy(() => import('./pages/auth/Login'));
const Register = lazy(() => import('./pages/auth/Register'));

// Onboarding
const OnboardingWizard = lazy(() => import('./pages/onboarding/OnboardingWizard'));

// Core
const Dashboard = lazy(() => import('./pages/dashboard/Dashboard'));
const Explore = lazy(() => import('./pages/feed/Explore'));
const Trending = lazy(() => import('./pages/feed/Trending'));

// Articles
const ArticleDetail = lazy(() => import('./pages/article/ArticleDetail'));
const CredibilityDetail = lazy(() => import('./pages/article/CredibilityDetail'));

// Hubs
const CategoriesHub = lazy(() => import('./pages/categories/CategoriesHub'));
const SourceHub = lazy(() => import('./pages/sources/SourceHub'));
const KnowledgeHub = lazy(() => import('./pages/knowledge/KnowledgeHub'));

// AI
const TodaysSpecial = lazy(() => import('./pages/knowledge/TodaysSpecial'));
const AIAssistant = lazy(() => import('./pages/ai/AIAssistant'));

// Workspace
const WorkspaceHome = lazy(() => import('./pages/workspace/WorkspaceHome'));
const Notes = lazy(() => import('./pages/workspace/Notes'));
const Flashcards = lazy(() => import('./pages/workspace/Flashcards'));
const SavedArticles = lazy(() => import('./pages/workspace/SavedArticles'));

// Exam
const ExamHub = lazy(() => import('./pages/exam/ExamHub'));
const InterviewPrep = lazy(() => import('./pages/exam/InterviewPrep'));
const PYQDatabase = lazy(() => import('./pages/exam/PYQDatabase'));
const EssayPractice = lazy(() => import('./pages/exam/EssayPractice'));

// Social
const StudyGroups = lazy(() => import('./pages/social/StudyGroups'));

// Settings
const Settings = lazy(() => import('./pages/settings/Settings'));
const Profile = lazy(() => import('./pages/settings/Profile'));

// Admin
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));

// Extras
const ShareMarket = lazy(() => import('./pages/market/ShareMarket'));
const Library = lazy(() => import('./pages/library/Library'));
const Sports = lazy(() => import('./pages/sports/Sports'));

// Services (Diamond)
const Counselor = lazy(() => import('./pages/services/Counselor'));
const Discovery = lazy(() => import('./pages/services/Discovery'));
const Syllabus = lazy(() => import('./pages/services/Syllabus'));
const Briefing = lazy(() => import('./pages/services/Briefing'));

// Missing Hubs — previously orphaned
const JournalismHub = lazy(() => import('./pages/journalism/JournalismHub'));
const TeacherHub = lazy(() => import('./pages/teacher/TeacherHub'));

// Missing Pages — documented in app flow
const TrendingLocal = lazy(() => import('./pages/feed/TrendingLocal'));
const TrendingGlobal = lazy(() => import('./pages/feed/TrendingGlobal'));
const HistoryPage = lazy(() => import('./pages/settings/HistoryPage'));

const PageWrapper = ({ children }: { children: React.ReactNode }) => (
  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
    {children}
  </motion.div>
);

type ProtectedProps = {
  children: React.ReactNode;
  isAuthenticated: boolean;
  user: User | null;
  isCurrentlyOnboarding: boolean;
};

const Protected = ({ children, isAuthenticated, user, isCurrentlyOnboarding }: ProtectedProps) => {
  if (!isAuthenticated) return <Navigate to="/login" />;

  const needsOnboarding = user?.role_clearance === 'INITIALIZING_NODE';

  if (needsOnboarding && !isCurrentlyOnboarding) {
    return <Navigate to="/onboarding" />;
  }

  return <PageWrapper>{children}</PageWrapper>;
};

const PublicOnly = ({
  children,
  isAuthenticated,
}: {
  children: React.ReactNode;
  isAuthenticated: boolean;
}) => (!isAuthenticated ? <PageWrapper>{children}</PageWrapper> : <Navigate to="/dashboard" />);

const AdminOnly = ({
  children,
  isAuthenticated,
  isAdmin,
}: {
  children: React.ReactNode;
  isAuthenticated: boolean;
  isAdmin?: boolean;
}) => {
  if (!isAuthenticated) return <Navigate to="/login" />;
  if (!isAdmin) return <Navigate to="/dashboard" />;
  return <PageWrapper>{children}</PageWrapper>;
};

const AnimatedRoutes = () => {
  const location = useLocation();
  const dispatch = useDispatch<AppDispatch>();
  const { isAuthenticated, user, isInitializing, token } = useSelector((state: RootState) => state.auth);

  React.useEffect(() => {
    if (token) {
      dispatch(checkSession());
    }
  }, [dispatch, token]);

  const isCurrentlyOnboarding = location.pathname === '/onboarding';

  if (isInitializing && token) {
    return <GlobalLoader />;
  }

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>

        {/* Public */}
        <Route path="/" element={<PageWrapper><Landing /></PageWrapper>} />
        <Route path="/about" element={<PageWrapper><About /></PageWrapper>} />
        <Route path="/pricing" element={<PageWrapper><Pricing /></PageWrapper>} />
        <Route path="/features" element={<PageWrapper><Features /></PageWrapper>} />

        {/* Auth */}
        <Route path="/login" element={<PublicOnly isAuthenticated={isAuthenticated}><Login /></PublicOnly>} />
        <Route path="/register" element={<PublicOnly isAuthenticated={isAuthenticated}><Register /></PublicOnly>} />

        {/* Onboarding (FIXED UNUSED) */}
        <Route path="/onboarding" element={
          isAuthenticated ? <PageWrapper><OnboardingWizard /></PageWrapper> : <Navigate to="/login" />
        } />

        {/* Core */}
        <Route path="/dashboard" element={<Protected isAuthenticated={isAuthenticated} user={user} isCurrentlyOnboarding={isCurrentlyOnboarding}><Dashboard /></Protected>} />
        <Route path="/explore" element={<Protected isAuthenticated={isAuthenticated} user={user} isCurrentlyOnboarding={isCurrentlyOnboarding}><Explore /></Protected>} />
        <Route path="/trending" element={<Protected isAuthenticated={isAuthenticated} user={user} isCurrentlyOnboarding={isCurrentlyOnboarding}><Trending /></Protected>} />
        <Route path="/trending/local" element={<Protected isAuthenticated={isAuthenticated} user={user} isCurrentlyOnboarding={isCurrentlyOnboarding}><TrendingLocal /></Protected>} />
        <Route path="/trending/global" element={<Protected isAuthenticated={isAuthenticated} user={user} isCurrentlyOnboarding={isCurrentlyOnboarding}><TrendingGlobal /></Protected>} />

        {/* Articles (slug + ID both work) */}
        <Route path="/articles/:id" element={<Protected isAuthenticated={isAuthenticated} user={user} isCurrentlyOnboarding={isCurrentlyOnboarding}><ArticleDetail /></Protected>} />
        <Route path="/article/:slug" element={<Protected isAuthenticated={isAuthenticated} user={user} isCurrentlyOnboarding={isCurrentlyOnboarding}><ArticleDetail /></Protected>} />
        <Route path="/credibility/:id" element={<Protected isAuthenticated={isAuthenticated} user={user} isCurrentlyOnboarding={isCurrentlyOnboarding}><CredibilityDetail /></Protected>} />

        {/* AI */}
        <Route path="/assistant" element={<Protected isAuthenticated={isAuthenticated} user={user} isCurrentlyOnboarding={isCurrentlyOnboarding}><AIAssistant /></Protected>} />
        <Route path="/today" element={<Protected isAuthenticated={isAuthenticated} user={user} isCurrentlyOnboarding={isCurrentlyOnboarding}><TodaysSpecial /></Protected>} />

        {/* Hubs (all now wired) */}
        <Route path="/categories" element={<Protected isAuthenticated={isAuthenticated} user={user} isCurrentlyOnboarding={isCurrentlyOnboarding}><CategoriesHub /></Protected>} />
        <Route path="/sources" element={<Protected isAuthenticated={isAuthenticated} user={user} isCurrentlyOnboarding={isCurrentlyOnboarding}><SourceHub /></Protected>} />
        <Route path="/knowledge" element={<Protected isAuthenticated={isAuthenticated} user={user} isCurrentlyOnboarding={isCurrentlyOnboarding}><KnowledgeHub /></Protected>} />
        <Route path="/journalism" element={<Protected isAuthenticated={isAuthenticated} user={user} isCurrentlyOnboarding={isCurrentlyOnboarding}><JournalismHub /></Protected>} />
        <Route path="/teacher" element={<Protected isAuthenticated={isAuthenticated} user={user} isCurrentlyOnboarding={isCurrentlyOnboarding}><TeacherHub /></Protected>} />

        {/* Exam */}
        <Route path="/exam" element={<Protected isAuthenticated={isAuthenticated} user={user} isCurrentlyOnboarding={isCurrentlyOnboarding}><ExamHub /></Protected>} />
        <Route path="/exam/interview" element={<Protected isAuthenticated={isAuthenticated} user={user} isCurrentlyOnboarding={isCurrentlyOnboarding}><InterviewPrep /></Protected>} />
        <Route path="/exam/pyq" element={<Protected isAuthenticated={isAuthenticated} user={user} isCurrentlyOnboarding={isCurrentlyOnboarding}><PYQDatabase /></Protected>} />
        <Route path="/exam/essay" element={<Protected isAuthenticated={isAuthenticated} user={user} isCurrentlyOnboarding={isCurrentlyOnboarding}><EssayPractice /></Protected>} />

        {/* Social */}
        <Route path="/social" element={<Protected isAuthenticated={isAuthenticated} user={user} isCurrentlyOnboarding={isCurrentlyOnboarding}><StudyGroups /></Protected>} />

        {/* Workspace */}
        <Route path="/workspace" element={<Protected isAuthenticated={isAuthenticated} user={user} isCurrentlyOnboarding={isCurrentlyOnboarding}><WorkspaceHome /></Protected>} />
        <Route path="/workspace/notes" element={<Protected isAuthenticated={isAuthenticated} user={user} isCurrentlyOnboarding={isCurrentlyOnboarding}><Notes /></Protected>} />
        <Route path="/workspace/flashcards" element={<Protected isAuthenticated={isAuthenticated} user={user} isCurrentlyOnboarding={isCurrentlyOnboarding}><Flashcards /></Protected>} />
        <Route path="/workspace/saved" element={<Protected isAuthenticated={isAuthenticated} user={user} isCurrentlyOnboarding={isCurrentlyOnboarding}><SavedArticles /></Protected>} />

        {/* Settings + Profile + History */}
        <Route path="/settings" element={<Protected isAuthenticated={isAuthenticated} user={user} isCurrentlyOnboarding={isCurrentlyOnboarding}><Settings /></Protected>} />
        <Route path="/profile" element={<Protected isAuthenticated={isAuthenticated} user={user} isCurrentlyOnboarding={isCurrentlyOnboarding}><Profile /></Protected>} />
        <Route path="/history" element={<Protected isAuthenticated={isAuthenticated} user={user} isCurrentlyOnboarding={isCurrentlyOnboarding}><HistoryPage /></Protected>} />

        {/* Admin */}
        <Route path="/admin" element={<AdminOnly isAuthenticated={isAuthenticated} isAdmin={user?.is_admin || user?.isAdmin}><AdminDashboard /></AdminOnly>} />

        {/* Extras */}
        <Route path="/market" element={<Protected isAuthenticated={isAuthenticated} user={user} isCurrentlyOnboarding={isCurrentlyOnboarding}><ShareMarket /></Protected>} />
        <Route path="/library" element={<Protected isAuthenticated={isAuthenticated} user={user} isCurrentlyOnboarding={isCurrentlyOnboarding}><Library /></Protected>} />
        <Route path="/sports" element={<Protected isAuthenticated={isAuthenticated} user={user} isCurrentlyOnboarding={isCurrentlyOnboarding}><Sports /></Protected>} />

        {/* Diamond Services */}
        <Route path="/services/counselor" element={<Protected isAuthenticated={isAuthenticated} user={user} isCurrentlyOnboarding={isCurrentlyOnboarding}><Counselor /></Protected>} />
        <Route path="/services/discovery" element={<Protected isAuthenticated={isAuthenticated} user={user} isCurrentlyOnboarding={isCurrentlyOnboarding}><Discovery /></Protected>} />
        <Route path="/services/syllabus" element={<Protected isAuthenticated={isAuthenticated} user={user} isCurrentlyOnboarding={isCurrentlyOnboarding}><Syllabus /></Protected>} />
        <Route path="/services/briefing" element={<Protected isAuthenticated={isAuthenticated} user={user} isCurrentlyOnboarding={isCurrentlyOnboarding}><Briefing /></Protected>} />

        <Route path="*" element={
          <PageWrapper>
            <div style={{
              minHeight: '100vh', background: '#020202', display: 'flex', flexDirection: 'column',
              alignItems: 'center', justifyContent: 'center', color: '#fff', fontFamily: 'Inter, sans-serif'
            }}>
              <div style={{ fontSize: '6rem', fontWeight: 900, color: '#1e40af', lineHeight: 1 }}>404</div>
              <h1 style={{ fontSize: '1.5rem', fontWeight: 700, marginTop: '1rem' }}>Intelligence Node Not Found</h1>
              <p style={{ color: '#64748b', marginTop: '0.5rem', marginBottom: '2rem' }}>
                The path <code style={{ color: '#3b82f6' }}>{window.location.pathname}</code> does not exist in the matrix.
              </p>
              <button
                onClick={() => window.history.back()}
                style={{
                  background: '#1e40af', border: 'none', borderRadius: '12px',
                  padding: '12px 24px', color: '#fff', fontWeight: 700, cursor: 'pointer', marginRight: '12px'
                }}
              >
                ← Go Back
              </button>
              <button
                onClick={() => window.location.href = '/'}
                style={{
                  background: 'transparent', border: '1px solid #334155', borderRadius: '12px',
                  padding: '12px 24px', color: '#94a3b8', fontWeight: 600, cursor: 'pointer'
                }}
              >
                Home
              </button>
            </div>
          </PageWrapper>
        } />
      </Routes>
    </AnimatePresence>
  );
};

function App() {
  React.useEffect(() => {
    document.documentElement.setAttribute('data-theme', 'diamond');
  }, []);

  return (
    <ErrorBoundary>
      <div className="min-h-screen">
        <Toaster position="top-right" />
        <Suspense fallback={<GlobalLoader />}>
          <AnimatedRoutes />
        </Suspense>
      </div>
    </ErrorBoundary>
  );
}

export default App;
