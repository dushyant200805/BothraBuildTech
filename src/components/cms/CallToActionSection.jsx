import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function CallToActionSection({ data = {} }) {
  const {
    heading = 'Ready to build your next landmark?',
    subheading = '',
    description = 'Speak with our infrastructure consultants and property specialists today.',
    primaryBtnLabel = 'Contact Us',
    primaryBtnUrl = '/contact',
    secondaryBtnLabel = '',
    secondaryBtnUrl = '',
    backgroundImage = '',
    bgTheme = 'indigo',
  } = data;

  const bgStyle = bgTheme === 'sandstone'
    ? 'bg-[#EFECE6] dark:bg-slate-900 text-slate-900 dark:text-white'
    : 'bg-indigo-950 text-white';

  return (
    <div
      className={`py-20 lg:py-24 ${bgStyle} relative overflow-hidden`}
      style={backgroundImage ? { backgroundImage: `url(${backgroundImage})`, backgroundSize: 'cover', backgroundPosition: 'center', color: '#FFFFFF' } : { color: bgTheme === 'indigo' ? '#FFFFFF' : undefined }}
    >
      {backgroundImage && (
        <div className="absolute inset-0 bg-slate-950/85 backdrop-blur-[1px]" aria-hidden="true" />
      )}
      <div className="max-w-4xl mx-auto px-6 text-center relative z-10" style={{ color: bgTheme === 'indigo' || backgroundImage ? '#FFFFFF' : undefined }}>
        {subheading && (
          <span
            className="eyebrow block mb-4"
            style={{ color: 'var(--sandstone-light, #D3A574)' }}
          >
            {subheading}
          </span>
        )}
        <h2
          className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight leading-tight"
          style={{ color: bgTheme === 'indigo' || backgroundImage ? '#FFFFFF' : undefined }}
        >
          {heading}
        </h2>
        {description && (
          <p
            className="mt-6 text-lg sm:text-xl max-w-2xl mx-auto leading-relaxed"
            style={{ color: bgTheme === 'indigo' || backgroundImage ? 'rgba(255, 255, 255, 0.90)' : undefined }}
          >
            {description}
          </p>
        )}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          {primaryBtnLabel && primaryBtnUrl && (
            <Link
              to={primaryBtnUrl}
              className="inline-flex items-center gap-2 px-8 py-4 rounded-md font-bold shadow-xl transition-all transform hover:-translate-y-0.5"
              style={{
                backgroundColor: 'var(--sandstone-light, #D3A574)',
                color: 'var(--indigo-deep, #0F172A)',
              }}
            >
              <span>{primaryBtnLabel}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          )}
          {secondaryBtnLabel && secondaryBtnUrl && (
            <Link
              to={secondaryBtnUrl}
              className="inline-flex items-center gap-2 px-8 py-4 rounded-md font-semibold border transition-all"
              style={{
                borderColor: bgTheme === 'indigo' || backgroundImage ? 'rgba(255, 255, 255, 0.35)' : 'currentColor',
                color: bgTheme === 'indigo' || backgroundImage ? '#FFFFFF' : undefined,
              }}
            >
              <span>{secondaryBtnLabel}</span>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
