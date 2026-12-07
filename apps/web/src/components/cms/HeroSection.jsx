import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { resolveImageUrl } from '../../utils/url';

export default function HeroSection({ data = {} }) {
  const {
    heading = 'Building Tomorrow, Today',
    subheading = 'Bothra Buildtech',
    description = '',
    backgroundImage = '/city-office-skyline.jpg',
    textAlign = 'left',
    heightPreset = 'screen',
  } = data;

  const buttonLabel = data.buttonLabel || data.primaryBtnLabel || data.buttonText || '';
  const buttonUrl = data.buttonUrl || data.primaryBtnUrl || data.destinationUrl || '';
  const secondaryBtnLabel = data.secondaryBtnLabel || data.secondaryButtonText || '';
  const secondaryBtnUrl = data.secondaryBtnUrl || data.secondaryDestinationUrl || '';

  const renderActionLink = (url, label, isSecondary = false) => {
    if (!label) return null;
    const isExternal = typeof url === 'string' && /^(https?:|\/\/|mailto:|tel:)/i.test(url);
    const className = isSecondary
      ? "inline-flex items-center gap-2 px-7 py-3.5 rounded-md font-semibold border transition-all hover:bg-white/10"
      : "inline-flex items-center gap-2 px-7 py-3.5 rounded-md font-semibold shadow-lg transition-all transform hover:-translate-y-0.5";
    const style = isSecondary
      ? { borderColor: 'rgba(255, 255, 255, 0.35)', color: '#FFFFFF' }
      : { backgroundColor: 'var(--sandstone-light, #D3A574)', color: 'var(--indigo-deep, #0F172A)' };

    if (isExternal) {
      return (
        <a href={url} target="_blank" rel="noopener noreferrer" className={className} style={style}>
          <span>{label}</span>
          {!isSecondary && <ArrowRight className="w-4 h-4" />}
        </a>
      );
    }
    return (
      <Link to={url || '#'} className={className} style={style}>
        <span>{label}</span>
        {!isSecondary && <ArrowRight className="w-4 h-4" />}
      </Link>
    );
  };

  const minHeight = heightPreset === 'screen' ? 'min-h-[85vh]' : heightPreset === 'large' ? 'min-h-[600px]' : 'min-h-[450px]';

  return (
    <div
      className={`relative flex items-center justify-center ${minHeight} bg-cover bg-center overflow-hidden`}
      style={{ backgroundImage: `url(${resolveImageUrl(backgroundImage || '/city-office-skyline.jpg')})` }}
    >
      {/* High-contrast gradient overlay ensuring 100% white text contrast in light and dark mode */}
      <div
        className="absolute inset-0 bg-gradient-to-r from-slate-950/95 via-slate-900/85 to-slate-950/90 backdrop-blur-[1px]"
        aria-hidden="true"
      />

      <div className={`relative z-10 max-w-6xl mx-auto px-6 py-24 w-full ${textAlign === 'center' ? 'text-center' : 'text-left'}`}>
        {subheading && (
          <span
            className="inline-block px-3.5 py-1.5 rounded-full text-xs font-semibold uppercase tracking-widest border mb-6"
            style={{
              backgroundColor: 'rgba(211, 165, 116, 0.15)',
              borderColor: 'rgba(211, 165, 116, 0.35)',
              color: 'var(--sandstone-light, #D3A574)',
            }}
          >
            {subheading}
          </span>
        )}
        <h1
          className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight leading-[1.08] max-w-4xl"
          style={{ color: '#FFFFFF' }}
        >
          {heading}
        </h1>
        {description && (
          <p
            className="mt-6 text-lg sm:text-xl max-w-2xl leading-relaxed"
            style={{ color: 'rgba(255, 255, 255, 0.90)' }}
          >
            {description}
          </p>
        )}
        {(buttonLabel || secondaryBtnLabel) && (
          <div className={`mt-8 flex flex-wrap items-center gap-4 ${textAlign === 'center' ? 'justify-center' : ''}`}>
            {buttonLabel && renderActionLink(buttonUrl, buttonLabel, false)}
            {secondaryBtnLabel && renderActionLink(secondaryBtnUrl, secondaryBtnLabel, true)}
          </div>
        )}
      </div>
    </div>
  );
}
