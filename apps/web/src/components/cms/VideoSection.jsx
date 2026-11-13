import React from 'react';

export default function VideoSection({ data = {} }) {
  const {
    heading = '',
    videoUrl = 'https://www.youtube.com/embed/dQw4w9WgXcQ',
  } = data;

  return (
    <div className="py-20 bg-slate-900 text-white">
      <div className="max-w-4xl mx-auto px-6 text-center">
        {heading && <h2 className="text-3xl font-bold mb-8">{heading}</h2>}
        <div className="relative aspect-video rounded-2xl overflow-hidden shadow-2xl border border-slate-800 bg-slate-950">
          <iframe
            src={videoUrl}
            title={heading || 'Video presentation'}
            className="w-full h-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      </div>
    </div>
  );
}
