import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function CallToActionSection({ data = {} }) {
  const {
    heading = 'Ready to build your next landmark?',
    subheading = '',
    description = 'Speak with our infrastructure consultants and property specialists today.',
    backgroundImage = '',
    bgTheme = 'indigo',
  } = data;

  const primaryBtnLabel = data.primaryBtnLabel || data.buttonLabel || 'Contact Us';
  const primaryBtnUrl = data.primaryBtnUrl || data.buttonUrl || '/contact';
  const secondaryBtnLabel = data.secondaryBtnLabel || data.secondaryButtonText || '';
  const secondaryBtnUrl = data.secondaryBtnUrl || data.secondaryDestinationUrl || '';

  const renderActionLink = (url, label, isSecondary = false) => {
    if (!url || !label) return null;
    const isExternal = typeof url === 'string' && /^(https?:|\/\/|mailto:|tel:)/i.test(url);
    const className = isSecondary
      ? "inline-flex items-center gap-2 px-8 py-4 rounded-md font-semibold border transition-all"
      : "inline-flex items-center gap-2 px-8 py-4 rounded-md font-bold shadow-xl transition-all transform hover:-translate-y-0.5";
    const style = isSecondary
      ? {
          borderColor: bgTheme === 'indigo' || backgroundImage ? 'rgba(255, 255, 255, 0.35)' : 'currentColor',
          color: bgTheme === 'indigo' || backgroundImage ? '#FFFFFF' : undefined,
        }
      : {
          backgroundColor: 'var(--sandstone-light, #D3A574)',
          color: 'var(--indigo-deep, #0F172A)',
        };

    if (isExternal) {
      return (
        <a href={url} target="_blank" rel="noopener noreferrer" className={className} style={style}>
          <span>{label}</span>
          {!isSecondary && <ArrowRight className="w-4 h-4" />}
        </a>
      );
    }
    return (
      <Link to={url} className={className} style={style}>
        <span>{label}</span>
        {!isSecondary && <ArrowRight className="w-4 h-4" />}
      </Link>
    );
  };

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
          {primaryBtnLabel && renderActionLink(primaryBtnUrl, primaryBtnLabel, false)}
          {secondaryBtnLabel && renderActionLink(secondaryBtnUrl, secondaryBtnLabel, true)}
        </div>
      </div>
    </div>
  );
}
