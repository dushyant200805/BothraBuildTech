import React, { useState, useEffect } from 'react';
import { Upload, Trash2, Copy, Check, Search, FileText } from 'lucide-react';
import { mediaService } from '../../services/contentService';
import { resolveImageUrl } from '../../utils/url';

export default function MediaPage() {
  const [mediaList, setMediaList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [search, setSearch] = useState('');
  const [copiedUrl, setCopiedUrl] = useState(null);

  useEffect(() => {
    loadMedia();
  }, [search]);

  const loadMedia = async () => {
    setLoading(true);
    const res = await mediaService.getMedia({ search });
    setLoading(false);
    if (res.success && res.data) {
      setMediaList(res.data);
    }
  };

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const fd = new FormData();
    fd.append('file', file);
    fd.append('title', file.name);

    const res = await mediaService.uploadMedia(fd);
    setUploading(false);
    if (res.success) {
      loadMedia();
    } else {
      alert(res.message || 'File upload failed');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Permanently delete this media asset?')) {
      await mediaService.deleteMedia(id);
      loadMedia();
    }
  };

  const copyToClipboard = (url) => {
    navigator.clipboard.writeText(url);
    setCopiedUrl(url);
    setTimeout(() => setCopiedUrl(null), 2000);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Media Library
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Upload, search, and manage secure images, project brochures, and floor plans.
          </p>
        </div>

        <label className="cursor-pointer inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-md transition-all">
          <Upload className="w-4 h-4" />
          <span>{uploading ? 'Uploading...' : 'Upload Media File'}</span>
          <input type="file" accept="image/*,application/pdf" onChange={handleUpload} className="hidden" disabled={uploading} />
        </label>
      </div>

      {/* Search Bar */}
      <div className="admin-card p-4">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
          <input
            type="text"
            placeholder="Search assets by file name or title..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      {/* Media Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {loading ? (
          <div className="col-span-full py-16 text-center text-xs text-slate-400">Loading assets...</div>
        ) : mediaList.length === 0 ? (
          <div className="col-span-full py-16 text-center text-xs text-slate-400">
            No uploaded media assets found. Upload images using the button above.
          </div>
        ) : (
          mediaList.map((item) => (
            <div key={item.id} className="admin-card bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden group flex flex-col justify-between shadow-sm">
              <div className="h-32 bg-slate-100 dark:bg-slate-800 relative overflow-hidden flex items-center justify-center">
                {item.mime_type.startsWith('image/') ? (
                  <img src={resolveImageUrl(item.file_url)} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                ) : (
                  <FileText className="w-10 h-10 text-slate-400" />
                )}
              </div>
              <div className="p-3">
                <span className="text-xs font-bold text-slate-900 dark:text-white block truncate">{item.title || item.original_name}</span>
                <span className="text-[10px] text-slate-400 block mt-0.5">{(item.file_size / 1024).toFixed(0)} KB</span>
                <div className="mt-3 pt-2 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center">
                  <button
                    type="button"
                    onClick={() => copyToClipboard(item.file_url)}
                    className="text-[10px] text-indigo-600 dark:text-amber-400 font-semibold hover:underline flex items-center gap-1"
                  >
                    {copiedUrl === item.file_url ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedUrl === item.file_url ? 'Copied' : 'Copy URL'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    className="p-1 text-slate-400 hover:text-rose-600"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
