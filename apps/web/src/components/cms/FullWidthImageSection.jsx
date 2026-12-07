import React from 'react';
import { resolveImageUrl } from '../../utils/url';

export default function FullWidthImageSection({ data = {} }) {
  const {
    imageUrl = '/tea-garden-visitor.webp',
    caption = '',
    overlayText = '',
    aspectRatio = '21/9',
  } = data;

  const aspectClass = aspectRatio === '16/9' ? 'aspect-video' : 'aspect-[21/9] min-h-[350px]';

  return (
    <div className="relative w-full overflow-hidden bg-slate-950">
      <div className={`relative w-full ${aspectClass}`}>
        <img
          src={resolveImageUrl(imageUrl || '/tea-garden-visitor.webp')}
          alt={caption || 'Full width showcase'}
          className="w-full h-full object-cover"
          loading="lazy"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = resolveImageUrl('/tea-garden-visitor.webp');
          }}
        />
        {overlayText && (
          <div className="absolute inset-0 bg-slate-950/40 flex items-center justify-center p-6 text-center">
            <h3 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white max-w-3xl drop-shadow-md">
              {overlayText}
            </h3>
          </div>
        )}
      </div>
      {caption && (
        <div className="bg-slate-900 py-3 px-6 text-center text-xs text-slate-400 border-t border-slate-800">
          {caption}
        </div>
      )}
    </div>
  );
}
