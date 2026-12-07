import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import projectsService from '../../services/projectsService';
import { resolveImageUrl } from '../../utils/url';

export default function ProjectCarouselSection({ data = {} }) {
  const { heading = 'Featured Projects Portfolio' } = data;
  const [projects, setProjects] = useState([]);

  useEffect(() => {
    let mounted = true;
    projectsService.getProjects().then((list) => {
      if (mounted) setProjects(list);
    });
    return () => { mounted = false; };
  }, []);

  return (
    <div className="py-20 bg-slate-900 text-white overflow-hidden">
      <div className="max-w-6xl mx-auto px-6 mb-8 flex justify-between items-end">
        <h2 className="text-3xl font-bold tracking-tight text-white">{heading}</h2>
        <Link to="/projects" className="text-sm font-semibold text-amber-400 hover:underline">
          View all &rarr;
        </Link>
      </div>

      <div className="flex gap-6 overflow-x-auto pb-8 px-6 no-scrollbar snap-x">
        {projects.map((proj) => (
          <div key={proj.id || proj.slug} className="min-w-[320px] sm:min-w-[400px] snap-center rounded-2xl overflow-hidden bg-slate-800 shadow-xl border border-slate-700/60">
            <div className="h-56 overflow-hidden">
              <img
                src={resolveImageUrl(proj.image_url || proj.image || '/architecture-apartment-corner.jpg')}
                alt={proj.title}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = resolveImageUrl('/architecture-apartment-corner.jpg');
                }}
              />
            </div>
            <div className="p-6">
              <span className="text-xs uppercase font-semibold text-amber-400">{proj.category}</span>
              <h3 className="text-xl font-bold mt-1 text-white">{proj.title}</h3>
              <p className="text-sm text-slate-300 mt-2 line-clamp-2">{proj.description}</p>
              <div className="mt-4 pt-4 border-t border-slate-700 flex justify-between text-xs text-slate-400">
                <span>{proj.location}</span>
                <Link to={`/projects/${proj.slug || proj.id}`} className="text-amber-400 font-semibold hover:underline">
                  Explore &rarr;
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
