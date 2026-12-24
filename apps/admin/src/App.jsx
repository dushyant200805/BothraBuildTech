import React, { useEffect } from 'react';
import { BrowserRouter } from 'react-router-dom';
import AppRoutes from './routes/AppRoutes';
import ErrorBoundary from './components/common/ErrorBoundary';
import { getApiBaseUrl } from './services/apiClient';
import { resolveImageUrl } from './utils/url';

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

  useEffect(() => {
    const applyFavicon = (url) => {
      if (!url || typeof document === 'undefined') return;
      const resolved = resolveImageUrl(url);
      let link = document.querySelector("link[rel~='icon']");
      if (!link) {
        link = document.createElement('link');
        link.rel = 'icon';
        document.head.appendChild(link);
      }
      link.removeAttribute('type');
      link.href = resolved;
    };

    const loadFavicon = async () => {
      try {
        const res = await fetch(`${getApiBaseUrl()}/public/settings`);
        const json = await res.json().catch(() => null);
        const fav = json?.data?.site_branding?.faviconUrl;
        if (fav) applyFavicon(fav);
      } catch {}
    };

    loadFavicon();
    const onUpdate = (e) => {
      const fav = e?.detail?.faviconUrl;
      if (fav) applyFavicon(fav);
      else loadFavicon();
    };
    window.addEventListener('bothra_branding_update', onUpdate);
    return () => window.removeEventListener('bothra_branding_update', onUpdate);
  }, []);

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
