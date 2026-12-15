import React, { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Image as ImageIcon, Upload, RefreshCw, Trash2, Eye, X } from 'lucide-react';
import MediaPickerModal from './MediaPickerModal';
import { mediaService } from '../../services/contentService';
import { readCompressedImageAsDataUrl } from '../../utils/imageCompression';
import { resolveImageUrl } from '../../utils/url';

/**
 * Reusable inline image management control used across all CMS page editors:
 * Select Image, Upload New Image, Replace Image, Remove Image, and Image Preview.
 */
export default function ImageFieldControl({
  label,
  value = '',
  onChange,
  category = 'Commercial',
  placeholder = '/city-office-skyline.jpg or https://...',
  compact = false,
  hideLibrary = false,
}) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  const previewUrl = value ? resolveImageUrl(value) : '';

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const dataUrl = await readCompressedImageAsDataUrl(file);
      const title = file.name.replace(/\.[^/.]+$/, '');
      const res = await mediaService.uploadMedia({
        title,
        url: dataUrl,
        category,
        size: file.size,
      });
      const finalUrl = res?.data?.url || dataUrl;
      onChange(finalUrl);
    } catch (err) {
      alert(err?.message || 'Failed to upload image.');
    } finally {
      setUploading(false);
      if (e.target) e.target.value = '';
    }
  };

  return (
    <div className="space-y-2">
      {label && (
        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
          {label}
        </label>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileUpload}
      />

      <div className={`flex flex-col ${compact ? 'gap-2.5' : 'sm:flex-row sm:items-center gap-3'}`}>
        {/* Preview Thumbnail */}
        <div
          onClick={() => previewUrl && setPreviewOpen(true)}
          className={`relative rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 overflow-hidden shrink-0 flex items-center justify-center ${
            compact ? 'w-full h-36' : 'w-full sm:w-44 h-28'
          } ${previewUrl ? 'cursor-pointer group' : ''}`}
        >
          {previewUrl ? (
            <>
              <img
                src={previewUrl}
                alt={label || 'Image preview'}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = resolveImageUrl('/city-office-skyline.jpg');
                }}
              />
              <div className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-semibold gap-1">
                <Eye className="w-3.5 h-3.5" />
                <span>Preview</span>
              </div>
            </>
          ) : (
            <div className="text-center text-slate-400 p-3">
              <ImageIcon className="w-6 h-6 mx-auto mb-1 opacity-60" />
              <span className="text-[11px] block">No image selected</span>
            </div>
          )}
        </div>

        {/* Action Controls */}
        <div className="flex-1 min-w-0 space-y-2">
          <input
            type="text"
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className="w-full px-3 py-1.5 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 outline-none focus:border-blue-500"
          />
          <div className="flex flex-wrap items-center gap-1.5">
            {!hideLibrary && (
              <button
                type="button"
                onClick={() => setPickerOpen(true)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-blue-50 text-blue-700 hover:bg-blue-100 dark:bg-blue-950/40 dark:text-blue-300 border border-blue-200/70 dark:border-blue-800/60 transition-colors"
              >
                <ImageIcon className="w-3.5 h-3.5" />
                <span>Select Image</span>
              </button>
            )}

            <button
              type="button"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 transition-colors disabled:opacity-50"
            >
              {value ? <RefreshCw className="w-3.5 h-3.5" /> : <Upload className="w-3.5 h-3.5" />}
              <span>{uploading ? 'Uploading...' : value ? 'Replace Image' : 'Upload New Image'}</span>
            </button>

            {previewUrl && (
              <>
                <button
                  type="button"
                  onClick={() => setPreviewOpen(true)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 transition-colors"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Preview</span>
                </button>
                <button
                  type="button"
                  onClick={() => onChange('')}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/30 border border-rose-200 dark:border-rose-800/50 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Remove</span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      <MediaPickerModal
        isOpen={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onSelect={(url) => {
          onChange(url);
          setPickerOpen(false);
        }}
        currentUrl={value}
      />

      {previewOpen && previewUrl && createPortal(
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm"
          onClick={() => setPreviewOpen(false)}
        >
          <div
            className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-2xl overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-800"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800 dark:text-white truncate">{label || 'Image Preview'}</span>
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
              >
                <X className="w-3.5 h-3.5" />
                <span>Close</span>
              </button>
            </div>
            <div className="p-4 flex items-center justify-center bg-slate-950/10 max-h-[65vh] overflow-auto">
              <img
                src={previewUrl}
                alt={label || 'Preview'}
                className="max-h-[55vh] max-w-full object-contain rounded-lg"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = resolveImageUrl('/city-office-skyline.jpg');
                }}
              />
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
