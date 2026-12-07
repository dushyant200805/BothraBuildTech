import React from 'react';

export default function StatisticsSection({ data = {} }) {
  const {
    heading = 'Key Metrics & Highlights',
    stats = [],
  } = data;

  const items = stats.length > 0 ? stats : [
    { number: '35', suffix: '+', label: 'Years of Trust' },
    { number: '1.2', suffix: 'M', label: 'Sq. Ft. Delivered' },
    { number: '18', suffix: '+', label: 'Landmark Projects' },
    { number: '100', suffix: '%', label: 'On-Time Completion' },
  ];

  return (
    <div className="py-20 bg-indigo-950 text-white relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(99,102,241,0.15),transparent)]" />
      <div className="max-w-6xl mx-auto px-6 relative z-10">
        {heading && (
          <h2 className="text-2xl sm:text-3xl font-bold text-center tracking-tight text-white mb-16">
            {heading}
          </h2>
        )}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12 text-center">
          {items.map((stat, i) => (
            <div key={i} className="p-6 rounded-xl bg-white/5 border border-white/10 backdrop-blur-sm">
              <div className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-amber-400 font-mono tracking-tight">
                {stat.prefix || ''}{stat.number}{stat.suffix || ''}
              </div>
              <div className="mt-3 text-sm sm:text-base font-medium text-slate-300">
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
