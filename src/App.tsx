import { Suspense, lazy, useEffect, useState } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { CVModal } from './components/CVModal';
import { FloatingNavigation } from './components/FloatingNavigation';
import { LoadingScreen, allSettledWithProgress } from './components/LoadingScreen';
import Home from './pages/Home';

// CMS guard
import ProtectedRoute from './cms/components/ProtectedRoute';
import { CMSStorage, type AboutData } from './cms/apiStorage';
import {
  EDUCATION_LIST,
  EXPERIENCES,
  mapCMSEducationToView,
  mapCMSExperienceToView,
} from './data/portfolioData';
import apiService from './services/api';
import type { Education, Experience } from './types/portfolio';
import { sortByLatestEndDate } from './utils/dateFormat';

// Code-split public subpages and CMS routes so initial landing bundle stays lean
const PortfolioPage = lazy(() => import('./pages/PortfolioPage'));
const PortfolioDetail = lazy(() => import('./pages/PortfolioDetail'));
const BlogPage = lazy(() => import('./pages/BlogPage'));
const BlogDetail = lazy(() => import('./pages/BlogDetail'));
const DesignSystemPage = lazy(() => import('./pages/DesignSystemPage'));

const Login = lazy(() => import('./cms/pages/Login'));
const Dashboard = lazy(() => import('./cms/pages/Dashboard'));
const BlogManagement = lazy(() => import('./cms/pages/BlogManagement'));
const AITest = lazy(() => import('./cms/pages/AITest'));
const ExperienceManagement = lazy(() => import('./cms/pages/ExperienceManagement'));
const TechToolsManagement = lazy(() => import('./cms/pages/TechToolsManagement'));
const RolesManagement = lazy(() => import('./cms/pages/RolesManagement'));
const EducationManagement = lazy(() => import('./cms/pages/EducationManagement'));
const PortfolioManagement = lazy(() => import('./cms/pages/PortfolioManagement'));
const AboutManagement = lazy(() => import('./cms/pages/AboutManagement'));
const ContactEntries = lazy(() => import('./cms/pages/ContactEntries'));
const WorkProcessManagement = lazy(() => import('./cms/pages/WorkProcessManagement'));
const SocialLinksManagement = lazy(() => import('./cms/pages/SocialLinksManagement'));

function RouteSuspenseFallback({ isCMSRoute }: { isCMSRoute: boolean }) {
  if (isCMSRoute) {
    return (
      <div
        data-theme="light"
        className="flex min-h-screen items-center justify-center bg-gray-50 text-sm text-gray-600"
        role="status"
        aria-live="polite"
      >
        Loading CMS...
      </div>
    );
  }
  return <div className="min-h-screen bg-white" aria-busy="true" />;
}

function getPageTitle(pathname: string): string {
  if (pathname.startsWith('/cms')) return "Valen's Portfolio CMS";
  if (pathname.startsWith('/portfolio/')) return 'Case Study | Valentino Jehaut';
  if (pathname.startsWith('/portfolio')) return 'Portfolio | Valentino Jehaut';
  if (pathname.startsWith('/blogs') || pathname.startsWith('/blog'))
    return 'Journal | Valentino Jehaut';
  if (pathname.startsWith('/design-system')) return 'Design System | Valentino Jehaut';
  return 'Valentino Jehaut — Digital Product Designer & Full-Stack Engineer';
}

