import React from 'react';

export default function SpacerSection({ data = {} }) {
  const { height = 'md', showDivider = false, dividerStyle = 'solid' } = data;

  const heightClasses = {
    sm: 'py-4',
    md: 'py-8',
    lg: 'py-16',
    xl: 'py-24',
  }[height] || 'py-8';

  return (
    <div className={`w-full ${heightClasses} flex items-center justify-center`}>
      {showDivider && (
        <div className="w-full max-w-6xl mx-auto px-6">
          <hr className={`border-slate-200 dark:border-slate-800 ${dividerStyle === 'dashed' ? 'border-dashed' : 'border-solid'}`} />
        </div>
      )}
    </div>
  );
}
