import React, { useEffect, useState } from 'react';
import companiesService from '../../services/companiesService';

export default function BusinessShowcaseSection({ data = {} }) {
  const { heading = 'Diversified Operations', subtitle = '', assignedAssetIds } = data;
  const [businesses, setBusinesses] = useState([]);

  useEffect(() => {
    let mounted = true;
    companiesService.getBusinesses().then(res => {
      if (mounted) {
        if (Array.isArray(assignedAssetIds) && assignedAssetIds.length > 0) {
          const map = new Map(res.map(b => [b.id, b]));
          const sorted = assignedAssetIds.map(id => map.get(id)).filter(Boolean);
          if (sorted.length > 0) {
            setBusinesses(sorted);
            return;
          }
        }
        setBusinesses(res);
      }
    });
    return () => { mounted = false; };
  }, [JSON.stringify(assignedAssetIds)]);

  return (
    <div className="py-20 bg-white dark:bg-slate-950">
      <div className="max-w-6xl mx-auto px-6">
        <div className="text-center mb-14">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">{heading}</h2>
          {subtitle && <p className="mt-2 text-slate-600 dark:text-slate-400">{subtitle}</p>}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {businesses.map((b) => (
            <div key={b.id || b.name} className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 shadow-sm">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">{b.name}</h3>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{b.description}</p>
              {b.website_url && (
                <a href={b.website_url} target="_blank" rel="noopener noreferrer" className="mt-4 inline-block text-xs font-semibold text-indigo-600 dark:text-amber-400 hover:underline">
                  Visit &rarr;
                </a>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
