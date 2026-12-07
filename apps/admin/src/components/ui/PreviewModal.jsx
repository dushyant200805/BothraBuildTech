import React, { useState } from 'react';
import { X, Monitor, Tablet, Smartphone, ExternalLink } from 'lucide-react';
import { getPublicWebsiteUrl } from '../../utils/url';

export default function PreviewModal({ isOpen, onClose, previewUrl, title = 'Page Preview' }) {
  const [viewport, setViewport] = useState('desktop'); // desktop, tablet, mobile

  if (!isOpen) return null;

  const widthClass = {
    desktop: 'w-full max-w-6xl',
    tablet: 'w-[768px]',
    mobile: 'w-[375px]',
  }[viewport];

  const fullUrl = previewUrl.startsWith('http') ? previewUrl : getPublicWebsiteUrl(previewUrl);

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-slate-950/90 backdrop-blur-md animate-fade-in">
      {/* Top Controller Bar */}
      <div className="h-14 px-6 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-xs font-bold uppercase tracking-wider text-amber-400">Preview:</span>
          <span className="text-sm font-semibold text-white truncate max-w-xs">{title}</span>
        </div>

        {/* Viewport Selectors */}
        <div className="flex items-center gap-1 bg-slate-800 p-1 rounded-lg border border-slate-700">
          <button
            type="button"
            onClick={() => setViewport('desktop')}
            className={`p-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-all ${
              viewport === 'desktop' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Monitor className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Desktop</span>
          </button>
          <button
            type="button"
            onClick={() => setViewport('tablet')}
            className={`p-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-all ${
              viewport === 'tablet' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Tablet className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Tablet (768px)</span>
          </button>
          <button
            type="button"
            onClick={() => setViewport('mobile')}
            className={`p-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-all ${
              viewport === 'mobile' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Mobile (375px)</span>
          </button>
        </div>

        <div className="flex items-center gap-3">
          <a
            href={fullUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white"
            title="Open preview in new tab"
          >
            <ExternalLink className="w-4 h-4" />
          </a>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Frame Container */}
      <div className="flex-1 overflow-auto p-6 flex justify-center items-start">
        <div className={`${widthClass} h-full min-h-[700px] bg-white rounded-2xl shadow-2xl overflow-hidden border border-slate-800 transition-all duration-300`}>
          <iframe
            src={fullUrl}
            title={title}
            className="w-full h-full min-h-[700px] border-0"
          />
        </div>
      </div>
    </div>
  );
}