function App() {
  const location = useLocation();
  const isCMSRoute = location.pathname.startsWith('/cms');

  const cachedAbout =
    !isCMSRoute && typeof CMSStorage.peekCachedAbout === 'function'
      ? CMSStorage.peekCachedAbout()
      : null;
  const cachedEduRaw =
    !isCMSRoute && typeof CMSStorage.peekCachedEducation === 'function'
      ? CMSStorage.peekCachedEducation()
      : null;
  const cachedExpRaw =
    !isCMSRoute && typeof CMSStorage.peekCachedExperiences === 'function'
      ? CMSStorage.peekCachedExperiences(true)
      : null;

  const hasWarmCVContext = Boolean(cachedAbout && cachedEduRaw && cachedExpRaw);

  const [cvModalOpen, setCvModalOpen] = useState(false);
  const [initialLoading, setInitialLoading] = useState(!isCMSRoute && !hasWarmCVContext);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [aboutData, setAboutData] = useState<AboutData | null>(cachedAbout);
  const [experiences, setExperiences] = useState<Experience[]>(() =>
    cachedExpRaw && cachedExpRaw.length > 0
      ? sortByLatestEndDate(cachedExpRaw.map(mapCMSExperienceToView))
      : [],
  );
  const [educationList, setEducationList] = useState<Education[]>(() =>
    cachedEduRaw && cachedEduRaw.length > 0
      ? sortByLatestEndDate(cachedEduRaw.map(mapCMSEducationToView))
      : [],
  );

  useEffect(() => {
    document.title = getPageTitle(location.pathname);
  }, [location.pathname]);

  useEffect(() => {
    if (isCMSRoute) {
      setInitialLoading(false);
      return;
    }
    let active = true;
    setLoadingProgress(0);

    async function loadCVContext() {
      try {
        const [aboutRes, eduRes, expRes] = await allSettledWithProgress(
          [
            CMSStorage.getAbout(),
            CMSStorage.getEducation(),
            apiService.getExperiences(true),
          ] as const,
          (pct) => {
            if (active) setLoadingProgress(pct);
          },
        );
        if (!active) return;

        if (aboutRes.status === 'fulfilled' && aboutRes.value) {
          setAboutData(aboutRes.value);
        }
        if (eduRes.status === 'fulfilled' && Array.isArray(eduRes.value) && eduRes.value.length > 0) {
          setEducationList(sortByLatestEndDate(eduRes.value.map(mapCMSEducationToView)));
        } else {
          setEducationList(sortByLatestEndDate(EDUCATION_LIST));
        }
        if (
          expRes.status === 'fulfilled' &&
          expRes.value?.success &&
          Array.isArray(expRes.value.data) &&
          expRes.value.data.length > 0
        ) {
          setExperiences(sortByLatestEndDate(expRes.value.data.map(mapCMSExperienceToView)));
        } else {
          setExperiences(sortByLatestEndDate(EXPERIENCES));
        }
      } catch {
        if (!active) return;
        setEducationList(sortByLatestEndDate(EDUCATION_LIST));
        setExperiences(sortByLatestEndDate(EXPERIENCES));
      } finally {
        if (active) {
          setInitialLoading(false);
        }
      }
    }

    loadCVContext();
    return () => {
      active = false;
    };
  }, [isCMSRoute]);

  return (
    <>
      <Suspense fallback={<RouteSuspenseFallback isCMSRoute={isCMSRoute} />}>
        <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Home onOpenCVModal={() => setCvModalOpen(true)} />} />
        <Route path="/portfolio" element={<PortfolioPage />} />
        <Route path="/portfolio/:id" element={<PortfolioDetail />} />
        <Route path="/blogs" element={<BlogPage />} />
        <Route path="/blog" element={<Navigate to="/blogs" replace />} />
        <Route path="/blogs/:id" element={<BlogDetail />} />
        <Route path="/blog/:id" element={<BlogDetail />} />
        <Route
          path="/design-system"
          element={<DesignSystemPage onOpenCVModal={() => setCvModalOpen(true)} />}
        />

        {/* CMS Routes */}
        <Route path="/cms/login" element={<Login />} />
        <Route
          path="/cms/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/cms/blogs"
          element={
            <ProtectedRoute>
              <BlogManagement />
            </ProtectedRoute>
          }
        />
        <Route
          path="/cms/ai-test"
          element={
            <ProtectedRoute>
              <AITest />
            </ProtectedRoute>
          }
        />
        <Route
          path="/cms/experiences"
          element={
            <ProtectedRoute>
              <ExperienceManagement />
            </ProtectedRoute>
          }
        />
        <Route
          path="/cms/tech-tools"
          element={
            <ProtectedRoute>
              <TechToolsManagement />
            </ProtectedRoute>
          }
        />
        <Route
          path="/cms/roles"
          element={
            <ProtectedRoute>
              <RolesManagement />
            </ProtectedRoute>
          }
        />
        <Route
          path="/cms/education"
          element={
            <ProtectedRoute>
              <EducationManagement />
            </ProtectedRoute>
          }
        />
        <Route
          path="/cms/portfolios"
          element={
            <ProtectedRoute>
              <PortfolioManagement />
            </ProtectedRoute>
          }
        />
        <Route
          path="/cms/about"
          element={
            <ProtectedRoute>
              <AboutManagement />
            </ProtectedRoute>
          }
        />
        <Route
          path="/cms/contacts"
          element={
            <ProtectedRoute>
              <ContactEntries />
            </ProtectedRoute>
          }
        />
        <Route
          path="/cms/work-process"
          element={
            <ProtectedRoute>
              <WorkProcessManagement />
            </ProtectedRoute>
          }
        />
        <Route
          path="/cms/social-links"
          element={
            <ProtectedRoute>
              <SocialLinksManagement />
            </ProtectedRoute>
          }
        />
        </Routes>
      </Suspense>

      {!isCMSRoute && (
        <>
          <LoadingScreen isLoading={initialLoading} progress={loadingProgress} />
          <FloatingNavigation onOpenCVModal={() => setCvModalOpen(true)} />
          <CVModal
            isOpen={cvModalOpen}
            onClose={() => setCvModalOpen(false)}
            experiences={experiences}
            educationList={educationList}
            cvURL={aboutData?.cvURL}
            fullName={aboutData?.fullName}
            resumeSummary={aboutData?.resumeSummary}
            email={aboutData?.email}
            isLoading={initialLoading}
          />
        </>
      )}
    </>
  );
}

export default App;
