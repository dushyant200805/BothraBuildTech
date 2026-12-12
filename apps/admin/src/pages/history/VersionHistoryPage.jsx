import React, { useEffect, useState } from 'react';
import { History, RotateCcw, CheckCircle2, AlertCircle } from 'lucide-react';
import pagesService from '../../services/pagesService';

export default function VersionHistoryPage() {
  const [pages, setPages] = useState([]);
  const [selectedPageId, setSelectedPageId] = useState('');
  const [versions, setVersions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [restoringId, setRestoringId] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = (type, message) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => {
    const loadPages = async () => {
      setLoading(true);
      try {
        const res = await pagesService.getPages();
        const list = res?.success && Array.isArray(res.data) ? res.data : [];
        setPages(list);
        if (list.length > 0) {
          setSelectedPageId(list[0].id || list[0]._id);
        }
      } catch {
        setPages([]);
      } finally {
        setLoading(false);
      }
    };
    loadPages();
  }, []);

  useEffect(() => {
    if (!selectedPageId) return;
    const loadVersions = async () => {
      try {
        const res = await pagesService.getPageVersions(selectedPageId);
        const list = res?.success && Array.isArray(res.data) ? res.data : [];
        setVersions(list);
      } catch {
        setVersions([]);
      }
    };
    loadVersions();
  }, [selectedPageId]);

  const handleRestore = async (versionId) => {
    if (!window.confirm('Restore this version? The page will be reverted to this snapshot.')) return;
    setRestoringId(versionId);
    try {
      const res = await pagesService.restoreVersion(selectedPageId, versionId);
      if (res && res.success === false) {
        throw new Error(res.message || 'Failed to restore version.');
      }
      showToast('success', 'Page restored to selected version.');
      const refreshed = await pagesService.getPageVersions(selectedPageId);
      if (refreshed?.success && Array.isArray(refreshed.data)) setVersions(refreshed.data);
    } catch (err) {
      showToast('error', err?.message || 'Failed to restore version.');
    } finally {
      setRestoringId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
            <History className="w-6 h-6 text-blue-600" />
            Version History &amp; Rollback
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Inspect saved snapshots across all website pages and restore any previous version.
          </p>
        </div>

        <select
          value={selectedPageId}
          onChange={(e) => setSelectedPageId(e.target.value)}
          className="px-3.5 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
        >
          {pages.map((pg) => {
            const id = pg.id || pg._id;
            return (
              <option key={id} value={id}>
                {pg.title} ({pg.path || `/${pg.slug}`})
              </option>
            );
          })}
        </select>
      </div>

      {toast && (
        <div className={`px-4 py-3 rounded-xl border text-sm font-medium flex items-center gap-2 ${
          toast.type === 'success'
            ? 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-950/30 dark:border-emerald-800 dark:text-emerald-300'
            : 'bg-rose-50 border-rose-200 text-rose-800 dark:bg-rose-950/30 dark:border-rose-800 dark:text-rose-300'
        }`}>
          {toast.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          <span>{toast.message}</span>
        </div>
      )}

      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-sm text-slate-400">Loading version history...</div>
        ) : versions.length === 0 ? (
          <div className="p-12 text-center text-sm text-slate-500">
            No version snapshots recorded for this page yet. Saving or publishing a change creates a new snapshot.
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {versions.map((ver) => {
              const id = ver.id || ver._id;
              return (
                <div key={id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/60 dark:hover:bg-slate-800/30">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300 text-xs font-bold">
                        v{ver.versionNumber || 1}
                      </span>
                      <span className="text-sm font-semibold text-slate-900 dark:text-white">
                        {ver.summary || 'Saved page snapshot'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      By {ver.author || 'Administrator'} • {ver.createdAt ? new Date(ver.createdAt).toLocaleString() : 'Recent'}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={restoringId === id}
                    onClick={() => handleRestore(id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 disabled:opacity-50 shrink-0"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{restoringId === id ? 'Restoring...' : 'Restore'}</span>
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
