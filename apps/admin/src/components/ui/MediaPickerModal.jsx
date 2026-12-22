import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, Upload, Check, Search, Image as ImageIcon, Eye, Sparkles } from 'lucide-react';
import { mediaService } from '../../services/contentService';
import { SEED_MEDIA } from '../../services/fallbackData';
import { resolveImageUrl } from '../../utils/url';
import { readCompressedImageAsDataUrl as readFileAsDataUrl } from '../../utils/imageCompression';

function getImageDimensions(dataUrl) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(`${img.naturalWidth || img.width} × ${img.naturalHeight || img.height}`);
    img.onerror = () => resolve('1920 × 1080');
    img.src = dataUrl;
  });
}

function mergeMediaLists(apiItems = [], defaultItems = SEED_MEDIA) {
  if (!Array.isArray(apiItems) || apiItems.length === 0) {
    return defaultItems;
  }
  const seenUrls = new Set();
  const seenIds = new Set();
  const merged = [];

  for (const item of apiItems) {
    if (item.id && String(item.id).startsWith('med_') && (item.url === '/city-office-skyline.jpg' || item.title === 'Uploaded Asset' || item.category === 'Uploaded')) {
      continue;
    }
    const urlKey = (item.url || item.file_url || '').toLowerCase().trim();
    const idKey = item.id || item._id ? String(item.id || item._id) : null;
    if (urlKey && !urlKey.startsWith('data:')) seenUrls.add(urlKey);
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
  const [previewItem, setPreviewItem] = useState(null);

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
    try {
      const dataUrl = await readFileAsDataUrl(file);
      const dimensions = await getImageDimensions(dataUrl);
      const title = file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ');
      const category = categoryFilter !== 'all' ? categoryFilter : 'Commercial';

      const payload = {
        title,
        url: dataUrl,
        category,
        dimensions,
        size: file.size,
        usedIn: 'Unassigned',
      };

      const res = await mediaService.uploadMedia(payload);
      setUploading(false);

      if (res && res.success && res.data) {
        const newItem = { ...res.data, url: res.data.url || dataUrl };
        const newUrl = newItem.url;
        setSearch('');
        setSelected(newUrl);
        setMediaList((prev) => [newItem, ...prev.filter((m) => m.id !== newItem.id && m.url !== newUrl)]);
      } else {
        const msg =
          res?.status === 401
            ? 'Your admin session expired. Please log out and log back in, then upload again.'
            : res?.message || 'Failed to upload image. Please try again.';
        alert(msg);
      }
    } catch (err) {
      setUploading(false);
      alert('Failed to process image upload: ' + (err.message || 'Unknown error'));
    } finally {
      if (e.target) e.target.value = '';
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
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-4 bg-slate-950/75 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-4xl max-h-[85vh] h-[660px] rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/80 dark:bg-slate-950/60 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/80 border border-indigo-200 dark:border-indigo-800/80 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
              <ImageIcon className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white leading-tight">
                  Media Library Picker
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-100 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300">
                  {itemsToDisplay.length} Assets
                </span>
              </div>
              <p className="text-[11px] text-slate-500">Select an authentic image asset or upload a new photo</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search & Upload Bar */}
        <div className="px-5 py-2.5 bg-slate-50/60 dark:bg-slate-950/40 border-b border-slate-200 dark:border-slate-800 space-y-2 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="relative flex-1">
              <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                placeholder="Search by title, filename, usage, or category..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white outline-none focus:border-indigo-500 transition-colors"
              />
            </div>

            <label className="cursor-pointer inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-xs transition-all shrink-0">
              <Upload className="w-3.5 h-3.5" />
              <span>{uploading ? 'Uploading...' : 'Upload Asset'}</span>
              <input type="file" accept="image/*,application/pdf" onChange={handleFileUpload} className="hidden" disabled={uploading} />
            </label>
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 text-xs">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`badge-tab px-2.5 py-1 rounded-md text-[11px] font-medium whitespace-nowrap transition-colors ${
                  categoryFilter === cat
                    ? 'badge-tab-active bg-indigo-600 text-white font-semibold shadow-xs'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 hover:text-slate-900 dark:hover:bg-slate-700 dark:hover:text-white'
                }`}
              >
                {cat === 'all' ? 'All Assets' : cat}
              </button>
            ))}
          </div>
        </div>

        {/* Image Grid with Min-H-0 and Fixed Aspect Ratio Cards */}
        <div className="flex-1 min-h-0 overflow-y-auto p-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5 auto-rows-max">
          {itemsToDisplay.map((img, i) => {
            const rawUrl = img.url || img.file_url;
            const isChosen = selected === rawUrl;
            return (
              <div
                key={img.id || i}
                onClick={() => setSelected(rawUrl)}
                className={`group relative rounded-xl overflow-hidden cursor-pointer border transition-all flex flex-col bg-white dark:bg-slate-900 shadow-xs hover:shadow-md ${
                  isChosen
                    ? 'border-indigo-600 ring-2 ring-indigo-500/30 shadow-md bg-indigo-50/20 dark:bg-indigo-950/20'
                    : 'border-slate-200 dark:border-slate-800 hover:border-indigo-400'
                }`}
              >
                {/* Image Box - Fixed Aspect Ratio, Never Squeezes */}
                <div className="relative aspect-[16/10] w-full bg-slate-100 dark:bg-slate-800 overflow-hidden shrink-0">
                  <img
                    src={resolveImageUrl(rawUrl)}
                    alt={img.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    loading="lazy"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.style.opacity = '0.4';
                    }}
                  />

                  {/* Quick preview hover button */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setPreviewItem(img);
                    }}
                    className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white gap-1 text-[11px] font-semibold"
                    title="View Full Preview"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Preview</span>
                  </button>

                  {/* Dimensions Badge */}
                  {img.dimensions && (
                    <span className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded bg-black/75 backdrop-blur-xs text-white text-[9px] font-mono leading-none pointer-events-none">
                      {img.dimensions}
                    </span>
                  )}

                  {/* Category Badge */}
                  {img.category && (
                    <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-black/65 backdrop-blur-xs text-white text-[9px] font-medium leading-none pointer-events-none">
                      {img.category}
                    </span>
                  )}

                  {/* Chosen Checkmark Badge */}
                  {isChosen && (
                    <div className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-indigo-600 text-white flex items-center justify-center shadow-md">
                      <Check className="w-3.5 h-3.5" />
                    </div>
                  )}
                </div>

                {/* Text Info */}
                <div className="p-2.5 flex flex-col justify-between flex-1 min-h-[50px] border-t border-slate-100 dark:border-slate-800/80 bg-slate-50/40 dark:bg-slate-900/40">
                  <div className="text-xs font-semibold truncate text-slate-900 dark:text-white leading-tight" title={img.title}>
                    {img.title}
                  </div>
                  {img.usedIn && (
                    <div className="text-[10px] text-slate-400 dark:text-slate-500 truncate mt-1" title={img.usedIn}>
                      {img.usedIn}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer with Selected Preview & Confirm */}
        <div className="px-5 py-2.5 bg-slate-50/80 dark:bg-slate-950/60 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5 max-w-md truncate">
            {selected && (
              <img
                src={resolveImageUrl(selected)}
                alt="Selected"
                className="w-7 h-7 rounded-md object-cover border border-slate-300 dark:border-slate-700 shrink-0"
                onError={(e) => { e.target.style.display = 'none'; }}
              />
            )}
            <div className="text-xs text-slate-500 truncate">
              Selected: <span className="font-mono text-slate-900 dark:text-white font-semibold">{selected ? selected.split('/').pop() : 'None'}</span>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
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
              className="px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-semibold shadow-xs transition-colors"
            >
              Confirm Selection
            </button>
          </div>
        </div>
      </div>

      {/* Full Image Preview Modal */}
      {previewItem && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in"
          onClick={() => setPreviewItem(null)}
        >
          <div
            className="max-w-3xl max-h-[85vh] bg-white dark:bg-slate-900 rounded-2xl overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/70 dark:bg-slate-950/60">
              <div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">{previewItem.title}</h4>
                <p className="text-xs text-slate-400 font-mono">{previewItem.url || previewItem.file_url}</p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 flex items-center justify-center overflow-auto max-h-[60vh] bg-slate-950/10">
              <img
                src={resolveImageUrl(previewItem.url || previewItem.file_url)}
                alt={previewItem.title}
                className="max-h-[55vh] max-w-full object-contain rounded-lg shadow-sm"
              />
            </div>
            <div className="px-4 py-3 bg-slate-50 dark:bg-slate-950/50 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span>Dimensions: <strong>{previewItem.dimensions || 'N/A'}</strong></span>
                <span>•</span>
                <span>Category: <strong>{previewItem.category || 'Portfolio'}</strong></span>
                <span>•</span>
                <span>Used in: <strong>{previewItem.usedIn || 'Unassigned'}</strong></span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelected(previewItem.url || previewItem.file_url);
                  setPreviewItem(null);
                }}
                className="px-3 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs"
              >
                Select This Asset
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalContent, document.body) : modalContent;
}
