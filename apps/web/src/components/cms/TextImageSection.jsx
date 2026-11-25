import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { resolveImageUrl } from '../../utils/url';

export default function TextImageSection({ data = {} }) {
  const {
    heading = '',
    subheading = '',
    content = '',
    imageUrl = '/commercial-complex.webp',
    imagePlacement = 'right',
    bgStyle = 'default',
  } = data;

  const buttonLabel = data.buttonLabel || data.primaryBtnLabel || '';
  const buttonUrl = data.buttonUrl || data.primaryBtnUrl || '';

  const bgClasses = bgStyle === 'alt'
    ? 'bg-slate-50 dark:bg-slate-900/60'
    : bgStyle === 'indigo'
    ? 'bg-indigo-950 text-white'
    : 'bg-white dark:bg-slate-950';

  const isImageRight = imagePlacement === 'right';

  return (
    <div className={`py-20 lg:py-28 ${bgClasses}`}>
      <div className="max-w-6xl mx-auto px-6">
        <div className={`grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center ${isImageRight ? '' : 'lg:grid-flow-dense'}`}>
          <div className={isImageRight ? 'order-1' : 'order-1 lg:order-2'}>
            <div className="space-y-6">
              {subheading && (
                <span className="eyebrow" style={{ color: 'var(--sandstone-light, #D3A574)' }}>
                  {subheading}
                </span>
              )}
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white leading-snug">
                {heading}
              </h2>
              <div className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed space-y-4">
                {content.split('\n').map((paragraph, i) => (
                  <p key={i}>{paragraph}</p>
                ))}
              </div>
              {buttonLabel && buttonUrl && (
                <div className="pt-2">
                  {typeof buttonUrl === 'string' && /^(https?:|\/\/|mailto:|tel:)/i.test(buttonUrl) ? (
                    <a
                      href={buttonUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-indigo-600 dark:text-amber-400 font-semibold hover:underline"
                    >
                      <span>{buttonLabel}</span>
                      <ArrowRight className="w-4 h-4" />
                    </a>
                  ) : (
                    <Link
                      to={buttonUrl}
                      className="inline-flex items-center gap-2 text-indigo-600 dark:text-amber-400 font-semibold hover:underline"
                    >
                      <span>{buttonLabel}</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className={isImageRight ? 'order-2' : 'order-2 lg:order-1'}>
            <div className="relative rounded-2xl overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-800">
              <img
                src={resolveImageUrl(imageUrl || '/office-glass-facade-amber.jpg')}
                alt={heading}
                className="w-full h-[400px] lg:h-[480px] object-cover transition-transform duration-700 hover:scale-105"
                loading="lazy"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = resolveImageUrl('/office-glass-facade-amber.jpg');
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
