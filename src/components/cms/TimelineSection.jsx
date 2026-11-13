import React from 'react';

export default function TimelineSection({ data = {} }) {
  const {
    heading = 'Our Milestones & History',
    items = [],
  } = data;

  const milestones = items.length > 0 ? items : [
    { year: '1988', title: 'Foundation', description: 'Established civil construction roots in North Bengal.' },
    { year: '2004', title: 'Commercial Expansion', description: 'Delivered landmark commercial towers.' },
    { year: '2016', title: 'Modern Urban Living', description: 'Launched flagship residential communities.' },
    { year: '2026', title: 'Sustainable Infrastructure', description: 'Net-zero developments and mechanized engineering.' },
  ];

  return (
    <div className="py-20 lg:py-28 bg-white dark:bg-slate-950">
      <div className="max-w-4xl mx-auto px-6">
        <h2 className="text-3xl font-bold tracking-tight text-center text-slate-900 dark:text-white mb-16">
          {heading}
        </h2>
        <div className="relative border-l-2 border-indigo-200 dark:border-indigo-900/60 ml-4 sm:ml-32 space-y-12">
          {milestones.map((m, i) => (
            <div key={i} className="relative pl-8">
              <div className="absolute -left-[9px] top-1.5 w-4 h-4 rounded-full bg-indigo-600 border-4 border-white dark:border-slate-950" />
              <div className="sm:absolute sm:-left-32 sm:top-0 text-sm font-bold text-indigo-600 dark:text-amber-400 font-mono">
                {m.year}
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">{m.title}</h3>
              <p className="mt-2 text-slate-600 dark:text-slate-300 text-base">{m.description}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
