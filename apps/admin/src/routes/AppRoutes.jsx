import React from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import authService from '../services/authService';

import DashboardLayout from '../components/layout/DashboardLayout';
import LoginPage from '../pages/auth/LoginPage';
import DashboardPage from '../pages/dashboard/DashboardPage';
import PagesListPage from '../pages/page-management/PagesListPage';
import PageEditorPage from '../pages/page-management/PageEditorPage';
import MediaPage from '../pages/media/MediaPage';
import SeoSettingsPage from '../pages/settings/SeoSettingsPage';
import BrandLogoPage from '../pages/settings/BrandLogoPage';
import SettingsPage from '../pages/settings/SettingsPage';
import InquiriesPage from '../pages/inquiries/InquiriesPage';
import ProjectsManagerPage from '../pages/projects/ProjectsManagerPage';
import ProjectsPageEditor from '../pages/projects/ProjectsPageEditor';
import TestimonialsAndFaqsPage from '../pages/testimonials/TestimonialsAndFaqsPage';
import NavigationMenusPage from '../pages/navigation/NavigationMenusPage';
import VersionHistoryPage from '../pages/history/VersionHistoryPage';

function ProtectedRoute({ children, permission }) {
  const location = useLocation();
  const isAuth = authService.isAuthenticated();

  if (!isAuth) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (permission && !authService.hasPermission(permission)) {
    return (
      <div className="p-12 text-center">
        <h2 className="text-xl font-bold text-slate-900">Access Restricted</h2>
        <p className="text-sm text-slate-500 mt-2">
          Your account role does not have authorization to view this module.
        </p>
      </div>
    );
  }

  return children;
}

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public Login Route */}
      <Route path="/login" element={<LoginPage />} />

      {/* Protected Admin CMS Suite */}
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="projects" element={<ProjectsManagerPage />} />

        {/* Master-Detail Website Pages CMS */}
        <Route
          path="pages"
          element={
            <ProtectedRoute permission="pages.view">
              <PagesListPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="pages/projects"
          element={
            <ProtectedRoute permission="pages.view">
              <ProjectsPageEditor />
            </ProtectedRoute>
          }
        />
        <Route path="pages/blogs" element={<Navigate to="/dashboard" replace />} />
        <Route path="pages/insights" element={<Navigate to="/dashboard" replace />} />
        <Route
          path="pages/:pageSlug"
          element={
            <ProtectedRoute permission="pages.view">
              <PagesListPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="pages/new"
          element={
            <ProtectedRoute permission="pages.create">
              <PageEditorPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="pages/:id/edit"
          element={
            <ProtectedRoute permission="pages.edit">
              <PageEditorPage />
            </ProtectedRoute>
          }
        />

        <Route path="assets" element={<Navigate to="/dashboard" replace />} />

        {/* Centralized Media Library */}
        <Route
          path="media"
          element={
            <ProtectedRoute permission="media.manage">
              <MediaPage />
            </ProtectedRoute>
          }
        />

        {/* Dedicated Centralized Website Brand Logo */}
        <Route
          path="branding"
          element={
            <ProtectedRoute permission="settings.manage">
              <BrandLogoPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="logo"
          element={
            <ProtectedRoute permission="settings.manage">
              <BrandLogoPage />
            </ProtectedRoute>
          }
        />

        {/* Global SEO Settings */}
        <Route
          path="seo"
          element={
            <ProtectedRoute permission="settings.manage">
              <SeoSettingsPage />
            </ProtectedRoute>
          }
        />

        {/* System Settings & MongoDB Status */}
        <Route
          path="settings"
          element={
            <ProtectedRoute permission="settings.manage">
              <SettingsPage />
            </ProtectedRoute>
          }
        />

        {/* Direct page shortcuts routing straight to dedicated page editors */}
        <Route path="home" element={<Navigate to="/pages/home" replace />} />
        <Route path="about-us" element={<Navigate to="/pages/about-us" replace />} />
        <Route path="services" element={<Navigate to="/pages/home" replace />} />
        <Route path="pages/services" element={<Navigate to="/pages/home" replace />} />
        {/* projects route is on line 59 — no redirect needed */}
        <Route path="companies" element={<Navigate to="/pages/other-businesses" replace />} />
        <Route path="founders" element={<Navigate to="/pages/founders" replace />} />
        <Route path="businesses" element={<Navigate to="/pages/other-businesses" replace />} />
        <Route path="other-businesses" element={<Navigate to="/pages/other-businesses" replace />} />
        <Route path="contact" element={<Navigate to="/pages/contact" replace />} />
        {/* Dedicated Testimonials & FAQs, Navigation & Version History */}
        <Route
          path="testimonials"
          element={
            <ProtectedRoute permission="pages.view">
              <TestimonialsAndFaqsPage initialTab="testimonials" />
            </ProtectedRoute>
          }
        />
        <Route
          path="faqs"
          element={
            <ProtectedRoute permission="pages.view">
              <TestimonialsAndFaqsPage initialTab="faqs" />
            </ProtectedRoute>
          }
        />
        <Route
          path="navigation"
          element={
            <ProtectedRoute permission="settings.manage">
              <NavigationMenusPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="history"
          element={
            <ProtectedRoute permission="pages.view">
              <VersionHistoryPage />
            </ProtectedRoute>
          }
        />
        <Route path="inquiries"
          element={
            <ProtectedRoute permission="pages.view">
              <InquiriesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="leads"
          element={
            <ProtectedRoute permission="pages.view">
              <InquiriesPage />
            </ProtectedRoute>
          }
        />
        <Route path="content" element={<Navigate to="/pages" replace />} />
        <Route path="users" element={<Navigate to="/dashboard" replace />} />
        <Route path="logs" element={<Navigate to="/dashboard" replace />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
