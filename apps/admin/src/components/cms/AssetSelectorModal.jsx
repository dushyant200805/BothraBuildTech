import React, { useState, useMemo, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  Boxes,
  Search,
  Check,
  X,
  CheckCircle2,
  ExternalLink,
  Plus,
  Layers,
  Sparkles,
  Building2,
  MessageSquareQuote,
  HelpCircle,
  Briefcase,
  Users,
  SlidersHorizontal,
} from 'lucide-react';
import { resolveImageUrl } from '../../utils/url';
import { SEED_FALLBACK } from '../../services/fallbackData';

const TYPE_ICONS = {
  slider: SlidersHorizontal,
  project: Building2,
  testimonial: MessageSquareQuote,
  faq: HelpCircle,
  service: Sparkles,
  founder: Users,
  business: Briefcase,
};

export default function AssetSelectorModal({
  isOpen,
  onClose,
  assetType = 'project',
  sectionTitle = 'Section',
  assignedIds,
  assignedAssetIds,
  onSave,
  onSaveAssignments,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState([]);
  const [allAssets, setAllAssets] = useState([]);

  useEffect(() => {
    if (!isOpen) return;
    const initial = assignedIds || assignedAssetIds || [];
    setSelectedIds(Array.isArray(initial) ? [...initial] : []);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || typeof window === 'undefined') return;
    try {
      const raw = localStorage.getItem('bothra_admin_assets') || localStorage.getItem('bothra_cms_assets');
      if (raw) {
        const parsed = JSON.parse(raw);
        setAllAssets(Array.isArray(parsed) ? parsed.filter((a) => a.type !== 'stat') : (SEED_FALLBACK.assets || []));
      } else {
        setAllAssets((SEED_FALLBACK.assets || []).filter((a) => a.type !== 'stat'));
      }
    } catch {
      setAllAssets((SEED_FALLBACK.assets || []).filter((a) => a.type !== 'stat'));
    }
  }, [isOpen]);

  const categoryAssets = useMemo(() => {
    return allAssets.filter((a) => a.type === assetType);
  }, [allAssets, assetType]);

  const filteredAssets = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return categoryAssets;
    return categoryAssets.filter(
      (a) =>
        a.title?.toLowerCase().includes(q) ||
        a.description?.toLowerCase().includes(q) ||
        a.category?.toLowerCase().includes(q)
    );
  }, [categoryAssets, searchQuery]);

  if (!isOpen) return null;

  const toggleSelect = (id) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((item) => item !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const handleSelectAll = () => {
    const allIds = categoryAssets.map((a) => a.id);
    setSelectedIds(allIds);
  };

  const handleDeselectAll = () => {
    setSelectedIds([]);
  };

  const handleSave = () => {
    const saveFn = onSave || onSaveAssignments;
    if (saveFn) {
      saveFn(selectedIds);
    }
    if (onClose) onClose();
  };

  const Icon = TYPE_ICONS[assetType] || Boxes;

  const modalContent = (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl flex flex-col max-h-[80vh] overflow-hidden">
        {/* Header */}
        <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/70 dark:bg-slate-950/60 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-indigo-50 dark:bg-indigo-950/80 border border-indigo-200 dark:border-indigo-800/80 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shrink-0">
              <Icon className="w-3.5 h-3.5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white leading-tight">
                  Assign Assets to Section
                </h3>
                <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-indigo-100 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300">
                  {sectionTitle}
                </span>
              </div>
              <p className="text-[10px] text-slate-500 dark:text-slate-400">
                Select items from the Central Assets library.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Toolbar & Search */}
        <div className="px-4 py-2 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between gap-3 shrink-0">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-2 text-slate-400" />
            <input
              type="text"
              placeholder={`Search ${assetType}s...`}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          <div className="flex items-center gap-1.5 text-[11px] shrink-0">
            <button
              type="button"
              onClick={handleSelectAll}
              className="px-2 py-0.5 text-xs font-semibold rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200"
            >
              Select All
            </button>
            <button
              type="button"
              onClick={handleDeselectAll}
              className="px-2 py-0.5 text-xs font-semibold rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200"
            >
              Clear
            </button>
            <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 px-2 py-0.5 bg-indigo-50 dark:bg-indigo-950/50 rounded-md border border-indigo-200/50 dark:border-indigo-800/50">
              {selectedIds.length} of {categoryAssets.length} Selected
            </span>
          </div>
        </div>

        {/* Assets Checklist Body */}
        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {filteredAssets.length === 0 ? (
            <div className="py-8 text-center text-slate-400 text-xs">
              No {assetType} assets match your search.
            </div>
          ) : (
            filteredAssets.map((asset) => {
              const isSelected = selectedIds.includes(asset.id);
              const isLive = asset.isActive !== false;

              return (
                <div
                  key={asset.id}
                  onClick={() => toggleSelect(asset.id)}
                  className={`p-2.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-2.5 ${
                    isSelected
                      ? 'bg-indigo-50/70 dark:bg-indigo-950/40 border-indigo-400 dark:border-indigo-600 shadow-xs'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className={`w-4 h-4 rounded border flex items-center justify-center transition-colors shrink-0 ${
                        isSelected
                          ? 'bg-indigo-600 border-indigo-600 text-white'
                          : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950'
                      }`}
                    >
                      {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                    </div>

                    {asset.image && (
                      <div className="w-11 h-8 rounded overflow-hidden bg-slate-800 shrink-0 border border-slate-200 dark:border-slate-700">
                        <img
                          src={resolveImageUrl(asset.image)}
                          alt={asset.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}

                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <h4 className="text-xs font-bold text-slate-900 dark:text-white truncate">
                          {asset.title}
                        </h4>
                        <span className="text-[9px] font-mono px-1 py-0.2 rounded bg-slate-100 dark:bg-slate-800 text-slate-500">
                          {asset.category || asset.type}
                        </span>
                        {!isLive && (
                          <span className="text-[9px] px-1 py-0.2 rounded bg-amber-100 text-amber-700 font-bold">
                            Inactive
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate max-w-md">
                        {asset.description || (asset.data?.content || asset.data?.answer || '')}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`text-[9px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                      isSelected
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                    }`}
                  >
                    {isSelected ? 'Assigned' : 'Add'}
                  </span>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-2 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 flex items-center justify-between shrink-0">
          <p className="text-[10px] text-slate-400">
            Assigned assets will render in the order shown in section editor.
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="px-3.5 py-1.5 text-xs font-bold rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white shadow-xs transition-colors"
            >
              Save Assignments ({selectedIds.length})
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalContent, document.body) : modalContent;
}
