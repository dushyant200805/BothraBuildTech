import React, { useEffect, useState } from 'react';
import { Star } from 'lucide-react';
import companiesService from '../../services/companiesService';

export default function TestimonialsSection({ data = {} }) {
  const { heading = 'What Clients Say', assignedAssetIds } = data;
  const [testimonials, setTestimonials] = useState([]);

  useEffect(() => {
    let mounted = true;
    companiesService.getTestimonials().then(res => {
      if (mounted) {
        if (Array.isArray(assignedAssetIds) && assignedAssetIds.length > 0) {
          const map = new Map(res.map(t => [t.id, t]));
          const sorted = assignedAssetIds.map(id => map.get(id)).filter(Boolean);
          if (sorted.length > 0) {
            setTestimonials(sorted);
            return;
          }
        }
        setTestimonials(res);
      }
    });
    return () => { mounted = false; };
  }, [JSON.stringify(assignedAssetIds)]);

  return (
    <div className="py-20 lg:py-28 bg-indigo-950 text-white relative overflow-hidden">
      <div className="max-w-6xl mx-auto px-6 relative z-10">
        <div className="text-center mb-16">
          <span className="text-xs font-bold uppercase tracking-widest text-amber-400">
            Client Perspectives
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white mt-2">
            {heading}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {testimonials.map((t, idx) => (
            <div key={idx} className="p-8 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm flex flex-col justify-between">
              <div>
                <div className="flex gap-1 text-amber-400 mb-4">
                  {[...Array(t.rating || 5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="text-slate-200 text-base sm:text-lg leading-relaxed italic">
                  "{t.content || t.quote}"
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-white text-base">{t.author_name || t.author}</h4>
                  <p className="text-xs text-slate-400">{t.role || t.title}</p>
                </div>
                {t.project_tag && (
                  <span className="text-xs px-2.5 py-1 rounded bg-amber-400/10 text-amber-300 border border-amber-400/20 font-medium">
                    {t.project_tag}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
