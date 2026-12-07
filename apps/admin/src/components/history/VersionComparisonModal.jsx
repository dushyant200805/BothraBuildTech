import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  RotateCcw,
  GitCompare,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Image as ImageIcon,
  Layers,
  Globe,
} from 'lucide-react';
import { resolveImageUrl } from '../../utils/url';

export default function VersionComparisonModal({
  isOpen,
  onClose,
  version,
  currentPage,
  onRestore,
}) {
  const [filterChangedOnly, setFilterChangedOnly] = useState(true);

  if (!isOpen || !version || !version.snapshot) return null;

  const pastPage = version.snapshot;
  const activePage = currentPage || {};

  // Collect all section keys across both versions
  const pastSections = pastPage.sections || [];
  const activeSections = activePage.sections || [];

  const allSectionIds = Array.from(
    new Set([
      ...pastSections.map((s) => s.id || s.section_type),
      ...activeSections.map((s) => s.id || s.section_type),
    ])
  );

  const sectionDiffs = allSectionIds.map((id) => {
    const past = pastSections.find((s) => s.id === id || s.section_type === id);
    const curr = activeSections.find((s) => s.id === id || s.section_type === id);

    const isDeleted = !curr && !!past;
    const isAdded = !past && !!curr;

    const pastData = past?.section_data || past?.data || {};
    const currData = curr?.section_data || curr?.data || {};

    const headingChanged = (pastData.heading || pastData.title) !== (currData.heading || currData.title);
    const subheadingChanged = (pastData.subheading || pastData.eyebrow) !== (currData.subheading || currData.eyebrow);
    const descChanged = (pastData.description || pastData.content) !== (currData.description || currData.content);
    const imgChanged = (pastData.backgroundImage || pastData.imageUrl || pastData.image) !== (currData.backgroundImage || currData.imageUrl || currData.image);
    const btnChanged = (pastData.buttonLabel || pastData.primaryBtnLabel) !== (currData.buttonLabel || currData.primaryBtnLabel) ||
                       (pastData.buttonUrl || pastData.primaryBtnUrl) !== (currData.buttonUrl || currData.primaryBtnUrl);
    const orderChanged = past?.display_order !== curr?.display_order;
    const visibilityChanged = past?.is_enabled !== curr?.is_enabled;

    const isModified = !isDeleted && !isAdded && (
      headingChanged || subheadingChanged || descChanged || imgChanged || btnChanged || orderChanged || visibilityChanged
    );

    return {
      id,
      label: curr?.label || past?.label || id,
      type: curr?.section_type || past?.section_type || 'section',
      isDeleted,
      isAdded,
      isModified,
      isUnchanged: !isDeleted && !isAdded && !isModified,
      past,
      curr,
      pastData,
      currData,
      changes: {
        headingChanged,
        subheadingChanged,
        descChanged,
        imgChanged,
        btnChanged,
        orderChanged,
        visibilityChanged,
      },
    };
  });

  const displayedSections = filterChangedOnly
    ? sectionDiffs.filter((s) => !s.isUnchanged)
    : sectionDiffs;

  const modalContent = (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-5xl max-h-[85vh] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/60 dark:bg-slate-950/40 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-amber-400 flex items-center justify-center shrink-0">
              <GitCompare className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white leading-tight">
                  Visual Comparison: {activePage.title || pastPage.title}
                </h3>
                <span className="text-[10px] px-2 py-0.2 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-amber-300 font-semibold">
                  v{version.versionNumber} vs Current
                </span>
              </div>
              <p className="text-[10px] text-slate-500">
                Snapshot: {new Date(version.createdAt).toLocaleString()} • Differences before rolling back
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={filterChangedOnly}
                onChange={(e) => setFilterChangedOnly(e.target.checked)}
                className="w-4 h-4 text-indigo-600 rounded"
              />
              <span>Show Changes Only</span>
            </label>

            <button
              type="button"
              onClick={onClose}
              className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Comparison Column Labels */}
        <div className="grid grid-cols-2 px-6 py-2.5 bg-slate-100 dark:bg-slate-950/80 border-b border-slate-200 dark:border-slate-800 text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
            <span>BEFORE (Version {version.versionNumber} — {new Date(version.createdAt).toLocaleDateString()})</span>
          </div>
          <div className="flex items-center gap-2 border-l border-slate-200 dark:border-slate-800 pl-4">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            <span>AFTER (Current Active Website Version)</span>
          </div>
        </div>

        {/* Diff Scroll Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 divide-y divide-slate-100 dark:divide-slate-800/80">
          {/* SEO Differences Banner */}
          <div className="pt-2 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <Globe className="w-4 h-4 text-indigo-500" />
              <span>Page Metadata & SEO Settings</span>
            </h4>
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div className="p-3 rounded-lg bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200/60 dark:border-amber-800/40">
                <span className="font-semibold text-slate-500 block mb-1">Meta Title:</span>
                <p className="font-medium text-slate-900 dark:text-white">
                  {pastPage.seo?.title || pastPage.seo_title || '(Empty)'}
                </p>
                <span className="font-semibold text-slate-500 block mt-2 mb-1">Meta Description:</span>
                <p className="text-slate-600 dark:text-slate-300">
                  {pastPage.seo?.description || pastPage.seo_description || '(Empty)'}
                </p>
              </div>

              <div className="p-3 rounded-lg bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200/60 dark:border-emerald-800/40">
                <span className="font-semibold text-slate-500 block mb-1">Meta Title:</span>
                <p className="font-medium text-slate-900 dark:text-white">
                  {activePage.seo?.title || activePage.seo_title || '(Empty)'}
                </p>
                <span className="font-semibold text-slate-500 block mt-2 mb-1">Meta Description:</span>
                <p className="text-slate-600 dark:text-slate-300">
                  {activePage.seo?.description || activePage.seo_description || '(Empty)'}
                </p>
              </div>
            </div>
          </div>

          {/* Section Diffs */}
          <div className="pt-6 space-y-6">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-indigo-500" />
              <span>Section Diffs ({displayedSections.length} {filterChangedOnly ? 'Changed' : 'Total'} Sections)</span>
            </h4>

            {displayedSections.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-400">
                No section differences found between these two versions.
              </div>
            ) : (
              displayedSections.map((diff) => {
                const pastImg = diff.pastData.backgroundImage || diff.pastData.imageUrl || diff.pastData.image;
                const currImg = diff.currData.backgroundImage || diff.currData.imageUrl || diff.currData.image;

                return (
                  <div key={diff.id} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
                    {/* Diff Header */}
                    <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-bold uppercase text-indigo-600 dark:text-amber-400">
                          {diff.type}
                        </span>
                        <span className="text-xs font-bold text-slate-900 dark:text-white">
                          {diff.label}
                        </span>
                      </div>

                      {diff.isAdded && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
                          + Added in Current
                        </span>
                      )}
                      {diff.isDeleted && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300">
                          - Deleted in Current
                        </span>
                      )}
                      {diff.isModified && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300">
                          ~ Modified Content
                        </span>
                      )}
                      {diff.isUnchanged && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500">
                          Unchanged
                        </span>
                      )}
                    </div>

                    {/* Side-by-Side Section Details */}
                    <div className="grid grid-cols-2 gap-4 text-xs">
                      {/* Left: Past Version */}
                      <div className={`p-3 rounded-lg space-y-2 ${diff.isDeleted ? 'bg-rose-50/50 dark:bg-rose-950/20 border border-rose-200/50' : 'bg-slate-50 dark:bg-slate-950/50'}`}>
                        {diff.past ? (
                          <>
                            <div>
                              <span className="text-[10px] font-bold uppercase text-slate-400">Heading</span>
                              <p className={`font-semibold ${diff.changes.headingChanged ? 'text-amber-700 dark:text-amber-400' : 'text-slate-900 dark:text-white'}`}>
                                {diff.pastData.heading || diff.pastData.title || '(None)'}
                              </p>
                            </div>

                            {(diff.pastData.subheading || diff.pastData.eyebrow) && (
                              <div>
                                <span className="text-[10px] font-bold uppercase text-slate-400">Subheading / Eyebrow</span>
                                <p className="text-slate-600 dark:text-slate-300">
                                  {diff.pastData.subheading || diff.pastData.eyebrow}
                                </p>
                              </div>
                            )}

                            <div>
                              <span className="text-[10px] font-bold uppercase text-slate-400">Description Copy</span>
                              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                                {diff.pastData.description || diff.pastData.content || '(None)'}
                              </p>
                            </div>

                            {/* Image Preview */}
                            {pastImg && (
                              <div>
                                <span className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Image Asset</span>
                                <div className="flex items-center gap-2">
                                  <div className="w-16 h-10 rounded overflow-hidden bg-slate-200 flex-shrink-0">
                                    <img src={resolveImageUrl(pastImg)} alt="Past asset" className="w-full h-full object-cover" />
                                  </div>
                                  <span className="font-mono text-[11px] text-slate-600 dark:text-slate-400 truncate">
                                    {pastImg}
                                  </span>
                                </div>
                              </div>
                            )}

                            {/* Buttons */}
                            {(diff.pastData.buttonLabel || diff.pastData.primaryBtnLabel) && (
                              <div>
                                <span className="text-[10px] font-bold uppercase text-slate-400">Button</span>
                                <p className="font-medium text-slate-700 dark:text-slate-300">
                                  "{diff.pastData.buttonLabel || diff.pastData.primaryBtnLabel}" → {diff.pastData.buttonUrl || diff.pastData.primaryBtnUrl}
                                </p>
                              </div>
                            )}
                          </>
                        ) : (
                          <div className="text-slate-400 italic py-4">Section did not exist in Version {version.versionNumber}</div>
                        )}
                      </div>

                      {/* Right: Current Active Version */}
                      <div className={`p-3 rounded-lg space-y-2 ${diff.isAdded ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200/50' : 'bg-slate-50 dark:bg-slate-950/50'}`}>
                        {diff.curr ? (
                          <>
                            <div>
                              <span className="text-[10px] font-bold uppercase text-slate-400">Heading</span>
                              <p className={`font-semibold ${diff.changes.headingChanged ? 'text-emerald-700 dark:text-emerald-400 font-bold' : 'text-slate-900 dark:text-white'}`}>
                                {diff.currData.heading || diff.currData.title || '(None)'}
                              </p>
                            </div>

                            {(diff.currData.subheading || diff.currData.eyebrow) && (
                              <div>
                                <span className="text-[10px] font-bold uppercase text-slate-400">Subheading / Eyebrow</span>
                                <p className="text-slate-600 dark:text-slate-300">
                                  {diff.currData.subheading || diff.currData.eyebrow}
                                </p>
                              </div>
                            )}

                            <div>
                              <span className="text-[10px] font-bold uppercase text-slate-400">Description Copy</span>
                              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                                {diff.currData.description || diff.currData.content || '(None)'}
                              </p>
                            </div>

                            {/* Image Preview */}
                            {currImg && (
                              <div>
                                <span className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Image Asset</span>
                                <div className="flex items-center gap-2">
                                  <div className="w-16 h-10 rounded overflow-hidden bg-slate-200 flex-shrink-0">
                                    <img src={resolveImageUrl(currImg)} alt="Current asset" className="w-full h-full object-cover" />
                                  </div>
                                  <span className="font-mono text-[11px] text-slate-600 dark:text-slate-400 truncate">
                                    {currImg}
                                  </span>
                                </div>
                              </div>
                            )}

                            {/* Buttons */}
                            {(diff.currData.buttonLabel || diff.currData.primaryBtnLabel) && (
                              <div>
                                <span className="text-[10px] font-bold uppercase text-slate-400">Button</span>
                                <p className="font-medium text-slate-700 dark:text-slate-300">
                                  "{diff.currData.buttonLabel || diff.currData.primaryBtnLabel}" → {diff.currData.buttonUrl || diff.currData.primaryBtnUrl}
                                </p>
                              </div>
                            )}
                          </>
                        ) : (
                          <div className="text-rose-500 italic py-4">Section was deleted in Current Version</div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 dark:bg-slate-950/60 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <span className="text-xs text-slate-500">
            Version {version.versionNumber} snapshot has {pastSections.length} sections.
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800"
            >
              Close Comparison
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onRestore(version);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold shadow-xs transition-all"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Restore This Version (v{version.versionNumber})</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalContent, document.body) : modalContent;
}
