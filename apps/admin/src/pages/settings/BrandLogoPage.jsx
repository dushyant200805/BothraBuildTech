import React, { useState, useEffect, useMemo } from 'react';
import {
  Sparkles,
  Save,
  CheckCircle2,
  Image as ImageIcon,
  Sliders,
  Type,
  ExternalLink,
  Eye,
} from 'lucide-react';
import MediaPickerModal from '../../components/ui/MediaPickerModal';
import { resolveImageUrl, getPublicWebsiteUrl } from '../../utils/url';

const DEFAULT_BRANDING = {
  mode: 'text', // 'text' | 'image'
  logoImageUrl: '',
  logoDarkImageUrl: '',
  faviconUrl: '',
  logoHeight: 38,
  footerLogoHeight: 48,
  mark: 'B',
  primaryText: 'BOTHRA',
  secondaryText: 'BUILDTECH',
  altText: 'Bothra Buildtech Logo',
};

export default function BrandLogoPage() {
  const [brandingConfig, setBrandingConfig] = useState(() => {
    try {
      const stored = localStorage.getItem('bothra_site_branding');
      if (stored) {
        return { ...DEFAULT_BRANDING, ...JSON.parse(stored) };
      }
    } catch {}
    return DEFAULT_BRANDING;
  });

  const [saved, setSaved] = useState(false);
  const [mediaPickerConfig, setMediaPickerConfig] = useState({
    isOpen: false,
    target: null, // 'logo_image' | 'logo_dark_image'
  });
  const [logoLoadError, setLogoLoadError] = useState(false);

  const logoPreviewSrc = useMemo(() => {
    if (!brandingConfig.logoImageUrl) return '';
    return resolveImageUrl(brandingConfig.logoImageUrl);
  }, [brandingConfig.logoImageUrl]);

  const logoDarkPreviewSrc = useMemo(() => {
    if (!brandingConfig.logoDarkImageUrl) return '';
    return resolveImageUrl(brandingConfig.logoDarkImageUrl);
  }, [brandingConfig.logoDarkImageUrl]);

  const faviconPreviewSrc = useMemo(() => {
    if (!brandingConfig.faviconUrl) return '';
    return resolveImageUrl(brandingConfig.faviconUrl);
  }, [brandingConfig.faviconUrl]);

  useEffect(() => {
    setLogoLoadError(false);
  }, [brandingConfig.logoImageUrl]);

  const handleSave = (e) => {
    e.preventDefault();
    try {
      localStorage.setItem('bothra_site_branding', JSON.stringify(brandingConfig));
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
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const handleMediaSelected = (url) => {
    if (mediaPickerConfig.target === 'logo_image') {
      setLogoLoadError(false);
      setBrandingConfig((prev) => ({ ...prev, logoImageUrl: url, mode: 'image' }));
    } else if (mediaPickerConfig.target === 'logo_dark_image') {
      setBrandingConfig((prev) => ({ ...prev, logoDarkImageUrl: url }));
    } else if (mediaPickerConfig.target === 'favicon') {
      setBrandingConfig((prev) => ({ ...prev, faviconUrl: url }));
    }
    setMediaPickerConfig({ isOpen: false, target: null });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-amber-500" />
            Website Brand Logo
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Manage the brand logo for the entire website. Changes apply immediately to the website header.
          </p>
        </div>

        <a
          href={getPublicWebsiteUrl()}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg text-xs font-semibold transition shrink-0"
        >
          <Eye className="w-3.5 h-3.5" />
          <span>View Live Site</span>
          <ExternalLink className="w-3 h-3 text-slate-400" />
        </a>
      </div>

      {saved && (
        <div className="flex items-center gap-2 p-3 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 text-sm rounded-lg border border-emerald-200 dark:border-emerald-800/50 animate-fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
          <span>Website brand logo updated successfully. Changes are now live across the website!</span>
        </div>
      )}

      <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Logo Display Mode Card */}
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-5">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Sliders className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                Logo Display Mode
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Choose how your logo is displayed in the main website header.
              </p>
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
                  Upload an SVG, PNG, or WebP logo graphic from Media Library with adjustable height.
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
                  Classic monogram emblem (e.g. &ldquo;B&rdquo;) paired with primary corporate title and bold accent.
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
                    Dark Mode Logo Variant (Optional)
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

                {/* Display Height Slider */}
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

                {/* Footer Logo Display Height Slider */}
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase">
                      Footer Logo Display Height
                    </label>
                    <span className="text-xs font-mono font-bold text-indigo-600 dark:text-indigo-400">
                      {brandingConfig.footerLogoHeight || 48}px
                    </span>
                  </div>
                  <input
                    type="range"
                    min="24"
                    max="120"
                    step="2"
                    value={brandingConfig.footerLogoHeight || 48}
                    onChange={(e) =>
                      setBrandingConfig({
                        ...brandingConfig,
                        footerLogoHeight: parseInt(e.target.value, 10),
                      })
                    }
                    className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                    <span>Compact (24px)</span>
                    <span>Default (48px)</span>
                    <span>Large (120px)</span>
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
              <strong>Single Centralized Placement:</strong> Changing the website logo here updates it globally in the website header navbar without having to edit individual pages.
            </div>
          </div>
          {/* Website Favicon Card */}
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <ImageIcon className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  Website Favicon
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Upload or select a favicon. It automatically scales to fit standard browser tab sizes (16×16, 32×32).
                </p>
              </div>
              <div className="flex items-center gap-2">
                {brandingConfig.faviconUrl && (
                  <button
                    type="button"
                    onClick={() => setBrandingConfig((prev) => ({ ...prev, faviconUrl: '' }))}
                    className="px-3 py-1.5 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg border border-rose-200 dark:border-rose-800/50 transition"
                  >
                    Remove
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setMediaPickerConfig({ isOpen: true, target: 'favicon' })}
                  className="px-3.5 py-1.5 text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition"
                >
                  {brandingConfig.faviconUrl ? 'Change Favicon' : 'Select Favicon'}
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-6 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/60">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-center overflow-hidden p-1">
                  {faviconPreviewSrc ? (
                    <img
                      src={faviconPreviewSrc}
                      alt="Favicon 32x32 preview"
                      className="w-8 h-8 object-contain"
                    />
                  ) : (
                    <span className="text-xs font-bold text-slate-400">32</span>
                  )}
                </div>
                <div className="text-xs">
                  <div className="font-semibold text-slate-700 dark:text-slate-200">32×32 Preview</div>
                  <div className="text-slate-400">Auto-fit contain</div>
                </div>
              </div>

              <div className="flex items-center gap-2 px-3 py-1.5 rounded-t-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-sm">
                {faviconPreviewSrc ? (
                  <img
                    src={faviconPreviewSrc}
                    alt="Browser tab favicon preview"
                    className="w-4 h-4 object-contain shrink-0"
                  />
                ) : (
                  <span className="w-4 h-4 rounded-sm bg-amber-500 text-slate-950 text-[10px] font-black flex items-center justify-center shrink-0">
                    {brandingConfig.mark || 'B'}
                  </span>
                )}
                <span className="text-xs font-medium text-slate-700 dark:text-slate-200 truncate max-w-[160px]">
                  Bothra Buildtech
                </span>
              </div>
            </div>
          </div>
        </div>
      </form>

      {/* Media Picker Modal */}
      <MediaPickerModal
        isOpen={mediaPickerConfig.isOpen}
        onClose={() => setMediaPickerConfig({ isOpen: false, target: null })}
        onSelect={handleMediaSelected}
        currentUrl={
          mediaPickerConfig.target === 'logo_dark_image'
            ? brandingConfig.logoDarkImageUrl
            : mediaPickerConfig.target === 'favicon'
              ? brandingConfig.faviconUrl
              : brandingConfig.logoImageUrl
        }
      />
    </div>
  );
}
