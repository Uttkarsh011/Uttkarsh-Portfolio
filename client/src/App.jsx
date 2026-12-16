import { lazy, Suspense } from 'react';
import { MotionConfig } from 'framer-motion';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import GlassCard from './components/common/GlassCard';
import LoadingIndicator from './components/common/LoadingIndicator';
import PageContainer from './components/common/PageContainer';
import MainLayout from './components/layout/MainLayout';
import HomePage from './pages/HomePage';
import NotFoundPage from './pages/NotFoundPage';
import ProjectCaseStudy from './pages/ProjectCaseStudy';
import About from './sections/About';
import Contact from './sections/Contact';
import Progress from './sections/Progress';
import Projects from './sections/Projects';
import Resume from './sections/Resume';
import Skills from './sections/Skills';

// Lazy-loaded Admin routes (kept completely out of public visitor bundles)
const AdminGuard = lazy(() => import('./admin/components/AdminGuard'));
const AdminLayout = lazy(() => import('./admin/components/AdminLayout'));
const AdminLoginPage = lazy(() => import('./admin/pages/AdminLoginPage'));
const AdminDashboardPage = lazy(() => import('./admin/pages/AdminDashboardPage'));
const AdminProfilePage = lazy(() => import('./admin/pages/AdminProfilePage'));
const AdminProjectsPage = lazy(() => import('./admin/pages/AdminProjectsPage'));
const AdminSkillsPage = lazy(() => import('./admin/pages/AdminSkillsPage'));
const AdminCollectionPage = lazy(() => import('./admin/pages/AdminCollectionPage'));
const AdminLearningPage = lazy(() => import('./admin/pages/AdminLearningPage'));
const AdminResumeSettingsPage = lazy(() => import('./admin/pages/AdminResumeSettingsPage'));

function AdminRouteFallback() {
  return (
    <div className="min-h-screen bg-[var(--color-bg-main)] py-16 text-[var(--color-text-primary)] sm:py-24">
      <PageContainer size="narrow">
        <GlassCard hoverable={false} className="flex justify-center py-10">
          <LoadingIndicator size="md" label="Loading admin module" />
        </GlassCard>
      </PageContainer>
    </div>
  );
}

/**
 * Root application router and global reduced-motion configuration.
 */
export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <Routes>
          <Route element={<MainLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<About headingAs="h1" />} />
            <Route path="/skills" element={<Skills headingAs="h1" />} />
            <Route path="/projects" element={<Projects headingAs="h1" />} />
            <Route path="/projects/:slug" element={<ProjectCaseStudy />} />
            <Route path="/progress" element={<Progress headingAs="h1" />} />
            <Route path="/resume" element={<Resume headingAs="h1" />} />
            <Route path="/contact" element={<Contact headingAs="h1" />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>

          {/* Isolated Admin routes (unlinked from public navigation, noindex/nofollow enforced) */}
          <Route
            path="/admin/login"
            element={
              <div className="min-h-screen bg-[var(--color-bg-main)] text-[var(--color-text-primary)]">
                <Suspense fallback={<AdminRouteFallback />}>
                  <AdminLoginPage />
                </Suspense>
              </div>
            }
          />
          <Route
            element={
              <Suspense fallback={<AdminRouteFallback />}>
                <AdminGuard />
              </Suspense>
            }
          >
            <Route
              element={
                <Suspense fallback={<AdminRouteFallback />}>
                  <AdminLayout />
                </Suspense>
              }
            >
              <Route
                path="/admin"
                element={
                  <Suspense fallback={<AdminRouteFallback />}>
                    <AdminDashboardPage />
                  </Suspense>
                }
              />
              <Route
                path="/admin/profile"
                element={
                  <Suspense fallback={<AdminRouteFallback />}>
                    <AdminProfilePage />
                  </Suspense>
                }
              />
              <Route
                path="/admin/projects"
                element={
                  <Suspense fallback={<AdminRouteFallback />}>
                    <AdminProjectsPage />
                  </Suspense>
                }
              />
              <Route
                path="/admin/skills"
                element={
                  <Suspense fallback={<AdminRouteFallback />}>
                    <AdminSkillsPage />
                  </Suspense>
                }
              />
              <Route
                path="/admin/education"
                element={
                  <Suspense fallback={<AdminRouteFallback />}>
                    <AdminCollectionPage resourceKey="education" />
                  </Suspense>
                }
              />
              <Route
                path="/admin/certifications"
                element={
                  <Suspense fallback={<AdminRouteFallback />}>
                    <AdminCollectionPage resourceKey="certifications" />
                  </Suspense>
                }
              />
              <Route
                path="/admin/achievements"
                element={
                  <Suspense fallback={<AdminRouteFallback />}>
                    <AdminCollectionPage resourceKey="achievements" />
                  </Suspense>
                }
              />
              <Route
                path="/admin/experience"
                element={
                  <Suspense fallback={<AdminRouteFallback />}>
                    <AdminCollectionPage resourceKey="experience" />
                  </Suspense>
                }
              />
              <Route
                path="/admin/learning"
                element={
                  <Suspense fallback={<AdminRouteFallback />}>
                    <AdminLearningPage />
                  </Suspense>
                }
              />
              <Route
                path="/admin/resume"
                element={
                  <Suspense fallback={<AdminRouteFallback />}>
                    <AdminResumeSettingsPage mode="resume" />
                  </Suspense>
                }
              />
              <Route
                path="/admin/settings"
                element={
                  <Suspense fallback={<AdminRouteFallback />}>
                    <AdminResumeSettingsPage mode="settings" />
                  </Suspense>
                }
              />
              <Route path="/admin/*" element={<Navigate to="/admin" replace />} />
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </MotionConfig>
  );
}
