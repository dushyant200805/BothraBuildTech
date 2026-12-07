import React, { useEffect, useState } from 'react';
import { resolveImageUrl } from '../../utils/url.js';

const DEFAULT_LOGOS = [
  {
    id: 'logo_igbc',
    name: 'IGBC Green Building',
    subtitle: 'Platinum Certification Partner',
    imageUrl: '/favicon.svg',
    link: '#',
  },
  {
    id: 'logo_credai',
    name: 'CREDAI Rajasthan',
    subtitle: 'Apex Real Estate Guild Member',
    imageUrl: '/favicon.svg',
    link: '#',
  },
  {
    id: 'logo_leed',
    name: 'LEED Certified',
    subtitle: 'Gold Rating Sustainable Standard',
    imageUrl: '/favicon.svg',
    link: '#',
  },
  {
    id: 'logo_iso',
    name: 'ISO 9001:2015',
    subtitle: 'Structural Quality Management',
    imageUrl: '/favicon.svg',
    link: '#',
  },
  {
    id: 'logo_rera',
    name: 'RERA Rajasthan',
    subtitle: 'Verified Infrastructure Compliance',
    imageUrl: '/favicon.svg',
    link: '#',
  },
  {
    id: 'logo_bothra_intl',
    name: 'Bothra International',
    subtitle: 'Global Agro & EPC Alliance',
    imageUrl: '/favicon.svg',
    link: '#',
  },
];

export default function LogoShowcaseSection({ data = {} }) {
  const {
    heading = 'Industry Alliances, Accreditations & Client Partners',
    subheading = 'Verified Standards & Guild Partners',
    description = 'Engineering landmarks developed in compliance with world-class environmental, safety, and structural benchmarks.',
    logos = DEFAULT_LOGOS,
    layoutStyle = 'marquee', // 'marquee' or 'grid'
    speed = 'normal', // 'slow', 'normal', 'fast'
  } = data;

  const items = Array.isArray(logos) && logos.length > 0 ? logos : DEFAULT_LOGOS;

  return (
    <section className="py-16 sm:py-24 bg-slate-50/70 dark:bg-slate-900/40 border-y border-slate-200/80 dark:border-slate-800/80 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 mb-10 text-center">
        {subheading && (
          <span className="inline-block text-[11px] font-bold tracking-widest uppercase text-indigo-600 dark:text-amber-400 mb-2">
            {subheading}
          </span>
        )}
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          {heading}
        </h2>
        {description && (
          <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-2xl mx-auto leading-relaxed">
            {description}
          </p>
        )}
      </div>

      {layoutStyle === 'grid' ? (
        <div className="max-w-6xl mx-auto px-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-6">
          {items.map((item, idx) => (
            <div
              key={item.id || idx}
              className="p-5 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900/70 shadow-xs flex flex-col items-center justify-center text-center group hover:border-indigo-500/60 transition-all"
            >
              <div className="w-12 h-12 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-100 dark:border-indigo-900/60 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform overflow-hidden">
                {item.imageUrl ? (
                  <img
                    src={resolveImageUrl(item.imageUrl)}
                    alt={item.name}
                    className="w-8 h-8 object-contain"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = '/favicon.svg';
                    }}
                  />
                ) : (
                  <span className="font-bold text-indigo-600 dark:text-indigo-400 text-sm">
                    {item.name ? item.name[0] : 'B'}
                  </span>
                )}
              </div>
              <h4 className="text-xs font-bold text-slate-900 dark:text-white leading-snug line-clamp-1">
                {item.name}
              </h4>
              {item.subtitle && (
                <span className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">
                  {item.subtitle}
                </span>
              )}
            </div>
          ))}
        </div>
      ) : (
        /* Smooth Continuous Marquee */
        <div className="relative w-full overflow-hidden [mask-image:_linear-gradient(to_right,transparent_0,_black_128px,_black_calc(100%-128px),transparent_100%)]">
          <div className="flex w-max gap-6 animate-logo-ticker py-2">
            {[...items, ...items, ...items].map((item, idx) => (
              <div
                key={`${item.id || idx}-${idx}`}
                className="w-56 p-4 rounded-xl border border-slate-200/80 dark:border-slate-800/80 bg-white/90 dark:bg-slate-900/80 shadow-xs flex items-center gap-3.5 shrink-0 hover:border-indigo-500/50 transition-all hover:bg-white dark:hover:bg-slate-850"
              >
                <div className="w-11 h-11 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-100 dark:border-indigo-900/60 flex items-center justify-center shrink-0 overflow-hidden">
                  {item.imageUrl ? (
                    <img
                      src={resolveImageUrl(item.imageUrl)}
                      alt={item.name}
                      className="w-7 h-7 object-contain"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = '/favicon.svg';
                      }}
                    />
                  ) : (
                    <span className="font-bold text-indigo-600 dark:text-indigo-400 text-xs">
                      {item.name ? item.name[0] : 'B'}
                    </span>
                  )}
                </div>
                <div className="min-w-0">
                  <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate leading-snug">
                    {item.name}
                  </h4>
                  {item.subtitle && (
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                      {item.subtitle}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
