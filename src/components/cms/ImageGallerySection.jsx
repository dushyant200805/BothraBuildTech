import React, { useState } from 'react';
import { resolveImageUrl } from '../../utils/url';

export default function ImageGallerySection({ data = {} }) {
  const {
    heading = 'Visual Retrospective',
    columns = 3,
    images = [],
  } = data;

  const sampleImages = images.length > 0 ? images : [
    { url: '/architecture-apartment-corner.jpg', title: 'Bothra Heights Elevation' },
    { url: '/office-glass-facade-amber.jpg', title: 'Corporate Complex' },
    { url: '/tea-garden-visitor.webp', title: 'Estate Landscape' },
  ];

  const [activeImage, setActiveImage] = useState(null);

  const colClass = columns === 2 ? 'grid-cols-1 sm:grid-cols-2' : columns === 4 ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3';

  return (
    <div className="py-20 bg-white dark:bg-slate-950">
      <div className="max-w-6xl mx-auto px-6">
        {heading && (
          <h2 className="text-3xl font-bold tracking-tight text-center text-slate-900 dark:text-white mb-12">
            {heading}
          </h2>
        )}
        <div className={`grid ${colClass} gap-6`}>
          {sampleImages.map((img, i) => (
            <div
              key={i}
              onClick={() => setActiveImage(img.url)}
              className="group relative h-64 rounded-xl overflow-hidden cursor-pointer shadow-md"
            >
              <img
                src={resolveImageUrl(img.url)}
                alt={img.title || 'Gallery item'}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                loading="lazy"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = resolveImageUrl('/tea-garden-visitor.webp');
                }}
              />
              <div className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                <span className="text-white text-sm font-semibold">{img.title || ''}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {activeImage && (
        <div
          onClick={() => setActiveImage(null)}
          className="fixed inset-0 z-50 bg-slate-950/90 flex items-center justify-center p-6 backdrop-blur-md"
        >
          <img src={activeImage} alt="Expanded preview" className="max-w-full max-h-[90vh] rounded-xl shadow-2xl" />
        </div>
      )}
    </div>
  );
}
