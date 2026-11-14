import React, { useMemo } from 'react';
import {
  Image as ImageIcon,
  X,
  History,
  RotateCcw,
  CheckCircle2,
  Calendar,
  Layers,
  Sparkles,
  ExternalLink,
} from 'lucide-react';
import { resolveImageUrl } from '../../utils/url';
import { SEED_MEDIA } from '../../services/fallbackData';

export default function ImageHistoryModal({
  isOpen,
  onClose,
  section,
  field, // 'imageUrl' | 'backgroundImage' | 'secondaryImageUrl'
  versions = [],
  currentValue,
  onSelectHistoricalImage,
}) {
  if (!isOpen || !section) return null;

  // Extract all historical images used in this section across all versions
  const historicalImages = useMemo(() => {
    const list = [];
    const seenUrls = new Set();

    // 1. Current value if present
    if (currentValue) {
      seenUrls.add(currentValue);
    }

    // 2. Scan each version's snapshot for this section
    versions.forEach((v) => {
      const snapSec = (v.snapshot?.sections || []).find((s) => s.id === section.id || s.section_type === section.section_type);
      if (snapSec && snapSec.section_data) {
        const url = snapSec.section_data[field];
        if (url && typeof url === 'string' && !seenUrls.has(url)) {
          seenUrls.add(url);
          // Look up metadata from SEED_MEDIA if available
          const mediaMeta = SEED_MEDIA.find((m) => m.url === url) || {};
          list.push({
            url,
            versionNumber: v.versionNumber,
            date: v.createdAt,
            versionSummary: v.summary,
            title: mediaMeta.title || url.split('/').pop(),
            dimensions: mediaMeta.dimensions || 'Dynamic resolution',
            size: mediaMeta.size,
          });
        }
      }
    });

    return list;
  }, [section, field, versions, currentValue]);

  const currentMediaMeta = SEED_MEDIA.find((m) => m.url === currentValue) || {};

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl flex flex-col max-h-[85vh] overflow-hidden">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/70 dark:bg-slate-950/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/80 border border-indigo-200 dark:border-indigo-800/80 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
              <History className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Image History</h3>
                <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-indigo-100 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300">
                  {section.label || section.section_type}
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Track and restore previous images used for &ldquo;{field}&rdquo; with 1 click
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

        {/* Modal Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Currently Active Image Card */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
              Currently Active Image
            </h4>
            {currentValue ? (
              <div className="flex items-center gap-4 p-3 bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 rounded-xl">
                <div className="w-24 h-16 rounded-lg overflow-hidden bg-slate-900 shrink-0 border border-emerald-300 dark:border-emerald-700">
                  <img
                    src={resolveImageUrl(currentValue)}
                    alt="Current"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.style.display = 'none';
                    }}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                    {currentMediaMeta.title || currentValue.split('/').pop()}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                    {currentValue}
                  </p>
                  <div className="flex items-center gap-3 mt-1 text-[10px] text-slate-400">
                    <span>{currentMediaMeta.dimensions || 'Original aspect'}</span>
                    <span>•</span>
                    <span className="font-semibold text-emerald-600 dark:text-emerald-400">Live on page</span>
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-400 italic">No image currently assigned to this field.</p>
            )}
          </div>

          {/* Historical Images List */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <History className="w-3.5 h-3.5 text-indigo-500" />
                Previously Used in this Section ({historicalImages.length})
              </h4>
            </div>

            {historicalImages.length === 0 ? (
              <div className="text-center py-10 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl p-6">
                <ImageIcon className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  No historical images recorded for this section yet
                </p>
                <p className="text-[11px] text-slate-400 mt-1 max-w-sm mx-auto">
                  When you replace images across saved versions, every previous asset is preserved here so you never need to re-upload.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {historicalImages.map((item, idx) => (
                  <div
                    key={idx}
                    className="group border border-slate-200 dark:border-slate-800 rounded-xl p-3 bg-white dark:bg-slate-900 hover:border-indigo-400 dark:hover:border-indigo-600 transition-all shadow-xs flex flex-col justify-between"
                  >
                    <div>
                      <div className="w-full h-28 rounded-lg overflow-hidden bg-slate-900 relative mb-2.5">
                        <img
                          src={resolveImageUrl(item.url)}
                          alt={item.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <span className="absolute top-2 left-2 px-1.5 py-0.5 rounded text-[10px] font-bold bg-slate-950/80 text-white backdrop-blur-xs">
                          v{item.versionNumber}
                        </span>
                      </div>

                      <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                        {item.title}
                      </p>
                      <p className="text-[10px] text-slate-400 mt-0.5 truncate">
                        {item.url}
                      </p>
                      <div className="flex items-center gap-2 mt-1 text-[10px] text-slate-400">
                        <span>{item.dimensions}</span>
                        {item.date && (
                          <>
                            <span>•</span>
                            <span>{new Date(item.date).toLocaleDateString()}</span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                      <span className="text-[10px] text-slate-400 italic">
                        {item.versionSummary || `Recorded in Version ${item.versionNumber}`}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          onSelectHistoricalImage(item.url);
                          onClose();
                        }}
                        className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-indigo-50 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-600 hover:text-white dark:hover:bg-indigo-600 transition-colors flex items-center gap-1 shadow-xs"
                      >
                        <RotateCcw className="w-3 h-3" />
                        Restore Image
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 flex items-center justify-between">
          <p className="text-xs text-slate-400">
            Selecting an image replaces the current field value immediately.
          </p>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-semibold rounded-lg bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
