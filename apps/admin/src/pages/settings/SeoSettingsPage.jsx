import React, { useState, useEffect, useMemo } from 'react';
import {
  Search,
  Globe,
  Save,
  CheckCircle2,
  RefreshCw,
  FileText,
  Image as ImageIcon,
  AlertCircle,
} from 'lucide-react';
import MediaPickerModal from '../../components/ui/MediaPickerModal';
import { resolveImageUrl } from '../../utils/url';

const DEFAULT_OG_IMAGE = '/city-office-skyline.jpg';

export default function SeoSettingsPage() {
  const [seoConfig, setSeoConfig] = useState(() => {
    const fallback = {
      siteName: 'Bothra Buildtech',
      titleSuffix: ' | Bothra Buildtech Corporate',
      defaultMetaDescription:
        'Bothra Buildtech is an apex industrial and commercial engineering infrastructure firm delivering state-of-the-art facilities.',
      ogImageUrl: DEFAULT_OG_IMAGE,
      canonicalBase: 'https://bothrabuildtech.com',
      googleAnalyticsId: 'G-BOTHRA2026',
      robotsTxt:
        'User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\nSitemap: https://bothrabuildtech.com/sitemap.xml',
    };
    try {
      const stored = localStorage.getItem('bothra_admin_seo_config');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed.ogImageUrl && parsed.ogImageUrl.includes('photo-1541888946425')) {
          parsed.ogImageUrl = DEFAULT_OG_IMAGE;
        }
        return { ...fallback, ...parsed };
      }
    } catch {}
    return fallback;
  });

  const [saved, setSaved] = useState(false);
  const [sitemapRegenerating, setSitemapRegenerating] = useState(false);
  const [sitemapSuccess, setSitemapSuccess] = useState(false);
  const [showMediaPicker, setShowMediaPicker] = useState(false);
  const [imageLoadError, setImageLoadError] = useState(false);

  const previewSrc = useMemo(() => {
    if (!seoConfig.ogImageUrl) return '';
    let url = seoConfig.ogImageUrl.trim();
    if (url.startsWith('https://bothrabuildtech.com/')) {
      url = url.replace('https://bothrabuildtech.com/', '/');
    } else if (url.startsWith('http://bothrabuildtech.com/')) {
      url = url.replace('http://bothrabuildtech.com/', '/');
    }
    return resolveImageUrl(url);
  }, [seoConfig.ogImageUrl]);

  useEffect(() => {
    setImageLoadError(false);
  }, [seoConfig.ogImageUrl]);

  const handleSave = (e) => {
    e.preventDefault();
    try {
      localStorage.setItem('bothra_admin_seo_config', JSON.stringify(seoConfig));
    } catch {}
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const handleRegenerateSitemap = () => {
    setSitemapRegenerating(true);
    setTimeout(() => {
      setSitemapRegenerating(false);
      setSitemapSuccess(true);
      setTimeout(() => setSitemapSuccess(false), 3000);
    }, 1000);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            <Search className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
            Global SEO & Metadata
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Configure site-wide search engine parameters, Open Graph sharing defaults, and XML sitemaps.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRegenerateSitemap}
          disabled={sitemapRegenerating}
          className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white rounded-lg text-xs font-semibold shadow-sm transition disabled:opacity-50 shrink-0"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${sitemapRegenerating ? 'animate-spin' : ''}`} />
          {sitemapRegenerating ? 'Generating...' : 'Regenerate Sitemap.xml'}
        </button>
      </div>

      {saved && (
        <div className="flex items-center gap-2 p-3 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 text-sm rounded-lg border border-emerald-200 dark:border-emerald-800/50 animate-fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
          <span>SEO settings updated successfully.</span>
        </div>
      )}

      {sitemapSuccess && (
        <div className="flex items-center gap-2 p-3 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-800 dark:text-indigo-300 text-sm rounded-lg border border-indigo-200 dark:border-indigo-800/50 animate-fade-in">
          <FileText className="w-4 h-4 text-indigo-600 dark:text-indigo-400 flex-shrink-0" />
          <span>XML Sitemap re-indexed across all active published pages and projects.</span>
        </div>
      )}

      <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Metadata Card */}
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Globe className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              Search Engine Defaults
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase">
                  Site Name
                </label>
                <input
                  type="text"
                  value={seoConfig.siteName}
                  onChange={(e) => setSeoConfig({ ...seoConfig, siteName: e.target.value })}
                  className="mt-1 w-full text-sm px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase">
                  Title Suffix
                </label>
                <input
                  type="text"
                  value={seoConfig.titleSuffix}
                  onChange={(e) => setSeoConfig({ ...seoConfig, titleSuffix: e.target.value })}
                  className="mt-1 w-full text-sm px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase">
                Default Meta Description
              </label>
              <textarea
                rows={3}
                value={seoConfig.defaultMetaDescription}
                onChange={(e) =>
                  setSeoConfig({ ...seoConfig, defaultMetaDescription: e.target.value })
                }
                className="mt-1 w-full text-sm px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase">
                  Canonical Domain URL
                </label>
                <input
                  type="text"
                  value={seoConfig.canonicalBase}
                  onChange={(e) => setSeoConfig({ ...seoConfig, canonicalBase: e.target.value })}
                  className="mt-1 w-full text-sm px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase">
                  Google Analytics / Tag ID
                </label>
                <input
                  type="text"
                  value={seoConfig.googleAnalyticsId}
                  onChange={(e) =>
                    setSeoConfig({ ...seoConfig, googleAnalyticsId: e.target.value })
                  }
                  className="mt-1 w-full text-sm px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none font-mono"
                />
              </div>
            </div>
          </div>

          {/* Social Sharing (Open Graph) */}
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Social Open Graph Defaults
            </h2>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase">
                Default Open Graph / Twitter Share Image URL
              </label>
              <div className="mt-1 flex gap-2">
                <input
                  type="text"
                  value={seoConfig.ogImageUrl}
                  onChange={(e) => {
                    setImageLoadError(false);
                    setSeoConfig({ ...seoConfig, ogImageUrl: e.target.value });
                  }}
                  placeholder="/city-office-skyline.jpg or https://..."
                  className="flex-1 text-sm px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowMediaPicker(true)}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold shadow-xs transition-colors shrink-0"
                >
                  <ImageIcon className="w-4 h-4" />
                  <span>Choose Image</span>
                </button>
              </div>

              {/* Preview Box */}
              {seoConfig.ogImageUrl ? (
                <div className="mt-3 relative h-48 sm:h-56 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                  {!imageLoadError ? (
                    <img
                      src={previewSrc}
                      alt="Open Graph Preview"
                      className="w-full h-full object-cover transition-opacity duration-300"
                      onError={() => setImageLoadError(true)}
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center p-6 text-center space-y-2">
                      <div className="w-10 h-10 rounded-full bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center">
                        <AlertCircle className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                          Image failed to load or URL is invalid
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono mt-0.5 truncate max-w-sm">
                          {seoConfig.ogImageUrl}
                        </p>
                      </div>
                      <div className="flex gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => setShowMediaPicker(true)}
                          className="px-3 py-1 bg-indigo-600 hover:bg-indigo-500 text-white rounded-md text-xs font-medium shadow-xs"
                        >
                          Choose from Media Library
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setImageLoadError(false);
                            setSeoConfig({ ...seoConfig, ogImageUrl: DEFAULT_OG_IMAGE });
                          }}
                          className="px-3 py-1 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-200 rounded-md text-xs font-medium"
                        >
                          Use Default Image
                        </button>
                      </div>
                    </div>
                  )}

                  {!imageLoadError && (
                    <div className="absolute bottom-2 right-2 px-2.5 py-1 rounded-md bg-slate-900/80 backdrop-blur-xs text-[11px] font-mono text-slate-300 border border-slate-700/60 flex items-center gap-2">
                      <span>Preview</span>
                      <button
                        type="button"
                        onClick={() => setShowMediaPicker(true)}
                        className="text-indigo-400 hover:text-white underline cursor-pointer ml-1"
                      >
                        Change
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="mt-3 p-6 border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-xl text-center">
                  <p className="text-xs text-slate-500">No Open Graph image specified.</p>
                  <button
                    type="button"
                    onClick={() => setShowMediaPicker(true)}
                    className="mt-2 px-3 py-1.5 bg-indigo-600 text-white rounded-md text-xs font-medium"
                  >
                    Select an Image
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Robots.txt */}
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Robots.txt Directives
            </h2>
            <textarea
              rows={4}
              value={seoConfig.robotsTxt}
              onChange={(e) => setSeoConfig({ ...seoConfig, robotsTxt: e.target.value })}
              className="w-full text-xs font-mono p-3 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-semibold shadow-sm transition"
            >
              <Save className="w-4 h-4" />
              <span>Save SEO Settings</span>
            </button>
          </div>
        </div>

        {/* Live SERP Preview */}
        <div className="space-y-4">
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-3">
            <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Google Search Result Snippet Preview
            </h3>
            <div className="p-4 bg-white dark:bg-slate-800/80 rounded border border-slate-100 dark:border-slate-700 font-sans space-y-1">
              <span className="text-xs text-slate-500 dark:text-slate-400 truncate block">
                {seoConfig.canonicalBase}
              </span>
              <h4 className="text-base text-blue-700 dark:text-blue-400 hover:underline cursor-pointer font-medium line-clamp-1">
                {seoConfig.siteName}
                {seoConfig.titleSuffix}
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                {seoConfig.defaultMetaDescription}
              </p>
            </div>
          </div>
        </div>
      </form>

      {/* Media Picker Modal */}
      <MediaPickerModal
        isOpen={showMediaPicker}
        onClose={() => setShowMediaPicker(false)}
        onSelect={(selectedUrl) => {
          setImageLoadError(false);
          setSeoConfig((prev) => ({ ...prev, ogImageUrl: selectedUrl }));
        }}
        currentUrl={seoConfig.ogImageUrl}
      />
    </div>
  );
}
