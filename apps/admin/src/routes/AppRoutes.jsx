import React from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import authService from '../services/authService';

import DashboardLayout from '../components/layout/DashboardLayout';
import LoginPage from '../pages/auth/LoginPage';
import DashboardPage from '../pages/dashboard/DashboardPage';
import PagesListPage from '../pages/page-management/PagesListPage';
import PageEditorPage from '../pages/page-management/PageEditorPage';
import NavigationManagementPage from '../pages/navigation-management/NavigationManagementPage';
import ProjectsPage from '../pages/projects/ProjectsPage';
import BlogsPage from '../pages/blogs/BlogsPage';
import CompaniesPage from '../pages/companies/CompaniesPage';
import FoundersPage from '../pages/founders/FoundersPage';
import BusinessesPage from '../pages/businesses/BusinessesPage';
import TestimonialsPage from '../pages/testimonials/TestimonialsPage';
import FaqsPage from '../pages/content/FaqsPage';
import InquiriesPage from '../pages/inquiries/InquiriesPage';
import MediaPage from '../pages/media/MediaPage';
import WebsiteContentPage from '../pages/content/WebsiteContentPage';
import SeoSettingsPage from '../pages/settings/SeoSettingsPage';
import UsersPage from '../pages/users/UsersPage';
import ActivityLogsPage from '../pages/settings/ActivityLogsPage';
import SettingsPage from '../pages/settings/SettingsPage';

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

      {/* Protected Admin Suite */}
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

        {/* CMS Dynamic Pages */}
        <Route
          path="pages"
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

        {/* Navigation Menus */}
        <Route
          path="navigation"
          element={
            <ProtectedRoute permission="navigation.manage">
              <NavigationManagementPage />
            </ProtectedRoute>
          }
        />

        {/* Content Modules */}
        <Route
          path="projects"
          element={
            <ProtectedRoute permission="projects.manage">
              <ProjectsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="blogs"
          element={
            <ProtectedRoute>
              <BlogsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="companies"
          element={
            <ProtectedRoute permission="companies.manage">
              <CompaniesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="founders"
          element={
            <ProtectedRoute permission="founders.manage">
              <FoundersPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="businesses"
          element={
            <ProtectedRoute permission="businesses.manage">
              <BusinessesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="testimonials"
          element={
            <ProtectedRoute permission="testimonials.manage">
              <TestimonialsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="faqs"
          element={
            <ProtectedRoute permission="faqs.manage">
              <FaqsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="inquiries"
          element={
            <ProtectedRoute permission="inquiries.manage">
              <InquiriesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="media"
          element={
            <ProtectedRoute permission="media.manage">
              <MediaPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="content"
          element={
            <ProtectedRoute permission="content.manage">
              <WebsiteContentPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="seo"
          element={
            <ProtectedRoute permission="settings.manage">
              <SeoSettingsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="users"
          element={
            <ProtectedRoute permission="users.manage">
              <UsersPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="logs"
          element={
            <ProtectedRoute permission="logs.view">
              <ActivityLogsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="settings"
          element={
            <ProtectedRoute permission="settings.manage">
              <SettingsPage />
            </ProtectedRoute>
          }
        />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
