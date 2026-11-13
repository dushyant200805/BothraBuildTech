import React, { useEffect, useState } from 'react';
import companiesService from '../../services/companiesService';

export default function GroupCompaniesSection({ data = {} }) {
  const { heading = 'Bothra Group Companies', subtitle = '' } = data;
  const [companies, setCompanies] = useState([]);

  useEffect(() => {
    let mounted = true;
    companiesService.getGroupCompanies().then(res => {
      if (mounted) setCompanies(res);
    });
    return () => { mounted = false; };
  }, []);

  return (
    <div className="py-20 lg:py-28 bg-white dark:bg-slate-950">
      <div className="max-w-6xl mx-auto px-6">
        <div className="text-center mb-16">
          <span className="text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-amber-400">
            Heritage & Synergies
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white mt-2">
            {heading}
          </h2>
          {subtitle && <p className="mt-3 text-slate-600 dark:text-slate-400 max-w-2xl mx-auto text-lg">{subtitle}</p>}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {companies.map((c) => (
            <div key={c.id || c.name} className="p-8 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col justify-between">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-amber-400">
                  {c.category || 'Group Entity'}
                </span>
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white mt-2">{c.name}</h3>
                <p className="mt-3 text-slate-600 dark:text-slate-300 leading-relaxed">{c.description}</p>
              </div>
              {c.website_url && (
                <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-800">
                  <a href={c.website_url} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-indigo-600 dark:text-amber-400 hover:underline">
                    Visit Official Site &rarr;
                  </a>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
