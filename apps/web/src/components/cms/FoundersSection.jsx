import React, { useEffect, useState } from 'react';
import companiesService from '../../services/companiesService';
import { resolveImageUrl } from '../../utils/url';

export default function FoundersSection({ data = {} }) {
  const { heading = 'Leadership & Vision', subtitle = 'Guiding Bothra Buildtech with integrity and excellence.', assignedAssetIds } = data;
  const [founders, setFounders] = useState([]);

  useEffect(() => {
    let mounted = true;
    companiesService.getFounders().then(res => {
      if (mounted) {
        if (Array.isArray(assignedAssetIds) && assignedAssetIds.length > 0) {
          const map = new Map(res.map(f => [f.id, f]));
          const sorted = assignedAssetIds.map(id => map.get(id)).filter(Boolean);
          if (sorted.length > 0) {
            setFounders(sorted);
            return;
          }
        }
        setFounders(res);
      }
    });
    return () => { mounted = false; };
  }, [JSON.stringify(assignedAssetIds)]);

  return (
    <div className="py-20 lg:py-28 bg-slate-50 dark:bg-slate-900/60">
      <div className="max-w-6xl mx-auto px-6">
        <div className="text-center mb-16">
          <span className="text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-amber-400">
            Executive Board
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white mt-2">
            {heading}
          </h2>
          {subtitle && <p className="mt-3 text-slate-600 dark:text-slate-400 max-w-2xl mx-auto text-lg">{subtitle}</p>}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {founders.map((f) => (
            <div key={f.id || f.name} className="group rounded-2xl overflow-hidden bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-md">
              <div className="h-72 overflow-hidden bg-slate-200 dark:bg-slate-800">
                <img
                  src={resolveImageUrl(f.image_url || f.image || '/owner-1.jpg')}
                  alt={f.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = resolveImageUrl('/owner-1.jpg');
                  }}
                />
              </div>
              <div className="p-6">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">{f.name}</h3>
                <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-amber-400 mt-1">
                  {f.designation || f.role}
                </p>
                {f.biography && (
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-3 line-clamp-3">
                    {f.biography}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
