import React, { useState } from 'react';
import { Search, Globe, Save, CheckCircle2, RefreshCw, FileText } from 'lucide-react';

export default function SeoSettingsPage() {
  const [seoConfig, setSeoConfig] = useState({
    siteName: 'Bothra Buildtech',
    titleSuffix: ' | Bothra Buildtech Corporate',
    defaultMetaDescription: 'Bothra Buildtech is an apex industrial and commercial engineering infrastructure firm delivering state-of-the-art facilities.',
    ogImageUrl: 'https://images.unsplash.com/photo-1541888946425-d0fbb18615f8?auto=format&fit=crop&w=1200&q=80',
    canonicalBase: 'https://bothrabuildtech.com',
    googleAnalyticsId: 'G-BOTHRA2026',
    robotsTxt: 'User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\nSitemap: https://bothrabuildtech.com/sitemap.xml',
  });

  const [saved, setSaved] = useState(false);
  const [sitemapRegenerating, setSitemapRegenerating] = useState(false);
  const [sitemapSuccess, setSitemapSuccess] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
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
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            <Search className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
            Global SEO & Metadata
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Configure site-wide search engine parameters, Open Graph defaults, and XML sitemaps.
          </p>
        </div>

        <button
          onClick={handleRegenerateSitemap}
          disabled={sitemapRegenerating}
          className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white rounded-lg text-xs font-semibold shadow-sm transition disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${sitemapRegenerating ? 'animate-spin' : ''}`} />
          {sitemapRegenerating ? 'Generating...' : 'Regenerate Sitemap.xml'}
        </button>
      </div>

      {saved && (
        <div className="flex items-center gap-2 p-3 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 text-sm rounded-lg border border-emerald-200 dark:border-emerald-800/50">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
          <span>SEO settings updated successfully.</span>
        </div>
      )}

      {sitemapSuccess && (
        <div className="flex items-center gap-2 p-3 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-800 dark:text-indigo-300 text-sm rounded-lg border border-indigo-200 dark:border-indigo-800/50">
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

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase">
                Canonical Base URL
              </label>
              <input
                type="url"
                value={seoConfig.canonicalBase}
                onChange={(e) => setSeoConfig({ ...seoConfig, canonicalBase: e.target.value })}
                className="mt-1 w-full text-sm px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>
          </div>

          {/* Social / Open Graph */}
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Social Open Graph Defaults</h2>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase">
                Default Open Graph / Twitter Share Image URL
              </label>
              <input
                type="text"
                value={seoConfig.ogImageUrl}
                onChange={(e) => setSeoConfig({ ...seoConfig, ogImageUrl: e.target.value })}
                className="mt-1 w-full text-sm px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
              />
              {seoConfig.ogImageUrl && (
                <div className="mt-2 h-32 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800">
                  <img
                    src={seoConfig.ogImageUrl}
                    alt="OG Preview"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Robots.txt */}
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Robots.txt Directives</h2>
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
              Save SEO Settings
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
    </div>
  );
}
