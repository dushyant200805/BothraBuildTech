import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin } from 'lucide-react';
import projectsService from '../../services/projectsService';
import { resolveImageUrl } from '../../utils/url';

export default function ProjectGridSection({ data = {} }) {
  const { heading = 'Our Projects', categoryFilter = 'all' } = data;
  const [projects, setProjects] = useState([]);
  const [activeTab, setActiveTab] = useState(categoryFilter || 'all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    async function load() {
      setLoading(true);
      const list = await projectsService.getProjects(activeTab);
      if (mounted) {
        setProjects(list);
        setLoading(false);
      }
    }
    load();
    return () => { mounted = false; };
  }, [activeTab]);

  return (
    <div className="py-20 lg:py-28 bg-white dark:bg-slate-950">
      <div className="max-w-6xl mx-auto px-6">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
            {heading}
          </h2>
          <div className="flex justify-center gap-2 mt-6 flex-wrap">
            {['all', 'completed', 'ongoing', 'upcoming'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-wider transition-all ${
                  activeTab === tab
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[1, 2, 3].map(i => <div key={i} className="h-72 rounded-2xl bg-slate-100 dark:bg-slate-800 animate-pulse" />)}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {projects.map((proj) => (
              <Link
                key={proj.id || proj.slug}
                to={`/projects/${proj.slug || proj.id}`}
                className="group rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm hover:shadow-xl transition-all"
              >
                <div className="h-56 overflow-hidden">
                  <img
                    src={resolveImageUrl(proj.image_url || proj.image || '/office-glass-facade-amber.jpg')}
                    alt={proj.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = resolveImageUrl('/office-glass-facade-amber.jpg');
                    }}
                  />
                </div>
                <div className="p-6">
                  <span className="text-xs uppercase font-semibold text-indigo-600 dark:text-amber-400">
                    {proj.category}
                  </span>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-1">
                    {proj.title}
                  </h3>
                  <div className="flex items-center gap-1.5 text-sm text-slate-500 mt-2">
                    <MapPin className="w-4 h-4" />
                    <span>{proj.location}</span>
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
