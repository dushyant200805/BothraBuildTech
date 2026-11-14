import React, { useState, useEffect } from 'react';
import { X, Upload, Check, Search, Image as ImageIcon } from 'lucide-react';
import { mediaService } from '../../services/contentService';
import { SEED_MEDIA } from '../../services/fallbackData';
import { resolveImageUrl } from '../../utils/url';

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
    const res = await mediaService.getMedia({ search, category: categoryFilter });
    if (res.success && res.data && res.data.length > 0) {
      setMediaList(res.data);
    } else {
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

    if (res.success && res.data) {
      const newUrl = res.data.url || res.data.file_url;
      setSelected(newUrl);
      loadMedia();
    }
  };

  const itemsToDisplay = (mediaList.length > 0 ? mediaList : SEED_MEDIA).filter((img) => {
    const term = search.toLowerCase();
    const matchesSearch =
      !term ||
      img.title?.toLowerCase().includes(term) ||
      img.url?.toLowerCase().includes(term) ||
      img.usedIn?.toLowerCase().includes(term);
    const matchesCategory =
      categoryFilter === 'all' || img.category?.toLowerCase() === categoryFilter.toLowerCase();
    return matchesSearch && matchesCategory;
  });

  const categories = ['all', 'Commercial', 'Residential', 'Leadership', 'Institutional', 'Enterprises'];

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-3xl h-[650px] rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-amber-400 flex items-center justify-center">
              <ImageIcon className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Media Library Picker</h3>
              <p className="text-xs text-slate-500">Select an existing asset or upload a new photo</p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-slate-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search & Upload Bar */}
        <div className="p-4 bg-slate-50 dark:bg-slate-950/50 border-b border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
              <input
                type="text"
                placeholder="Search by title, filename, or usage..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white outline-none focus:border-indigo-500"
              />
            </div>

            <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-sm transition-all">
              <Upload className="w-3.5 h-3.5" />
              <span>{uploading ? 'Uploading...' : 'Upload File'}</span>
              <input type="file" accept="image/*,application/pdf" onChange={handleFileUpload} className="hidden" disabled={uploading} />
            </label>
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-[11px]">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-2.5 py-1 rounded-md font-medium whitespace-nowrap transition-colors ${
                  categoryFilter === cat
                    ? 'bg-indigo-600 text-white font-semibold'
                    : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-300'
                }`}
              >
                {cat === 'all' ? 'All Assets' : cat}
              </button>
            ))}
          </div>
        </div>

        {/* Image Grid */}
        <div className="flex-1 overflow-y-auto p-6 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {itemsToDisplay.map((img, i) => {
            const rawUrl = img.url || img.file_url;
            const isChosen = selected === rawUrl;
            return (
              <div
                key={img.id || i}
                onClick={() => setSelected(rawUrl)}
                className={`group relative rounded-xl overflow-hidden cursor-pointer border-2 transition-all flex flex-col justify-between ${
                  isChosen ? 'border-indigo-600 shadow-md ring-2 ring-indigo-500/20' : 'border-slate-200 dark:border-slate-800 hover:border-indigo-400'
                }`}
              >
                <div className="h-28 w-full bg-slate-100 dark:bg-slate-800 relative overflow-hidden">
                  <img src={resolveImageUrl(rawUrl)} alt={img.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                  {img.dimensions && (
                    <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded bg-black/60 text-white text-[9px] font-mono">
                      {img.dimensions}
                    </span>
                  )}
                </div>
                <div className="p-2 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800">
                  <div className="text-[11px] font-semibold truncate text-slate-900 dark:text-white">
                    {img.title}
                  </div>
                  {img.usedIn && (
                    <div className="text-[10px] text-slate-400 truncate mt-0.5">
                      Used in: {img.usedIn}
                    </div>
                  )}
                </div>
                {isChosen && (
                  <div className="absolute top-2 right-2 w-6 h-6 rounded-full bg-indigo-600 text-white flex items-center justify-center shadow-md">
                    <Check className="w-3.5 h-3.5" />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 dark:bg-slate-950/60 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div className="text-xs text-slate-500 truncate max-w-md">
            Selected: <span className="font-mono text-slate-800 dark:text-slate-200">{selected || 'None'}</span>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-200 dark:hover:bg-slate-800"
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
              className="px-5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-semibold"
            >
              Confirm Selection
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
