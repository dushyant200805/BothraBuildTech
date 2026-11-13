import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { resolveImageUrl } from '../../utils/url';

export default function HeroSection({ data = {} }) {
  const {
    heading = 'Building Tomorrow, Today',
    subheading = 'Bothra Buildtech',
    description = '',
    backgroundImage = '/residential-project.webp',
    buttonLabel = 'Explore Projects',
    buttonUrl = '/projects',
    textAlign = 'left',
    heightPreset = 'screen',
  } = data;

  const minHeight = heightPreset === 'screen' ? 'min-h-[85vh]' : heightPreset === 'large' ? 'min-h-[600px]' : 'min-h-[450px]';

  return (
    <div className={`relative flex items-center justify-center ${minHeight} bg-cover bg-center overflow-hidden`} style={{ backgroundImage: `url(${resolveImageUrl(backgroundImage || '/city-office-skyline.jpg')})` }}>
      {/* Dark gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-900/70 to-slate-950/80 backdrop-blur-[1px]" />

      <div className={`relative z-10 max-w-6xl mx-auto px-6 py-20 w-full ${textAlign === 'center' ? 'text-center' : 'text-left'}`}>
        {subheading && (
          <span className="inline-block px-3.5 py-1.5 rounded-full text-xs font-semibold uppercase tracking-widest bg-amber-500/20 text-amber-300 border border-amber-500/30 mb-6">
            {subheading}
          </span>
        )}
        <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-white tracking-tight leading-tight max-w-4xl">
          {heading}
        </h1>
        {description && (
          <p className="mt-6 text-lg sm:text-xl text-slate-300 max-w-2xl leading-relaxed">
            {description}
          </p>
        )}
        {buttonLabel && buttonUrl && (
          <div className="mt-8 flex items-center gap-4">
            <Link
              to={buttonUrl}
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-md bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold shadow-lg shadow-amber-500/25 transition-all transform hover:-translate-y-0.5"
            >
              <span>{buttonLabel}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
