import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin } from 'lucide-react';
import projectsService from '../../services/projectsService';
import { resolveImageUrl } from '../../utils/url';

export default function FeaturedProjectsSection({ data = {} }) {
  const {
    heading = 'Featured Developments',
    subtitle = 'Discover our signature residential and commercial developments.',
    count = 3,
    categoryFilter = 'all',
    assignedAssetIds,
  } = data;

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    async function load() {
      try {
        const list = await projectsService.getProjects(categoryFilter, true);
        if (isMounted) {
          if (Array.isArray(assignedAssetIds) && assignedAssetIds.length > 0) {
            const map = new Map(list.map((p) => [p.id, p]));
            const sorted = assignedAssetIds.map((id) => map.get(id)).filter(Boolean);
            if (sorted.length > 0) {
              setProjects(sorted);
              setLoading(false);
              return;
            }
          }
          setProjects(list.slice(0, count));
          setLoading(false);
        }
      } catch {
        if (isMounted) setLoading(false);
      }
    }
    load();
    return () => { isMounted = false; };
  }, [categoryFilter, count, JSON.stringify(assignedAssetIds)]);

  return (
    <div className="py-20 lg:py-28 bg-slate-50 dark:bg-slate-900/50">
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-14 gap-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-amber-400">
              Portfolio
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white mt-2">
              {heading}
            </h2>
            {subtitle && (
              <p className="mt-2 text-slate-600 dark:text-slate-400 max-w-xl text-base sm:text-lg">
                {subtitle}
              </p>
            )}
          </div>
          <Link
            to="/projects"
            className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 dark:text-amber-400 hover:underline"
          >
            <span>View All Projects</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[1, 2, 3].map(n => (
              <div key={n} className="h-80 rounded-xl bg-slate-200 dark:bg-slate-800 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {projects.map((proj) => (
              <Link
                key={proj.id || proj.slug}
                to={`/projects/${proj.slug || proj.id}`}
                className="group relative rounded-2xl overflow-hidden bg-white dark:bg-slate-900 shadow-md hover:shadow-2xl transition-all duration-300 border border-slate-200/80 dark:border-slate-800 flex flex-col"
              >
                <div className="relative h-60 w-full overflow-hidden bg-slate-200 dark:bg-slate-800">
                  <img
                    src={resolveImageUrl(proj.image_url || proj.image || '/architecture-apartment-corner.jpg')}
                    alt={proj.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = resolveImageUrl('/architecture-apartment-corner.jpg');
                    }}
                  />
                  <div className="absolute top-4 left-4">
                    <span className="px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-white/90 dark:bg-slate-900/90 text-slate-900 dark:text-white backdrop-blur-md shadow-sm">
                      {proj.category || 'Ongoing'}
                    </span>
                  </div>
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-amber-400 transition-colors">
                      {proj.title}
                    </h3>
                    <div className="mt-2 flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400">
                      <MapPin className="w-4 h-4 text-slate-400" />
                      <span>{proj.location || 'Eastern India'}</span>
                    </div>
                  </div>
                  <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-medium text-slate-500">
                    <span>{proj.area || 'Architectural Landmark'}</span>
                    <span className="text-indigo-600 dark:text-amber-400 font-semibold group-hover:translate-x-1 transition-transform">
                      Details &rarr;
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
