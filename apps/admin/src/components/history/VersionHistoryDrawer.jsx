import React, { useState } from 'react';
import {
  History,
  X,
  GitBranch,
  RotateCcw,
  CheckCircle2,
  FileCheck,
  Calendar,
  Layers,
  ArrowRight,
  Filter,
  Eye,
  Sparkles,
  ChevronRight,
  Split,
  Undo2,
  Clock,
  ShieldAlert,
} from 'lucide-react';

export default function VersionHistoryDrawer({
  isOpen,
  onClose,
  page,
  versions = [],
  loading = false,
  onCompare,
  onRestoreVersion,
  onRestoreSection,
}) {
  const [filterType, setFilterType] = useState('all'); // 'all', 'published', 'draft', 'restored'
  const [searchFilter, setSearchFilter] = useState('');
  const [selectedSectionToRestore, setSelectedSectionToRestore] = useState({});

  if (!isOpen) return null;

  const filteredVersions = (versions || []).filter((v) => {
    if (filterType === 'published' && v.status !== 'published') return false;
    if (filterType === 'draft' && v.status !== 'draft') return false;
    if (filterType === 'restored' && !v.summary?.toLowerCase().includes('restore') && !v.summary?.toLowerCase().includes('rollback')) return false;

    if (searchFilter.trim()) {
      const q = searchFilter.toLowerCase();
      const matchSummary = (v.summary || '').toLowerCase().includes(q);
      const matchNum = `v${v.versionNumber || ''}`.includes(q);
      const matchAuthor = (v.author?.name || '').toLowerCase().includes(q);
      const matchChanges = (v.changes || []).some((c) =>
        (c.field || '').toLowerCase().includes(q) ||
        (c.details || '').toLowerCase().includes(q) ||
        (c.sectionId || '').toLowerCase().includes(q)
      );
      if (!matchSummary && !matchNum && !matchAuthor && !matchChanges) return false;
    }
    return true;
  });

  const formatDate = (dateStr) => {
    if (!dateStr) return 'Just now';
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden flex justify-end animate-fade-in">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Slide-over panel */}
      <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col h-full z-10">
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/70 dark:bg-slate-950/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/80 border border-indigo-200 dark:border-indigo-800/80 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
              <History className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-slate-900 dark:text-white">Version History</h2>
                <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-indigo-100 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300">
                  {versions?.length || 0} Saved
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {page?.title || 'Current Page'} • Compare snapshots & rollback with zero data loss
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filters & Search Toolbar */}
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
          <div className="flex items-center justify-between gap-3">
            {/* Filter Tabs */}
            <div className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl">
              {[
                { id: 'all', label: 'All Versions' },
                { id: 'published', label: 'Published' },
                { id: 'draft', label: 'Drafts' },
                { id: 'restored', label: 'Rollbacks' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilterType(tab.id)}
                  className={`px-3 py-1 text-xs font-semibold rounded-lg transition-colors ${
                    filterType === tab.id
                      ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Total items badge */}
            <span className="text-xs text-slate-400">
              Showing {filteredVersions.length} of {versions.length}
            </span>
          </div>

          {/* Search box */}
          <div className="relative">
            <input
              type="text"
              placeholder="Search versions by author, change summary, or field..."
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <Filter className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
            {searchFilter && (
              <button
                type="button"
                onClick={() => setSearchFilter('')}
                className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-xs"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Version List Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {loading ? (
            <div className="py-16 text-center text-slate-400">
              <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
              <p className="text-xs font-medium">Loading version timeline...</p>
            </div>
          ) : filteredVersions.length === 0 ? (
            <div className="py-16 text-center text-slate-400 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl p-8">
              <History className="w-10 h-10 mx-auto text-slate-300 dark:text-slate-700 mb-3" />
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">No versions match criteria</p>
              <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                Edits saved or published from the CMS editor are automatically recorded here as recoverable snapshots.
              </p>
            </div>
          ) : (
            <div className="relative pl-6 space-y-6 before:absolute before:left-3 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200 dark:before:bg-slate-800">
              {filteredVersions.map((v, index) => {
                const isLatest = index === 0;
                const isCurrentActive = isLatest;
                const sectionsInSnapshot = v.snapshot?.sections || [];

                return (
                  <div key={v.id || v._id} className="relative group">
                    {/* Timeline Node Icon */}
                    <div
                      className={`absolute -left-6 top-1.5 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                        isLatest
                          ? 'bg-emerald-500 border-emerald-200 dark:border-emerald-900 text-white shadow-xs'
                          : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-400 group-hover:border-indigo-500 group-hover:text-indigo-500'
                      }`}
                    >
                      {isLatest ? <CheckCircle2 className="w-3.5 h-3.5" /> : <GitBranch className="w-3 h-3" />}
                    </div>

                    {/* Version Card */}
                    <div className="bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-xs hover:border-slate-300 dark:hover:border-slate-700 transition-all">
                      <div className="flex items-start justify-between gap-3 mb-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-sm text-slate-900 dark:text-white">
                              Version {v.versionNumber}
                            </span>
                            {isLatest && (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60">
                                Current Active
                              </span>
                            )}
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                v.status === 'published'
                                  ? 'bg-blue-100 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300'
                                  : 'bg-amber-100 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300'
                              }`}
                            >
                              {v.status === 'published' ? 'Published' : 'Draft'}
                            </span>
                          </div>

                          <div className="flex items-center gap-2 mt-1 text-xs text-slate-400">
                            <Clock className="w-3.5 h-3.5 text-slate-400" />
                            <span>{formatDate(v.createdAt)}</span>
                            <span>•</span>
                            <span>by {v.author?.name || 'Administrator'}</span>
                          </div>
                        </div>

                        {/* Top Action Pills */}
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onCompare(v)}
                            className="px-2.5 py-1 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1.5 transition-colors"
                            title="Side-by-side Before & After comparison"
                          >
                            <Split className="w-3.5 h-3.5 text-indigo-500" />
                            Compare
                          </button>

                          {!isLatest && (
                            <button
                              type="button"
                              onClick={() => onRestoreVersion(v)}
                              className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white flex items-center gap-1.5 transition-colors shadow-xs"
                              title="Rollback entire page to this version"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                              Restore
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Summary Note */}
                      <p className="text-xs font-medium text-slate-700 dark:text-slate-200 mt-2">
                        {v.summary || 'Content revision saved'}
                      </p>

                      {/* Changes Details List */}
                      {v.changes && v.changes.length > 0 && (
                        <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800/80">
                          <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                            <Sparkles className="w-3 h-3 text-indigo-500" />
                            Changes Recorded ({v.changes.length})
                          </p>
                          <ul className="space-y-1">
                            {v.changes.slice(0, 4).map((ch, idx) => (
                              <li
                                key={idx}
                                className="text-xs text-slate-600 dark:text-slate-400 flex items-start gap-1.5"
                              >
                                <span className="inline-block w-1.5 h-1.5 rounded-full bg-indigo-400 mt-1.5 shrink-0" />
                                <span>
                                  <strong className="text-slate-700 dark:text-slate-300 font-medium">
                                    {ch.field || ch.changeType || 'Content'}:
                                  </strong>{' '}
                                  {ch.details || (ch.newValue ? `Updated to "${String(ch.newValue).slice(0, 40)}..."` : 'Modified')}
                                </span>
                              </li>
                            ))}
                            {v.changes.length > 4 && (
                              <li className="text-[11px] text-indigo-500 dark:text-indigo-400 font-medium pl-3">
                                + {v.changes.length - 4} more modifications (click Compare to view all)
                              </li>
                            )}
                          </ul>
                        </div>
                      )}

                      {/* Restore Individual Section Selector */}
                      {!isLatest && sectionsInSnapshot.length > 0 && (
                        <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3 text-xs">
                          <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                            <Layers className="w-3.5 h-3.5 text-slate-400" />
                            <span>Restore a single section:</span>
                          </div>

                          <div className="flex items-center gap-2">
                            <select
                              value={selectedSectionToRestore[v.id] || ''}
                              onChange={(e) =>
                                setSelectedSectionToRestore({
                                  ...selectedSectionToRestore,
                                  [v.id]: e.target.value,
                                })
                              }
                              className="text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 px-2 py-1 focus:ring-1 focus:ring-indigo-500"
                            >
                              <option value="">Choose section...</option>
                              {sectionsInSnapshot.map((s) => (
                                <option key={s.id} value={s.id}>
                                  {s.label || s.section_type || s.id}
                                </option>
                              ))}
                            </select>

                            <button
                              type="button"
                              disabled={!selectedSectionToRestore[v.id]}
                              onClick={() => {
                                const secId = selectedSectionToRestore[v.id];
                                if (secId) {
                                  onRestoreSection(v, secId);
                                }
                              }}
                              className="px-2 py-1 text-xs font-semibold rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-indigo-50 hover:text-indigo-600 dark:hover:bg-indigo-950/60 dark:hover:text-indigo-400 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                            >
                              Restore Section
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-emerald-500 shrink-0" />
            <span>Rollback creates an automatic backup before restoring. Zero data loss.</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 font-semibold rounded-lg bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
