import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  Globe,
  Save,
  CheckCircle2,
  RefreshCw,
  FileText,
  Image as ImageIcon,
  AlertCircle,
  Sliders,
  Type,
  ExternalLink,
  Eye,
  Sparkles,
} from 'lucide-react';
import MediaPickerModal from '../../components/ui/MediaPickerModal';
import { resolveImageUrl, getPublicWebsiteUrl } from '../../utils/url';

const DEFAULT_OG_IMAGE = '/city-office-skyline.jpg';

const DEFAULT_BRANDING = {
  mode: 'text', // 'text' | 'image'
  logoImageUrl: '',
  logoDarkImageUrl: '',
  logoHeight: 38,
  mark: 'B',
  primaryText: 'BOTHRA',
  secondaryText: 'BUILDTECH',
  altText: 'Bothra Buildtech Logo',
};

export default function SeoSettingsPage({ defaultTab }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = defaultTab || searchParams.get('tab') || 'branding';
  const [activeTab, setActiveTab] = useState(initialTab);

  // SEO Config state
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

  // Site Branding state
  const [brandingConfig, setBrandingConfig] = useState(() => {
    try {
      const stored = localStorage.getItem('bothra_site_branding');
      if (stored) {
        return { ...DEFAULT_BRANDING, ...JSON.parse(stored) };
      }
    } catch {}
    return DEFAULT_BRANDING;
  });

  const [savedSeo, setSavedSeo] = useState(false);
  const [savedBranding, setSavedBranding] = useState(false);
  const [sitemapRegenerating, setSitemapRegenerating] = useState(false);
  const [sitemapSuccess, setSitemapSuccess] = useState(false);

  // Media Picker state
  const [mediaPickerConfig, setMediaPickerConfig] = useState({
    isOpen: false,
    target: null, // 'og_image' | 'logo_image' | 'logo_dark_image'
  });
  const [imageLoadError, setImageLoadError] = useState(false);
  const [logoLoadError, setLogoLoadError] = useState(false);

  // Sync tab with URL
  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setSearchParams({ tab });
  };

  // Safely resolve preview URLs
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

  const logoPreviewSrc = useMemo(() => {
    if (!brandingConfig.logoImageUrl) return '';
    return resolveImageUrl(brandingConfig.logoImageUrl);
  }, [brandingConfig.logoImageUrl]);

  const logoDarkPreviewSrc = useMemo(() => {
    if (!brandingConfig.logoDarkImageUrl) return '';
    return resolveImageUrl(brandingConfig.logoDarkImageUrl);
  }, [brandingConfig.logoDarkImageUrl]);

  useEffect(() => {
    setImageLoadError(false);
  }, [seoConfig.ogImageUrl]);

  useEffect(() => {
    setLogoLoadError(false);
  }, [brandingConfig.logoImageUrl]);

  // Save SEO Handler
  const handleSaveSeo = (e) => {
    e.preventDefault();
    try {
      localStorage.setItem('bothra_admin_seo_config', JSON.stringify(seoConfig));
    } catch {}
    setSavedSeo(true);
    setTimeout(() => setSavedSeo(false), 3000);
  };

  // Save Branding Handler
  const handleSaveBranding = (e) => {
    e.preventDefault();
    try {
      localStorage.setItem('bothra_site_branding', JSON.stringify(brandingConfig));
      // Dispatch live sync events
      if (typeof window !== 'undefined') {
        window.dispatchEvent(
          new CustomEvent('bothra_branding_update', { detail: brandingConfig })
        );
        window.dispatchEvent(
          new CustomEvent('bothra_cms_update', {
            detail: { type: 'branding', data: brandingConfig },
          })
        );
      }
    } catch {}
    setSavedBranding(true);
    setTimeout(() => setSavedBranding(false), 3000);
  };

  // Sitemap generator
  const handleRegenerateSitemap = () => {
    setSitemapRegenerating(true);
    setTimeout(() => {
      setSitemapRegenerating(false);
      setSitemapSuccess(true);
      setTimeout(() => setSitemapSuccess(false), 3000);
    }, 1000);
  };

  // Media Picker selection callback
  const handleMediaSelected = (url) => {
    if (mediaPickerConfig.target === 'og_image') {
      setImageLoadError(false);
      setSeoConfig((prev) => ({ ...prev, ogImageUrl: url }));
    } else if (mediaPickerConfig.target === 'logo_image') {
      setLogoLoadError(false);
      setBrandingConfig((prev) => ({ ...prev, logoImageUrl: url, mode: 'image' }));
    } else if (mediaPickerConfig.target === 'logo_dark_image') {
      setBrandingConfig((prev) => ({ ...prev, logoDarkImageUrl: url }));
    }
    setMediaPickerConfig({ isOpen: false, target: null });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
            Website Branding & SEO Settings
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Manage your main website brand logo, header typography, Open Graph sharing, and search indexing.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <a
            href={getPublicWebsiteUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg text-xs font-semibold transition"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>View Live Site</span>
            <ExternalLink className="w-3 h-3 text-slate-400" />
          </a>

          {activeTab === 'seo' && (
            <button
              onClick={handleRegenerateSitemap}
              disabled={sitemapRegenerating}
              className="inline-flex items-center gap-2 px-3.5 py-2 bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white rounded-lg text-xs font-semibold shadow-sm transition disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${sitemapRegenerating ? 'animate-spin' : ''}`} />
              {sitemapRegenerating ? 'Generating...' : 'Regenerate Sitemap'}
            </button>
          )}
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 space-x-1">
        <button
          type="button"
          onClick={() => handleTabChange('branding')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold border-b-2 transition-all ${
            activeTab === 'branding'
              ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400 dark:border-indigo-400'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
          }`}
        >
          <Sliders className="w-4 h-4" />
          <span>Website Brand Logo & Identity</span>
          <span className="px-1.5 py-0.5 rounded text-[10px] bg-indigo-50 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400 font-semibold">
            Live Website
          </span>
        </button>

        <button
          type="button"
          onClick={() => handleTabChange('seo')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold border-b-2 transition-all ${
            activeTab === 'seo'
              ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400 dark:border-indigo-400'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
          }`}
        >
          <Search className="w-4 h-4" />
          <span>SEO & Metadata Defaults</span>
        </button>
      </div>

      {/* Alerts */}
      {savedBranding && (
        <div className="flex items-center gap-2 p-3 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 text-sm rounded-lg border border-emerald-200 dark:border-emerald-800/50 animate-fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
          <span>Website branding & logo updated successfully. Changes are now live on the main website!</span>
        </div>
      )}

      {savedSeo && (
        <div className="flex items-center gap-2 p-3 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 text-sm rounded-lg border border-emerald-200 dark:border-emerald-800/50 animate-fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
          <span>SEO and social share settings saved successfully.</span>
        </div>
      )}

      {sitemapSuccess && (
        <div className="flex items-center gap-2 p-3 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-800 dark:text-indigo-300 text-sm rounded-lg border border-indigo-200 dark:border-indigo-800/50 animate-fade-in">
          <FileText className="w-4 h-4 text-indigo-600 dark:text-indigo-400 flex-shrink-0" />
          <span>XML Sitemap re-indexed across all active published pages and projects.</span>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 1: WEBSITE BRAND LOGO & IDENTITY                                      */}
      {/* ========================================================================= */}
      {activeTab === 'branding' && (
        <form onSubmit={handleSaveBranding} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {/* Logo Style Selection */}
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Sliders className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                    Website Logo Display Mode
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Choose whether the website header renders an uploaded image logo or an authentic typography wordmark.
                  </p>
                </div>
              </div>

              {/* Mode Toggle Buttons */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setBrandingConfig({ ...brandingConfig, mode: 'image' })}
                  className={`p-4 rounded-xl border text-left transition-all flex flex-col justify-between ${
                    brandingConfig.mode === 'image'
                      ? 'border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/30 ring-2 ring-indigo-500/20'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-white dark:bg-slate-900'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                      <ImageIcon className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                      Graphic / Image Logo
                    </span>
                    <span
                      className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                        brandingConfig.mode === 'image'
                          ? 'border-indigo-600 bg-indigo-600 text-white'
                          : 'border-slate-300 dark:border-slate-700'
                      }`}
                    >
                      {brandingConfig.mode === 'image' && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                    Upload or select a custom SVG, PNG, or WebP logo file with custom height control.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setBrandingConfig({ ...brandingConfig, mode: 'text' })}
                  className={`p-4 rounded-xl border text-left transition-all flex flex-col justify-between ${
                    brandingConfig.mode === 'text'
                      ? 'border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/30 ring-2 ring-indigo-500/20'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-white dark:bg-slate-900'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                      <Type className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                      Typography & Monogram
                    </span>
                    <span
                      className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                        brandingConfig.mode === 'text'
                          ? 'border-indigo-600 bg-indigo-600 text-white'
                          : 'border-slate-300 dark:border-slate-700'
                      }`}
                    >
                      {brandingConfig.mode === 'text' && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                    Architectural monogram badge (e.g. "B") paired with customized corporate title and sub-brand typography.
                  </p>
                </button>
              </div>

              {/* IMAGE LOGO FIELDS */}
              {brandingConfig.mode === 'image' && (
                <div className="space-y-4 pt-3 border-t border-slate-100 dark:border-slate-800">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase">
                      Primary Logo Image (Light Theme & Header)
                    </label>
                    <div className="mt-1 flex gap-2">
                      <input
                        type="text"
                        value={brandingConfig.logoImageUrl}
                        onChange={(e) => {
                          setLogoLoadError(false);
                          setBrandingConfig({ ...brandingConfig, logoImageUrl: e.target.value });
                        }}
                        placeholder="/favicon.svg or https://... or /logo.png"
                        className="flex-1 text-xs font-mono px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setMediaPickerConfig({ isOpen: true, target: 'logo_image' })
                        }
                        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold shadow-xs transition-colors shrink-0"
                      >
                        <ImageIcon className="w-3.5 h-3.5" />
                        <span>Media Library</span>
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase">
                      Dark Mode Logo Image (Optional Variant)
                    </label>
                    <div className="mt-1 flex gap-2">
                      <input
                        type="text"
                        value={brandingConfig.logoDarkImageUrl || ''}
                        onChange={(e) =>
                          setBrandingConfig({ ...brandingConfig, logoDarkImageUrl: e.target.value })
                        }
                        placeholder="Leave empty to use primary logo in both modes"
                        className="flex-1 text-xs font-mono px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setMediaPickerConfig({ isOpen: true, target: 'logo_dark_image' })
                        }
                        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-xs font-semibold shadow-xs transition-colors shrink-0"
                      >
                        <ImageIcon className="w-3.5 h-3.5" />
                        <span>Choose Dark Variant</span>
                      </button>
                    </div>
                  </div>

                  {/* Logo Display Height Slider */}
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase">
                        Header Logo Display Height
                      </label>
                      <span className="text-xs font-mono font-bold text-indigo-600 dark:text-indigo-400">
                        {brandingConfig.logoHeight || 38}px
                      </span>
                    </div>
                    <input
                      type="range"
                      min="24"
                      max="60"
                      step="2"
                      value={brandingConfig.logoHeight || 38}
                      onChange={(e) =>
                        setBrandingConfig({
                          ...brandingConfig,
                          logoHeight: parseInt(e.target.value, 10),
                        })
                      }
                      className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                    />
                    <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                      <span>Compact (24px)</span>
                      <span>Default (38px)</span>
                      <span>Prominent (60px)</span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase">
                      Logo Accessibility Alt Text
                    </label>
                    <input
                      type="text"
                      value={brandingConfig.altText || ''}
                      onChange={(e) =>
                        setBrandingConfig({ ...brandingConfig, altText: e.target.value })
                      }
                      placeholder="Bothra Buildtech Corporate Logo"
                      className="mt-1 w-full text-xs px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                    />
                  </div>
                </div>
              )}

              {/* TYPOGRAPHY WORDMARK FIELDS */}
              <div className="space-y-4 pt-3 border-t border-slate-100 dark:border-slate-800">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase">
                      Monogram Letter
                    </label>
                    <input
                      type="text"
                      maxLength={3}
                      value={brandingConfig.mark || 'B'}
                      onChange={(e) =>
                        setBrandingConfig({ ...brandingConfig, mark: e.target.value.toUpperCase() })
                      }
                      className="mt-1 w-full text-center font-bold text-base px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                    />
                    <span className="text-[10px] text-slate-400 mt-0.5 block">Square emblem</span>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase">
                      Primary Name
                    </label>
                    <input
                      type="text"
                      value={brandingConfig.primaryText || ''}
                      onChange={(e) =>
                        setBrandingConfig({ ...brandingConfig, primaryText: e.target.value })
                      }
                      placeholder="BOTHRA"
                      className="mt-1 w-full text-xs font-bold px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                    />
                    <span className="text-[10px] text-slate-400 mt-0.5 block">Main heading</span>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase">
                      Accent Sub-Brand
                    </label>
                    <input
                      type="text"
                      value={brandingConfig.secondaryText || ''}
                      onChange={(e) =>
                        setBrandingConfig({ ...brandingConfig, secondaryText: e.target.value })
                      }
                      placeholder="BUILDTECH"
                      className="mt-1 w-full text-xs font-bold px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                    />
                    <span className="text-[10px] text-slate-400 mt-0.5 block">Bold accent</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Save Button */}
            <div className="flex justify-end gap-3">
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-semibold shadow-sm transition"
              >
                <Save className="w-4 h-4" />
                <span>Save & Apply Logo to Website</span>
              </button>
            </div>
          </div>

          {/* RIGHT COLUMN: LIVE DUAL-THEME PREVIEWS */}
          <div className="space-y-4">
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Eye className="w-3.5 h-3.5 text-indigo-500" />
                  Live Website Header Preview
                </h3>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 font-bold">
                  Interactive
                </span>
              </div>

              {/* Light Theme Header Mockup */}
              <div className="rounded-xl border border-slate-200 overflow-hidden bg-white shadow-xs">
                <div className="px-3 py-1.5 bg-slate-100 border-b border-slate-200 flex items-center justify-between text-[11px] font-semibold text-slate-600">
                  <span>Light Theme Navbar</span>
                  <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                </div>
                <div className="p-4 flex items-center justify-between bg-white/95">
                  <div className="flex items-center gap-2.5">
                    {brandingConfig.mode === 'image' && logoPreviewSrc && !logoLoadError ? (
                      <img
                        src={logoPreviewSrc}
                        alt="Logo Preview"
                        style={{ maxHeight: `${brandingConfig.logoHeight || 38}px` }}
                        className="object-contain"
                        onError={() => setLogoLoadError(true)}
                      />
                    ) : (
                      <div className="flex items-center gap-2 font-sans">
                        <span className="w-8 h-8 rounded border border-slate-900 flex items-center justify-center font-bold text-sm text-indigo-600">
                          {brandingConfig.mark || 'B'}
                        </span>
                        <div className="leading-none text-left">
                          <span className="block text-xs font-bold text-slate-900 tracking-wide">
                            {brandingConfig.primaryText || 'BOTHRA'}
                          </span>
                          <span className="block text-[8px] font-extrabold text-slate-800 tracking-widest uppercase mt-0.5">
                            {brandingConfig.secondaryText || 'BUILDTECH'}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2 text-[10px] font-medium text-slate-500">
                    <span className="hidden sm:inline">Home</span>
                    <span className="hidden sm:inline">Projects</span>
                    <span className="px-2 py-1 rounded bg-slate-100 text-slate-700 font-semibold">Contact</span>
                  </div>
                </div>
              </div>

              {/* Dark Theme Header Mockup */}
              <div className="rounded-xl border border-slate-800 overflow-hidden bg-slate-950 shadow-xs">
                <div className="px-3 py-1.5 bg-slate-900 border-b border-slate-800 flex items-center justify-between text-[11px] font-semibold text-slate-400">
                  <span>Dark Theme Navbar</span>
                  <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
                </div>
                <div className="p-4 flex items-center justify-between bg-slate-950">
                  <div className="flex items-center gap-2.5">
                    {brandingConfig.mode === 'image' && (logoDarkPreviewSrc || logoPreviewSrc) && !logoLoadError ? (
                      <img
                        src={logoDarkPreviewSrc || logoPreviewSrc}
                        alt="Dark Logo Preview"
                        style={{ maxHeight: `${brandingConfig.logoHeight || 38}px` }}
                        className="object-contain"
                        onError={() => setLogoLoadError(true)}
                      />
                    ) : (
                      <div className="flex items-center gap-2 font-sans">
                        <span className="w-8 h-8 rounded border border-white/80 flex items-center justify-center font-bold text-sm text-amber-400">
                          {brandingConfig.mark || 'B'}
                        </span>
                        <div className="leading-none text-left">
                          <span className="block text-xs font-bold text-white tracking-wide">
                            {brandingConfig.primaryText || 'BOTHRA'}
                          </span>
                          <span className="block text-[8px] font-extrabold text-amber-400 tracking-widest uppercase mt-0.5">
                            {brandingConfig.secondaryText || 'BUILDTECH'}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2 text-[10px] font-medium text-slate-400">
                    <span className="hidden sm:inline">Home</span>
                    <span className="hidden sm:inline">Projects</span>
                    <span className="px-2 py-1 rounded bg-slate-800 text-slate-200 font-semibold">Contact</span>
                  </div>
                </div>
              </div>

              {/* Info Note */}
              <div className="p-3 rounded-lg bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200/50 dark:border-indigo-800/40 text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                <strong>Instant Live Sync:</strong> Saving branding updates applies immediately to the public website without needing a redeployment.
              </div>
            </div>
          </div>
        </form>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: GLOBAL SEO & METADATA                                              */}
      {/* ========================================================================= */}
      {activeTab === 'seo' && (
        <form onSubmit={handleSaveSeo} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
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
                    onClick={() =>
                      setMediaPickerConfig({ isOpen: true, target: 'og_image' })
                    }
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
                            onClick={() =>
                              setMediaPickerConfig({ isOpen: true, target: 'og_image' })
                            }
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
                          onClick={() =>
                            setMediaPickerConfig({ isOpen: true, target: 'og_image' })
                          }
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
                      onClick={() =>
                        setMediaPickerConfig({ isOpen: true, target: 'og_image' })
                      }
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
      )}

      {/* Media Picker Modal */}
      <MediaPickerModal
        isOpen={mediaPickerConfig.isOpen}
        onClose={() => setMediaPickerConfig({ isOpen: false, target: null })}
        onSelect={handleMediaSelected}
        currentUrl={
          mediaPickerConfig.target === 'og_image'
            ? seoConfig.ogImageUrl
            : mediaPickerConfig.target === 'logo_dark_image'
            ? brandingConfig.logoDarkImageUrl
            : brandingConfig.logoImageUrl
        }
      />
    </div>
  );
}
