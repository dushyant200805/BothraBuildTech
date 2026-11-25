import { Suspense, lazy } from 'react'
import { BrowserRouter, Route, Routes, Navigate } from 'react-router-dom'
import { PageTransitionProvider } from './context/PageTransitionContext.jsx'
import SiteLayout from './components/layout/SiteLayout.jsx'
import ErrorBoundary from './components/common/ErrorBoundary.jsx'

const HomePage = lazy(() => import('./pages/HomePage.jsx'))
const AboutPage = lazy(() => import('./pages/AboutPage.jsx'))
const FoundersPage = lazy(() => import('./pages/FoundersPage.jsx'))
const ProjectsPage = lazy(() => import('./pages/ProjectsPage.jsx'))
const ProjectDetailPage = lazy(() => import('./pages/ProjectDetailPage.jsx'))
const BusinessesPage = lazy(() => import('./pages/BusinessesPage.jsx'))
const ContactPage = lazy(() => import('./pages/ContactPage.jsx'))
const BlogsPage = lazy(() => import('./pages/BlogsPage.jsx'))
const BlogDetailPage = lazy(() => import('./pages/BlogDetailPage.jsx'))
const LegalPage = lazy(() => import('./pages/LegalPage.jsx'))
const DynamicCmsPage = lazy(() => import('./pages/system/DynamicCmsPage.jsx'))
const DraftPreviewPage = lazy(() => import('./pages/system/DraftPreviewPage.jsx'))
const NotFoundPage = lazy(() => import('./pages/not-found/NotFoundPage.jsx'))

function getWebBasename() {
  if (typeof window !== 'undefined' && window.location.hostname.endsWith('github.io')) {
    const pathname = window.location.pathname;
    const segments = pathname.split('/').filter(Boolean);
    if (segments.length > 0) {
      return '/' + segments[0];
    }
  }
  return '';
}

function App() {
  const basename = getWebBasename();

  return (
    <BrowserRouter basename={basename}>
      <PageTransitionProvider>
        <SiteLayout>
          <ErrorBoundary>
            <Suspense fallback={<div className="route-loader" aria-label="Loading page" />}>
              <Routes>
              {/* Dedicated Specialized Application Pages */}
              <Route path="/" element={<HomePage />} />
              <Route path="/about-us" element={<AboutPage />} />
              <Route path="/founders" element={<FoundersPage />} />
              <Route path="/about-us/founders" element={<FoundersPage />} />
              <Route path="/projects" element={<ProjectsPage />} />
              <Route path="/projects/completed" element={<ProjectsPage initialStatus="Completed" />} />
              <Route path="/projects/ongoing" element={<ProjectsPage initialStatus="Ongoing" />} />
              <Route path="/projects/upcoming" element={<ProjectsPage initialStatus="Upcoming" />} />
              <Route path="/projects/:slug" element={<ProjectDetailPage />} />
              <Route path="/businesses" element={<BusinessesPage />} />
              <Route path="/other-businesses" element={<BusinessesPage />} />
              <Route path="/blogs" element={<BlogsPage />} />
              <Route path="/blogs/:slug" element={<BlogDetailPage />} />
              <Route path="/articles" element={<BlogsPage />} />
              <Route path="/articles/:slug" element={<BlogDetailPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/legal" element={<LegalPage kind="terms" />} />
              <Route path="/privacy-policy" element={<LegalPage kind="privacy" />} />
              <Route path="/terms-of-use" element={<LegalPage kind="terms" />} />
              <Route path="/services" element={<Navigate to="/" replace />} />

              {/* Secure Draft Preview */}
              <Route path="/preview" element={<DraftPreviewPage />} />

              {/* Dynamic CMS Page Resolver for any admin-created pages */}
              <Route path="/:slug" element={<DynamicCmsPage />} />
              <Route path="/:parentSlug/:slug" element={<DynamicCmsPage />} />

              {/* 404 Fallback */}
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </ErrorBoundary>
      </SiteLayout>
      </PageTransitionProvider>
    </BrowserRouter>
  )
}

export default App
