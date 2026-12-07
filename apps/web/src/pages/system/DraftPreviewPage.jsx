import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import pagesService from '../../services/pagesService';
import SectionRenderer from '../../components/cms/SectionRenderer';
import { Eye, ShieldAlert } from 'lucide-react';

export default function DraftPreviewPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');

  const [page, setPage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;
    if (!token) {
      setError('Preview token is required.');
      setLoading(false);
      return;
    }

    async function load() {
      const res = await pagesService.getPreview(token);
      if (mounted) {
        if (res.success && res.data) {
          setPage(res.data);
          document.title = `[PREVIEW] ${res.data.title}`;
        } else {
          setError(res.message || 'Invalid or expired preview token.');
        }
        setLoading(false);
      }
    }
    load();
    return () => { mounted = false; };
  }, [token]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-sm font-semibold text-slate-500 uppercase tracking-widest">
            Loading Draft Preview...
          </p>
        </div>
      </div>
    );
  }

  if (error || !page) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-slate-50 dark:bg-slate-900">
        <div className="max-w-md p-8 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-center shadow-xl">
          <ShieldAlert className="w-12 h-12 text-rose-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Preview Inaccessible</h2>
          <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed mb-6">{error}</p>
          <a href="/" className="inline-block px-5 py-2.5 rounded-lg bg-indigo-600 text-white font-semibold text-sm">
            Return to Homepage
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="draft-preview-wrapper">
      {/* Sticky Top Draft Warning Banner */}
      <div className="sticky top-0 z-50 bg-amber-500 text-slate-950 font-semibold px-4 py-2.5 text-xs sm:text-sm flex items-center justify-between shadow-md">
        <div className="flex items-center gap-2 mx-auto">
          <Eye className="w-4 h-4" />
          <span>
            <strong>ADMIN PREVIEW MODE:</strong> You are viewing an unpublished draft snapshot of <em>"{page.title}"</em>. This content is temporary and inaccessible to anonymous public visitors.
          </span>
        </div>
      </div>

      <article className="dynamic-cms-page">
        <SectionRenderer sections={page.sections || []} />
      </article>
    </div>
  );
}
