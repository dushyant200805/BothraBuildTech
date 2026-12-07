import React, { useEffect, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import companiesService from '../../services/companiesService';

export default function FaqSection({ data = {} }) {
  const { heading = 'Frequently Asked Questions', category = '', assignedAssetIds } = data;
  const [faqs, setFaqs] = useState([]);
  const [openIndex, setOpenIndex] = useState(0);

  useEffect(() => {
    let mounted = true;
    companiesService.getFaqs().then(list => {
      if (mounted) {
        if (Array.isArray(assignedAssetIds) && assignedAssetIds.length > 0) {
          const map = new Map(list.map(f => [f.id, f]));
          const sorted = assignedAssetIds.map(id => map.get(id)).filter(Boolean);
          if (sorted.length > 0) {
            setFaqs(sorted);
            return;
          }
        }
        const filtered = category ? list.filter(f => f.category?.toLowerCase() === category.toLowerCase()) : list;
        setFaqs(filtered.length ? filtered : list);
      }
    });
    return () => { mounted = false; };
  }, [category, JSON.stringify(assignedAssetIds)]);

  const toggle = (idx) => {
    setOpenIndex(openIndex === idx ? null : idx);
  };

  return (
    <div className="py-20 lg:py-28 bg-white dark:bg-slate-950">
      <div className="max-w-4xl mx-auto px-6">
        <div className="text-center mb-14">
          <span className="text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-amber-400">
            Assistance & Guidance
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white mt-2">
            {heading}
          </h2>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, i) => {
            const isOpen = openIndex === i;
            return (
              <div key={i} className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden transition-colors">
                <button
                  type="button"
                  onClick={() => toggle(i)}
                  className="w-full py-5 px-6 flex justify-between items-center text-left bg-slate-50 dark:bg-slate-900/50 hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors"
                >
                  <span className="text-base sm:text-lg font-bold text-slate-900 dark:text-white pr-4">
                    {faq.question || faq.q}
                  </span>
                  <ChevronDown className={`w-5 h-5 text-slate-500 transition-transform duration-200 flex-shrink-0 ${isOpen ? 'rotate-180 text-indigo-600' : ''}`} />
                </button>
                {isOpen && (
                  <div className="p-6 bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-300 text-base leading-relaxed border-t border-slate-100 dark:border-slate-800">
                    {faq.answer || faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
