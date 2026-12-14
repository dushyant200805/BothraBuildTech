import React, { useState } from 'react';
import { MessageSquareQuote, HelpCircle } from 'lucide-react';
import TestimonialsPage from './TestimonialsPage';
import FaqsPage from '../faqs/FaqsPage';

export default function TestimonialsAndFaqsPage({ initialTab = 'testimonials' }) {
  const [activeTab, setActiveTab] = useState(initialTab);

  return (
    <div className="space-y-5">
      <div className="inline-flex items-center gap-1.5 p-1 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        <button
          type="button"
          onClick={() => setActiveTab('testimonials')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
            activeTab === 'testimonials'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <MessageSquareQuote className="w-4 h-4" />
          <span>Testimonials</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('faqs')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
            activeTab === 'faqs'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <HelpCircle className="w-4 h-4" />
          <span>FAQs</span>
        </button>
      </div>

      {activeTab === 'testimonials' ? <TestimonialsPage /> : <FaqsPage />}
    </div>
  );
}
