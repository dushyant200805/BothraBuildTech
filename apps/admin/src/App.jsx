import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import AppRoutes from './routes/AppRoutes';
import ErrorBoundary from './components/common/ErrorBoundary';

function getAdminBasename() {
  if (typeof window !== 'undefined') {
    const pathname = window.location.pathname;
    const adminIndex = pathname.indexOf('/admin');
    if (adminIndex !== -1) {
      return pathname.substring(0, adminIndex + 6);
    }
  }
  return '/';
}

export default function App() {
  const basename = getAdminBasename();

  return (
    <BrowserRouter basename={basename}>
      <div className="min-h-screen bg-slate-50 font-sans text-slate-800 antialiased selection:bg-indigo-500 selection:text-white">
        <ErrorBoundary>
          <AppRoutes />
        </ErrorBoundary>
      </div>
    </BrowserRouter>
  );
}
