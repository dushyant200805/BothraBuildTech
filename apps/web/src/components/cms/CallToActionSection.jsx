import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function CallToActionSection({ data = {} }) {
  const {
    heading = 'Ready to build your next landmark?',
    description = 'Speak with our infrastructure consultants and property specialists today.',
    primaryBtnLabel = 'Contact Us',
    primaryBtnUrl = '/contact',
    secondaryBtnLabel = 'View Portfolio',
    secondaryBtnUrl = '/projects',
    bgTheme = 'indigo',
  } = data;

  const bgStyle = bgTheme === 'sandstone'
    ? 'bg-[#EFECE6] dark:bg-slate-900 text-slate-900 dark:text-white'
    : 'bg-indigo-950 text-white';

  return (
    <div className={`py-20 lg:py-24 ${bgStyle} relative overflow-hidden`}>
      <div className="max-w-4xl mx-auto px-6 text-center relative z-10">
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight leading-tight">
          {heading}
        </h2>
        {description && (
          <p className="mt-6 text-lg sm:text-xl text-slate-300 dark:text-slate-400 max-w-2xl mx-auto leading-relaxed">
            {description}
          </p>
        )}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          {primaryBtnLabel && primaryBtnUrl && (
            <Link
              to={primaryBtnUrl}
              className="inline-flex items-center gap-2 px-8 py-4 rounded-md bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold shadow-xl shadow-amber-500/20 transition-all transform hover:-translate-y-0.5"
            >
              <span>{primaryBtnLabel}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          )}
          {secondaryBtnLabel && secondaryBtnUrl && (
            <Link
              to={secondaryBtnUrl}
              className="inline-flex items-center gap-2 px-8 py-4 rounded-md bg-white/10 hover:bg-white/20 text-white font-semibold border border-white/20 transition-all"
            >
              <span>{secondaryBtnLabel}</span>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
