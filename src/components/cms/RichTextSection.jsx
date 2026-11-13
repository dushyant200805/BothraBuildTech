import React from 'react';

export default function RichTextSection({ data = {} }) {
  const {
    heading = '',
    content = '',
    maxWidth = 'prose',
    align = 'left',
  } = data;

  const widthClass = maxWidth === 'compact' ? 'max-w-2xl' : maxWidth === 'full' ? 'max-w-6xl' : 'max-w-4xl';

  return (
    <div className="py-16 lg:py-24 bg-white dark:bg-slate-950">
      <div className={`${widthClass} mx-auto px-6 text-${align}`}>
        {heading && (
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white mb-8">
            {heading}
          </h2>
        )}
        <div className="text-slate-700 dark:text-slate-300 leading-relaxed text-lg space-y-4">
          {content.split('\n\n').map((block, idx) => (
            <p key={idx}>{block}</p>
          ))}
        </div>
      </div>
    </div>
  );
}
