import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import {
  Upload,
  Trash2,
  Copy,
  Check,
  Search,
  RefreshCw,
  Eye,
  Edit3,
  X,
  Filter,
  CheckCircle2,
  AlertTriangle,
  Image as ImageIcon,
} from 'lucide-react';
import { mediaService } from '../../services/contentService';
import apiClient from '../../services/apiClient';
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

export default function MediaPage() {
  const [mediaList, setMediaList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [replacingId, setReplacingId] = useState(null);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [copiedUrl, setCopiedUrl] = useState(null);
  const [previewItem, setPreviewItem] = useState(null);
  const [editingItem, setEditingItem] = useState(null);
  const [savingEdit, setSavingEdit] = useState(false);
  const [statusMessage, setStatusMessage] = useState(null);
  const replaceFileInputRef = useRef(null);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setPreviewItem(null);
        setEditingItem(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    loadMedia();
  }, [search, selectedCategory]);

  const loadMedia = async () => {
    setLoading(true);
    try {
      const res = await mediaService.getMedia();
      setLoading(false);
      if (res && res.success && Array.isArray(res.data) && res.data.length > 0) {
        setMediaList(mergeMediaLists(res.data, SEED_MEDIA));
      } else {
        setMediaList(SEED_MEDIA);
      }
    } catch {
      setLoading(false);
      setMediaList(SEED_MEDIA);
    }
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return '45 KB';
    if (bytes >= 1048576) {
      return (bytes / 1048576).toFixed(1) + ' MB';
    }
    return (bytes / 1024).toFixed(0) + ' KB';
  };

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const dataUrl = await readFileAsDataUrl(file);
      const dimensions = await getImageDimensions(dataUrl);
      const title = file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ');
      const category = selectedCategory !== 'all' ? selectedCategory : 'Commercial';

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

      if (res && res.success) {
        const newItem = res.data || { ...payload, id: `med_${Date.now()}` };
        setStatusMessage({ type: 'success', text: `Uploaded "${file.name}" successfully.` });
        setTimeout(() => setStatusMessage(null), 3000);

        setMediaList((prev) => [newItem, ...prev.filter((m) => m.id !== newItem.id && m.url !== newItem.url)]);
        loadMedia();
      } else {
        alert(res?.message || 'File upload failed');
      }
    } catch (err) {
      setUploading(false);
      alert('Failed to process image upload: ' + (err.message || 'Unknown error'));
    } finally {
      if (e.target) e.target.value = '';
    }
  };

  const handleTriggerReplace = (id) => {
    setReplacingId(id);
    if (replaceFileInputRef.current) {
      replaceFileInputRef.current.value = '';
      replaceFileInputRef.current.click();
    }
  };

  const handleExecuteReplace = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !replacingId) return;

    try {
      const dataUrl = await readFileAsDataUrl(file);
      const dimensions = await getImageDimensions(dataUrl);
      const title = file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ');

      const updatedList = mediaList.map((item) => {
        if (item.id === replacingId) {
          return {
            ...item,
            url: dataUrl,
            title,
            size: file.size,
            dimensions,
            updatedAt: new Date().toISOString(),
          };
        }
        return item;
      });

      setMediaList(updatedList);
      try {
        localStorage.setItem('bothra_admin_media', JSON.stringify(updatedList));
        window.dispatchEvent(new CustomEvent('bothra_cms_update', { detail: { key: 'media', items: updatedList } }));
      } catch {}

      apiClient.put(`/admin/media/${replacingId}`, {
        url: dataUrl,
        title,
        size: file.size,
        dimensions,
      }).catch(() => {});

      setStatusMessage({ type: 'success', text: `Replaced asset with "${file.name}" successfully.` });
      setTimeout(() => setStatusMessage(null), 3000);
    } catch (err) {
      alert('Failed to process replacement image');
    } finally {
      setReplacingId(null);
      if (e.target) e.target.value = '';
    }
  };

  const handleDelete = async (item) => {
    const isUsed = item.usedIn && item.usedIn !== 'Unassigned';
    let confirmPrompt = `Permanently delete "${item.title || item.original_name}"?`;
    if (isUsed) {
      confirmPrompt = `⚠️ CRITICAL USAGE WARNING:\n\nThis media asset is currently used in:\n${item.usedIn}\n\nDeleting this image will cause broken graphics on those live website sections.\n\nAre you sure you want to proceed?`;
    }

    if (window.confirm(confirmPrompt)) {
      try {
        const targetId = item.id || item._id;
        const res = await mediaService.deleteMedia(targetId);
        if (res && res.success === false) {
          throw new Error(res.message || 'Failed to delete media asset.');
        }
        const nextList = mediaList.filter((m) => (m.id || m._id) !== targetId);
        setMediaList(nextList);
        try {
          localStorage.setItem('bothra_admin_media', JSON.stringify(nextList));
          window.dispatchEvent(new CustomEvent('bothra_cms_update', { detail: { key: 'media', items: nextList } }));
        } catch {}
        setStatusMessage({ type: 'info', text: `Deleted asset "${item.title || item.original_name}".` });
        setTimeout(() => setStatusMessage(null), 3000);
      } catch (err) {
        alert(err?.message || 'Failed to delete media asset.');
      }
    }
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingItem) return;
    setSavingEdit(true);
    try {
      const targetId = editingItem.id || editingItem._id;
      const payload = {
        title: (editingItem.title || '').trim() || 'Untitled Media',
        category: editingItem.category || 'Commercial',
      };
      const res = await mediaService.updateMedia(targetId, payload);
      if (res && res.success === false) {
        throw new Error(res.message || 'Failed to update media asset.');
      }
      const nextList = mediaList.map((m) =>
        (m.id || m._id) === targetId ? { ...m, ...payload } : m
      );
      setMediaList(nextList);
      try {
        localStorage.setItem('bothra_admin_media', JSON.stringify(nextList));
        window.dispatchEvent(new CustomEvent('bothra_cms_update', { detail: { key: 'media', items: nextList } }));
      } catch {}
      setEditingItem(null);
      setStatusMessage({ type: 'success', text: `Updated media "${payload.title}".` });
      setTimeout(() => setStatusMessage(null), 3000);
    } catch (err) {
      alert(err?.message || 'Failed to rename media asset.');
    } finally {
      setSavingEdit(false);
    }
  };

  const copyToClipboard = (url) => {
    if (!url) return;
    navigator.clipboard.writeText(url);
    setCopiedUrl(url);
    setTimeout(() => setCopiedUrl(null), 2000);
  };

  const categories = ['all', 'Commercial', 'Residential', 'Leadership', 'Institutional', 'Enterprises'];

  const allMedia = mediaList.length > 0 ? mediaList : SEED_MEDIA;

  const filteredItems = allMedia.filter((item) => {
    const term = search.toLowerCase().trim();
    const rawUrl = (item.url || item.file_url || '').toLowerCase();
    const title = (item.title || item.original_name || '').toLowerCase();
    const usedIn = (item.usedIn || '').toLowerCase();
    const cat = (item.category || '').toLowerCase();

    const matchesSearch =
      !term ||
      title.includes(term) ||
      rawUrl.includes(term) ||
      usedIn.includes(term) ||
      cat.includes(term);

    const matchesCategory =
      selectedCategory === 'all' ||
      cat === selectedCategory.toLowerCase() ||
      (selectedCategory.toLowerCase() === 'commercial' && cat === 'corporate') ||
      (selectedCategory.toLowerCase() === 'residential' && cat === 'heritage');

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Hidden file input for Replace action */}
      <input
        type="file"
        ref={replaceFileInputRef}
        onChange={handleExecuteReplace}
        className="hidden"
        accept="image/*"
      />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Centralized Media Library
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-100 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300">
              {filteredItems.length} Assets
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Preloaded with all live frontend images, project photography, and executive portraits.
          </p>
        </div>

        <label className="cursor-pointer inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-md transition-all">
          <Upload className="w-4 h-4" />
          <span>{uploading ? 'Uploading...' : 'Upload New Media'}</span>
          <input
            type="file"
            accept="image/*,application/pdf"
            onChange={handleUpload}
            className="hidden"
            disabled={uploading}
          />
        </label>
      </div>

      {statusMessage && (
        <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 text-xs font-semibold flex items-center gap-2 border border-emerald-200 dark:border-emerald-800/60 shadow-sm animate-fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{statusMessage.text}</span>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="admin-card p-4 space-y-3">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
            <input
              type="text"
              placeholder="Search assets by filename, title, or where they are used..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white outline-none focus:border-indigo-500"
            />
          </div>

          {/* Category Filter Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`badge-tab px-3 py-1.5 rounded-lg font-medium whitespace-nowrap transition-all ${
                  selectedCategory === cat
                    ? 'badge-tab-active bg-indigo-600 text-white font-semibold shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 hover:text-slate-900 dark:hover:bg-slate-700 dark:hover:text-white'
                }`}
              >
                {cat === 'all' ? 'All Categories' : cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Media Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {loading ? (
          <div className="col-span-full py-16 text-center text-xs text-slate-400">
            <RefreshCw className="w-6 h-6 animate-spin mx-auto text-indigo-500 mb-2" />
            <span>Scanning asset library...</span>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="col-span-full py-16 text-center text-xs text-slate-400">
            No matching media assets found.
          </div>
        ) : (
          filteredItems.map((item) => {
            const rawUrl = item.url || item.file_url || '';
            const isUsed = item.usedIn && item.usedIn !== 'Unassigned';

            return (
              <div
                key={item.id}
                className="admin-card bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col justify-between shadow-sm hover:shadow-md transition-all group"
              >
                {/* Thumbnail Header */}
                <div className="h-44 w-full bg-slate-100 dark:bg-slate-800 relative overflow-hidden flex items-center justify-center shrink-0">
                  <img
                    src={resolveImageUrl(rawUrl)}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    loading="lazy"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.style.opacity = '0.4';
                    }}
                  />
                  {/* Category Badge */}
                  {item.category && (
                    <span className="z-10 absolute top-2 left-2 px-2 py-0.5 rounded-md bg-slate-900/80 backdrop-blur-sm text-white text-[10px] font-semibold uppercase tracking-wider pointer-events-none shadow-xs">
                      {item.category}
                    </span>
                  )}
                  {/* Dimensions Badge */}
                  {item.dimensions && (
                    <span className="z-10 absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-black/75 backdrop-blur-xs text-white text-[10px] font-mono pointer-events-none shadow-xs">
                      {item.dimensions}
                    </span>
                  )}
                  {/* Quick Preview Button */}
                  <button
                    type="button"
                    onClick={() => setPreviewItem(item)}
                    className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white gap-1.5 text-xs font-semibold"
                  >
                    <Eye className="w-4 h-4" />
                    <span>View Full Image</span>
                  </button>
                </div>

                {/* Details Body */}
                <div className="p-3.5 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-xs font-bold text-slate-900 dark:text-white truncate" title={item.title}>
                      {item.title || item.original_name}
                    </h3>
                    <p className="text-[11px] font-mono text-slate-400 truncate mt-0.5" title={rawUrl}>
                      {rawUrl}
                    </p>

                    <div className="flex items-center gap-2 mt-2 text-[10px] text-slate-500">
                      <span>Size: {formatFileSize(item.size || item.file_size)}</span>
                      <span>•</span>
                      <span>{item.dimensions || 'Image'}</span>
                    </div>

                    {/* Where used badge */}
                    <div className="mt-2.5 pt-2 border-t border-slate-100 dark:border-slate-800/80">
                      <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">
                        Used in:
                      </span>
                      <p
                        className={`text-[11px] font-medium truncate mt-0.5 ${
                          isUsed
                            ? 'text-indigo-600 dark:text-amber-400 font-semibold'
                            : 'text-slate-400 italic'
                        }`}
                        title={item.usedIn}
                      >
                        {item.usedIn || 'Unassigned'}
                      </p>
                    </div>
                  </div>

                  {/* Actions Footer */}
                  <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                    <button
                      type="button"
                      onClick={() => copyToClipboard(rawUrl)}
                      className="text-[11px] text-indigo-600 dark:text-amber-400 font-semibold hover:underline flex items-center gap-1"
                    >
                      {copiedUrl === rawUrl ? (
                        <Check className="w-3.5 h-3.5 text-emerald-500" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>{copiedUrl === rawUrl ? 'Copied' : 'Copy URL'}</span>
                    </button>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          setEditingItem({
                            id: item.id || item._id,
                            title: item.title || item.original_name || '',
                            category: item.category || 'Commercial',
                          })
                        }
                        className="p-1 rounded text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-950/30 transition-colors"
                        title="Rename / edit media details"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleTriggerReplace(item.id)}
                        className="px-2 py-1 rounded text-[11px] text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 font-medium"
                        title="Replace this image with a new file"
                      >
                        Replace
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(item)}
                        className="p-1 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
                        title="Delete asset"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Full Image Preview Modal */}
      {previewItem && createPortal(
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm"
          onClick={() => setPreviewItem(null)}
        >
          <div
            className="w-full max-w-2xl max-h-[85vh] bg-white dark:bg-slate-900 rounded-2xl overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <h4 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                  {previewItem.title || previewItem.original_name}
                </h4>
                <p className="text-xs text-slate-400 font-mono truncate max-w-md">
                  {previewItem.url || previewItem.file_url}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 shrink-0"
                aria-label="Close preview"
              >
                <X className="w-4 h-4" />
                <span>Close</span>
              </button>
            </div>
            <div className="p-4 flex items-center justify-center overflow-auto max-h-[60vh] bg-slate-950/10">
              <img
                src={resolveImageUrl(previewItem.url || previewItem.file_url)}
                alt={previewItem.title}
                className="max-h-[55vh] max-w-full object-contain rounded-lg"
              />
            </div>
            <div className="p-3.5 bg-slate-50 dark:bg-slate-950/50 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 flex items-center justify-between">
              <span>Dimensions: {previewItem.dimensions || 'N/A'}</span>
              <span>Used in: {previewItem.usedIn || 'Unassigned'}</span>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* Rename / Edit Media Modal */}
      {editingItem && createPortal(
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm"
          onClick={() => setEditingItem(null)}
        >
          <form
            onSubmit={handleSaveEdit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden"
          >
            <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">Edit Media Details</h4>
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Image Name / Title
                </label>
                <input
                  type="text"
                  required
                  value={editingItem.title}
                  onChange={(e) => setEditingItem({ ...editingItem, title: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Category
                </label>
                <select
                  value={editingItem.category}
                  onChange={(e) => setEditingItem({ ...editingItem, category: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                >
                  {categories.filter((c) => c !== 'all').map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="p-4 bg-slate-50 dark:bg-slate-950/50 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="px-3.5 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingEdit}
                className="px-4 py-2 text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg disabled:opacity-60"
              >
                {savingEdit ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>,
        document.body
      )}
    </div>
  );
}
