import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, Upload, Check, Search, Image as ImageIcon } from 'lucide-react';
import { mediaService } from '../../services/contentService';
import { SEED_MEDIA } from '../../services/fallbackData';
import { resolveImageUrl } from '../../utils/url';

function mergeMediaLists(apiItems = [], defaultItems = SEED_MEDIA) {
  if (!Array.isArray(apiItems) || apiItems.length === 0) {
    return defaultItems;
  }
  const seenUrls = new Set();
  const seenIds = new Set();
  const merged = [];

  for (const item of apiItems) {
    const urlKey = (item.url || item.file_url || '').toLowerCase().trim();
    const idKey = item.id || item._id ? String(item.id || item._id) : null;
    if (urlKey) seenUrls.add(urlKey);
    if (idKey) seenIds.add(idKey);
    merged.push(item);
  }

  for (const def of defaultItems) {
    const urlKey = (def.url || def.file_url || '').toLowerCase().trim();
    const idKey = def.id ? String(def.id) : null;
    if ((!urlKey || !seenUrls.has(urlKey)) && (!idKey || !seenIds.has(idKey))) {
      merged.push(def);
    }
  }

  return merged;
}

export default function MediaPickerModal({ isOpen, onClose, onSelect, currentUrl = '' }) {
  const [selected, setSelected] = useState(currentUrl);
  const [mediaList, setMediaList] = useState([]);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    setSelected(currentUrl);
    if (isOpen) {
      loadMedia();
    }
  }, [isOpen, currentUrl]);

  const loadMedia = async () => {
    try {
      const res = await mediaService.getMedia();
      if (res && res.success && Array.isArray(res.data) && res.data.length > 0) {
        setMediaList(mergeMediaLists(res.data, SEED_MEDIA));
      } else {
        setMediaList(SEED_MEDIA);
      }
    } catch {
      setMediaList(SEED_MEDIA);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const fd = new FormData();
    fd.append('file', file);
    fd.append('title', file.name);

    const res = await mediaService.uploadMedia(fd);
    setUploading(false);

    if (res && res.success && res.data) {
      const newUrl = res.data.url || res.data.file_url;
      setSelected(newUrl);
      loadMedia();
    }
  };

  const allMedia = mediaList.length > 0 ? mediaList : SEED_MEDIA;

  const itemsToDisplay = allMedia.filter((img) => {
    const term = search.toLowerCase().trim();
    const title = (img.title || img.name || img.original_name || '').toLowerCase();
    const rawUrl = (img.url || img.file_url || '').toLowerCase();
    const usedIn = (img.usedIn || '').toLowerCase();
    const cat = (img.category || '').toLowerCase();

    const matchesSearch =
      !term ||
      title.includes(term) ||
      rawUrl.includes(term) ||
      usedIn.includes(term) ||
      cat.includes(term);

    const matchesCategory =
      categoryFilter === 'all' ||
      cat === categoryFilter.toLowerCase() ||
      (categoryFilter.toLowerCase() === 'commercial' && cat === 'corporate') ||
      (categoryFilter.toLowerCase() === 'residential' && cat === 'heritage');

    return matchesSearch && matchesCategory;
  });

  const categories = ['all', 'Commercial', 'Residential', 'Leadership', 'Institutional', 'Enterprises'];

  if (!isOpen) return null;

  const modalContent = (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-3xl max-h-[80vh] h-[480px] rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/70 dark:bg-slate-950/60 shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
              <ImageIcon className="w-3.5 h-3.5" />
            </div>
            <div>
              <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white leading-tight">
                Media Library Picker
              </h3>
              <p className="text-[10px] text-slate-500">Select an existing asset or upload a new photo</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search & Upload Bar */}
        <div className="px-4 py-2 bg-slate-50/80 dark:bg-slate-950/40 border-b border-slate-200 dark:border-slate-800 space-y-1.5 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="relative flex-1">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-2 text-slate-400" />
              <input
                type="text"
                placeholder="Search by title, filename, or usage..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white outline-none focus:border-indigo-500"
              />
            </div>

            <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-xs transition-all shrink-0">
              <Upload className="w-3 h-3" />
              <span>{uploading ? 'Uploading...' : 'Upload'}</span>
              <input type="file" accept="image/*,application/pdf" onChange={handleFileUpload} className="hidden" disabled={uploading} />
            </label>
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center gap-1 overflow-x-auto pb-0.5 text-[10px]">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-2 py-0.5 rounded-md font-medium whitespace-nowrap transition-colors ${
                  categoryFilter === cat
                    ? 'bg-indigo-600 text-white font-semibold'
                    : 'bg-slate-200/80 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                {cat === 'all' ? 'All Assets' : cat}
              </button>
            ))}
          </div>
        </div>

        {/* Image Grid */}
        <div className="flex-1 overflow-y-auto p-3 grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-2.5">
          {itemsToDisplay.map((img, i) => {
            const rawUrl = img.url || img.file_url;
            const isChosen = selected === rawUrl;
            return (
              <div
                key={img.id || i}
                onClick={() => setSelected(rawUrl)}
                className={`group relative rounded-lg overflow-hidden cursor-pointer border transition-all flex flex-col justify-between ${
                  isChosen
                    ? 'border-indigo-600 ring-2 ring-indigo-500/25 shadow-xs bg-indigo-50/20 dark:bg-indigo-950/20'
                    : 'border-slate-200 dark:border-slate-800 hover:border-indigo-400 bg-white dark:bg-slate-900'
                }`}
              >
                <div className="h-20 w-full bg-slate-100 dark:bg-slate-800 relative overflow-hidden">
                  <img
                    src={resolveImageUrl(rawUrl)}
                    alt={img.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                    loading="lazy"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = '/city-office-skyline.jpg';
                    }}
                  />
                  {img.dimensions && (
                    <span className="absolute bottom-1 right-1 px-1 py-0.2 rounded bg-black/70 text-white text-[8px] font-mono leading-none">
                      {img.dimensions}
                    </span>
                  )}
                </div>
                <div className="p-1.5 border-t border-slate-100 dark:border-slate-800/80">
                  <div className="text-[10px] font-semibold truncate text-slate-900 dark:text-white leading-tight">
                    {img.title}
                  </div>
                  {img.usedIn && (
                    <div className="text-[9px] text-slate-400 truncate mt-0.5">
                      {img.usedIn}
                    </div>
                  )}
                </div>
                {isChosen && (
                  <div className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center shadow-xs">
                    <Check className="w-3 h-3" />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="px-4 py-2 bg-slate-50/80 dark:bg-slate-950/60 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
          <div className="text-[11px] text-slate-500 truncate max-w-sm">
            Selected: <span className="font-mono text-slate-800 dark:text-slate-200 font-semibold">{selected ? selected.split('/').pop() : 'None'}</span>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={!selected}
              onClick={() => {
                onSelect(selected);
                onClose();
              }}
              className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-semibold shadow-xs transition-colors"
            >
              Confirm Selection
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalContent, document.body) : modalContent;
}
