import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import pagesService from '../../services/pagesService';
import SectionRenderer from '../../components/cms/SectionRenderer';
import NotFoundPage from '../not-found/NotFoundPage';

export default function DynamicCmsPage() {
  const location = useLocation();
  const navigate = useNavigate();

  const [page, setPage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const targetPath = location.pathname;

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    setError(null);

    async function fetchPage() {
      try {
        const res = await pagesService.resolvePageByPath(targetPath);

        if (!isMounted) return;

        // Check for backend redirect
        if (res.redirect && res.destination) {
          navigate(res.destination, { replace: true });
          return;
        }

        if (res.success && res.data) {
          setPage(res.data);
          // Set dynamic SEO metadata
          document.title = res.data.seo_title || `${res.data.title} | Bothra Buildtech`;
          const metaDesc = document.querySelector('meta[name="description"]');
          if (metaDesc) {
            metaDesc.setAttribute('content', res.data.seo_description || res.data.excerpt || '');
          }
        } else {
          setError('Page not found');
        }
      } catch (err) {
        if (isMounted) setError(err.message || 'Error loading page');
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    fetchPage();

    return () => { isMounted = false; };
  }, [targetPath, navigate]);

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center py-20 px-6">
        <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-sm font-medium text-slate-500 tracking-wider uppercase animate-pulse">
          Loading Content...
        </p>
      </div>
    );
  }

  if (error || !page) {
    return <NotFoundPage />;
  }

  return (
    <article className="dynamic-cms-page">
      <SectionRenderer sections={page.active_sections || page.sections || []} />
    </article>
  );
}
