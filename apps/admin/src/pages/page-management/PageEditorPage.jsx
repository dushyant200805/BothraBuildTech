import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Save,
  Globe,
  Eye,
  History,
  Layers,
  Search,
  Menu,
  CheckCircle2,
  AlertCircle,
  Plus,
  Image as ImageIcon,
  RotateCcw,
} from 'lucide-react';
import { PAGE_TEMPLATES } from '@bothra/api-contracts';
import pagesService from '../../services/pagesService';
import navigationService from '../../services/navigationService';
import SectionSelectorModal from '../../components/cms/SectionSelectorModal';
import SectionConfigModal from '../../components/cms/SectionConfigModal';
import SectionItemCard from '../../components/cms/SectionItemCard';
import MediaPickerModal from '../../components/ui/MediaPickerModal';
import PreviewModal from '../../components/ui/PreviewModal';

export default function PageEditorPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isNew = !id;

  const [searchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState(searchParams.get('tab') || 'general'); // general, builder, seo, navigation, publishing
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: null, text: '' });
  const [menus, setMenus] = useState([]);
  const [revisions, setRevisions] = useState([]);

  // Form State
  const [form, setForm] = useState({
    title: '',
    slug: '',
    excerpt: '',
    template_key: 'standard',
    featured_image: '',
    status: 'draft',
    is_indexable: true,
    seo_title: '',
    seo_description: '',
    og_image: '',
    canonical_url: '',
    navigation_label: '',
    show_in_navigation: false,
    navigation_menu_id: '',
    navigation_order: 0,
    sections: [],
  });

  // Modal states
  const [showSectionSelector, setShowSectionSelector] = useState(false);
  const [configModal, setConfigModal] = useState({ isOpen: false, section: null, index: null });
  const [mediaPickerField, setMediaPickerField] = useState(null);
  const [previewState, setPreviewState] = useState({ isOpen: false, url: '', title: '' });

  useEffect(() => {
    navigationService.getMenus().then(res => {
      if (res.success && res.data) setMenus(res.data);
    });

    if (!isNew) {
      loadPageData();
    }
  }, [id]);

  const loadPageData = async () => {
    setLoading(true);
    const res = await pagesService.getPage(id);
    setLoading(false);

    if (res.success && res.data) {
      const p = res.data;
      setForm({
        title: p.title || '',
        slug: p.slug || '',
        excerpt: p.excerpt || '',
        template_key: p.template_key || 'standard',
        featured_image: p.featured_image || '',
        status: p.status || 'draft',
        is_indexable: p.is_indexable ?? true,
        seo_title: p.seo_title || '',
        seo_description: p.seo_description || '',
        og_image: p.og_image || '',
        canonical_url: p.canonical_url || '',
        navigation_label: p.navigation_label || '',
        show_in_navigation: p.show_in_navigation || false,
        navigation_menu_id: p.navigation_menu_id || '',
        navigation_order: p.navigation_order || 0,
        sections: p.sections || [],
      });
      setRevisions(p.revisions || []);
    }
  };

  const handleTitleChange = (e) => {
    const newTitle = e.target.value;
    setForm(prev => {
      const updates = { title: newTitle };
      // Auto-suggest slug only when creating new page
      if (isNew) {
        updates.slug = newTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
        updates.navigation_label = newTitle;
        updates.seo_title = `${newTitle} | Bothra Buildtech`;
      }
      return { ...prev, ...updates };
    });
  };

  const handleSave = async (overrideStatus = null) => {
    setSaving(true);
    setMessage({ type: null, text: '' });

    const payload = {
      ...form,
      status: overrideStatus || form.status,
    };

    let res;
    if (isNew) {
      res = await pagesService.createPage(payload);
    } else {
      res = await pagesService.updatePage(id, payload);
    }

    setSaving(false);

    if (res.success) {
      setMessage({ type: 'success', text: res.message || 'Page saved successfully.' });
      if (isNew && res.data?.id) {
        navigate(`/pages/${res.data.id}/edit`, { replace: true });
      } else {
        loadPageData();
      }
    } else {
      setMessage({ type: 'error', text: res.message || 'Error persisting page changes.' });
    }
  };

  // Section builder operations
  const handleInsertSection = (secDef) => {
    const newSection = {
      section_type: secDef.type,
      section_data: { ...(secDef.defaultData || {}) },
      display_order: form.sections.length + 1,
      is_enabled: true,
    };
    setForm(prev => ({
      ...prev,
      sections: [...prev.sections, newSection],
    }));
  };

  const handleMoveUp = (index) => {
    if (index === 0) return;
    const items = [...form.sections];
    const temp = items[index - 1];
    items[index - 1] = items[index];
    items[index] = temp;
    setForm(prev => ({ ...prev, sections: items }));
  };

  const handleMoveDown = (index) => {
    if (index === form.sections.length - 1) return;
    const items = [...form.sections];
    const temp = items[index + 1];
    items[index + 1] = items[index];
    items[index] = temp;
    setForm(prev => ({ ...prev, sections: items }));
  };

  const handleToggleEnabled = (index) => {
    const items = [...form.sections];
    items[index] = { ...items[index], is_enabled: !items[index].is_enabled };
    setForm(prev => ({ ...prev, sections: items }));
  };

  const handleRemoveSection = (index) => {
    const items = form.sections.filter((_, i) => i !== index);
    setForm(prev => ({ ...prev, sections: items }));
  };

  const handleSaveSectionSettings = (newData) => {
    if (configModal.index === null) return;
    const items = [...form.sections];
    items[configModal.index] = { ...items[configModal.index], section_data: newData };
    setForm(prev => ({ ...prev, sections: items }));
  };

  const handlePreviewTrigger = async () => {
    if (isNew) {
      alert('Please save the page as draft first before previewing.');
      return;
    }

    if (form.status === 'published') {
      setPreviewState({
        isOpen: true,
        url: `/${form.slug}`,
        title: form.title,
      });
    } else {
      const res = await pagesService.createPreview(id);
      if (res.success && res.preview_url) {
        setPreviewState({
          isOpen: true,
          url: res.preview_url,
          title: `[Draft] ${form.title}`,
        });
      }
    }
  };

  const handleRestoreRevision = async (revId) => {
    if (window.confirm('Restore page to this previous revision snapshot? Unsaved changes will be replaced.')) {
      const res = await pagesService.restoreRevision(id, revId);
      if (res.success) {
        loadPageData();
      }
    }
  };

  if (loading) {
    return (
      <div className="py-24 text-center">
        <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <span className="text-xs font-semibold uppercase text-slate-500 tracking-wider">Loading Page Editor...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-20 animate-fade-in">
      {/* Modern Unified Toolbar (Sticky & Cohesive) */}
      <div className="sticky top-0 z-20 backdrop-blur-md bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 rounded-2xl px-4 sm:px-5 py-2.5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/pages')}
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title="Back to Pages list"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                {isNew ? 'Create New Page' : `Edit: ${form.title}`}
              </h1>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200/80 dark:border-slate-700/80">
                /{form.slug || 'slug-placeholder'}
              </span>
              <span className={`inline-flex items-center gap-1.5 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                form.status === 'published'
                  ? 'bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-400 border border-emerald-200/60 dark:border-emerald-800/60'
                  : 'bg-amber-50 dark:bg-amber-950/70 text-amber-700 dark:text-amber-400 border border-amber-200/60 dark:border-amber-800/60'
              }`}>
                <span className={`w-1.5 h-1.5 rounded-full ${form.status === 'published' ? 'bg-emerald-500' : 'bg-amber-500'} animate-pulse`} />
                {form.status}
              </span>
            </div>
          </div>
        </div>

        {/* Global Action Bar */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handlePreviewTrigger}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-semibold border border-slate-200 dark:border-slate-700 transition-colors"
          >
            <Eye className="w-3.5 h-3.5 text-slate-500" />
            <span>Preview</span>
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave('draft')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-200/80 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-700 text-xs font-semibold disabled:opacity-50 transition-colors"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save Draft</span>
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave('published')}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-xs shadow-indigo-600/30 disabled:opacity-50 transition-all transform active:scale-95"
          >
            <Globe className="w-3.5 h-3.5" />
            <span>Publish Page</span>
          </button>
        </div>
      </div>

      {/* Status Alert */}
      {message.type && (
        <div className={`p-4 rounded-xl flex items-center gap-3 text-xs ${
          message.type === 'success'
            ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
            : 'bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
        }`}>
          {message.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          <span>{message.text}</span>
        </div>
      )}

      {/* Editor Navigation Tabs (5 Tabs) */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 overflow-x-auto gap-2">
        {[
          { key: 'general', label: '1. General', icon: Save },
          { key: 'builder', label: `2. Page Builder (${form.sections.length})`, icon: Layers },
          { key: 'seo', label: '3. SEO & Meta', icon: Search },
          { key: 'navigation', label: '4. Navigation', icon: Menu },
          { key: 'publishing', label: '5. Publishing & History', icon: History },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-2 px-5 py-3 text-xs sm:text-sm font-bold border-b-2 whitespace-nowrap transition-all ${
                isActive
                  ? 'border-indigo-600 text-indigo-600 dark:text-amber-400 bg-white/40 dark:bg-slate-900/40'
                  : 'border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: GENERAL */}
      {activeTab === 'general' && (
        <div className="admin-card p-6 sm:p-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                Page Title *
              </label>
              <input
                type="text"
                required
                value={form.title}
                onChange={handleTitleChange}
                className="admin-input"
                placeholder="e.g. Our Infrastructure"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                URL Slug *
              </label>
              <div className="flex items-center">
                <span className="px-3 py-2.5 rounded-l-lg bg-slate-100 dark:bg-slate-800 border border-r-0 border-slate-300 dark:border-slate-700 text-xs font-mono text-slate-500">
                  /
                </span>
                <input
                  type="text"
                  required
                  value={form.slug}
                  onChange={(e) => setForm({ ...form, slug: e.target.value })}
                  className="admin-input rounded-l-none font-mono"
                  placeholder="our-infrastructure"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
              Page Layout Template *
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              {PAGE_TEMPLATES.map((tmpl) => (
                <div
                  key={tmpl.key}
                  onClick={() => setForm({ ...form, template_key: tmpl.key })}
                  className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                    form.template_key === tmpl.key
                      ? 'border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/30'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
                  }`}
                >
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">{tmpl.name}</h4>
                  <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">{tmpl.description}</p>
                </div>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
              Page Summary / Excerpt
            </label>
            <textarea
              rows={3}
              value={form.excerpt}
              onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
              className="admin-input resize-none"
              placeholder="Brief summary used in index cards and fallback meta description..."
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
              Featured Image
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={form.featured_image}
                onChange={(e) => setForm({ ...form, featured_image: e.target.value })}
                className="admin-input flex-1"
                placeholder="/office-glass-facade-amber.jpg"
              />
              <button
                type="button"
                onClick={() => setMediaPickerField('featured_image')}
                className="px-4 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 text-xs font-semibold flex items-center gap-1.5"
              >
                <ImageIcon className="w-4 h-4" />
                <span>Media Picker</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: PAGE BUILDER */}
      {activeTab === 'builder' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Structured Section Builder</h3>
              <p className="text-xs text-slate-500">Add, configure, reorder, or disable sections without code changes.</p>
            </div>
            <button
              type="button"
              onClick={() => setShowSectionSelector(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-md transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Add Section</span>
            </button>
          </div>

          {form.sections.length === 0 ? (
            <div className="p-12 text-center border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl bg-white/50 dark:bg-slate-900/50">
              <Layers className="w-10 h-10 text-slate-400 mx-auto mb-3" />
              <h4 className="text-base font-bold text-slate-800 dark:text-slate-200">No sections added yet</h4>
              <p className="text-xs text-slate-500 mt-1 mb-6">Choose from Hero, Text & Image, Projects, Statistics, and more.</p>
              <button
                type="button"
                onClick={() => setShowSectionSelector(true)}
                className="px-5 py-2.5 rounded-lg bg-indigo-600 text-white font-bold text-xs"
              >
                Insert First Section
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {form.sections.map((section, idx) => (
                <SectionItemCard
                  key={idx}
                  section={section}
                  index={idx}
                  total={form.sections.length}
                  onMoveUp={handleMoveUp}
                  onMoveDown={handleMoveDown}
                  onToggleEnabled={handleToggleEnabled}
                  onRemove={handleRemoveSection}
                  onEdit={(sec, i) => setConfigModal({ isOpen: true, section: sec, index: i })}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: SEO */}
      {activeTab === 'seo' && (
        <div className="admin-card p-6 sm:p-8 space-y-6">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
              SEO Page Title
            </label>
            <input
              type="text"
              value={form.seo_title}
              onChange={(e) => setForm({ ...form, seo_title: e.target.value })}
              className="admin-input"
              placeholder="e.g. Modern Civil Construction & Infrastructure | Bothra Buildtech"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
              Meta Description (Search Snippet)
            </label>
            <textarea
              rows={3}
              value={form.seo_description}
              onChange={(e) => setForm({ ...form, seo_description: e.target.value })}
              className="admin-input resize-none"
              placeholder="Recommended 140-160 characters describing the page for Google results..."
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                Open Graph Image (Social Sharing)
              </label>
              <input
                type="text"
                value={form.og_image}
                onChange={(e) => setForm({ ...form, og_image: e.target.value })}
                className="admin-input"
                placeholder="/architecture-apartment-corner.jpg"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                Canonical URL
              </label>
              <input
                type="text"
                value={form.canonical_url}
                onChange={(e) => setForm({ ...form, canonical_url: e.target.value })}
                className="admin-input font-mono"
                placeholder="https://bothrabuildtech.com/..."
              />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center gap-3">
            <input
              type="checkbox"
              id="is_indexable"
              checked={form.is_indexable}
              onChange={(e) => setForm({ ...form, is_indexable: e.target.checked })}
              className="w-4 h-4 text-indigo-600 rounded"
            />
            <label htmlFor="is_indexable" className="text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
              Allow search engines to index this page and include in XML sitemap
            </label>
          </div>
        </div>
      )}

      {/* TAB 4: NAVIGATION */}
      {activeTab === 'navigation' && (
        <div className="admin-card p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <input
              type="checkbox"
              id="show_in_nav"
              checked={form.show_in_navigation}
              onChange={(e) => setForm({ ...form, show_in_navigation: e.target.checked })}
              className="w-5 h-5 text-indigo-600 rounded"
            />
            <div>
              <label htmlFor="show_in_nav" className="text-sm font-bold text-slate-900 dark:text-white cursor-pointer">
                Include in Website Navigation Menus
              </label>
              <p className="text-xs text-slate-500">When enabled, this page will automatically be linked in the selected menu.</p>
            </div>
          </div>

          {form.show_in_navigation && (
            <div className="space-y-6 pt-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                    Navigation Menu Destination
                  </label>
                  <select
                    value={form.navigation_menu_id}
                    onChange={(e) => setForm({ ...form, navigation_menu_id: e.target.value })}
                    className="admin-input"
                  >
                    <option value="">Select Navigation Menu...</option>
                    {menus.map(m => (
                      <option key={m.id} value={m.id}>{m.name} ({m.menu_key})</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                    Menu Display Label
                  </label>
                  <input
                    type="text"
                    value={form.navigation_label}
                    onChange={(e) => setForm({ ...form, navigation_label: e.target.value })}
                    className="admin-input"
                    placeholder="Short label (e.g. Infrastructure)"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                  Display Order Position
                </label>
                <input
                  type="number"
                  value={form.navigation_order}
                  onChange={(e) => setForm({ ...form, navigation_order: parseInt(e.target.value, 10) || 0 })}
                  className="admin-input w-36"
                  min="0"
                />
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 5: PUBLISHING & REVISIONS */}
      {activeTab === 'publishing' && (
        <div className="space-y-6">
          <div className="admin-card p-6 sm:p-8 space-y-6">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Publication Controls</h3>
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => handleSave('draft')}
                className="px-5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold hover:bg-slate-50"
              >
                Set Status: Draft
              </button>
              <button
                type="button"
                onClick={() => handleSave('published')}
                className="px-5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-sm"
              >
                Publish Live to Public
              </button>
              <button
                type="button"
                onClick={() => handleSave('archived')}
                className="px-5 py-2.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-white text-xs font-semibold"
              >
                Archive Page
              </button>
            </div>
          </div>

          {/* Revision History */}
          <div className="admin-card p-6 sm:p-8">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Audit Revision Snapshots</h3>
                <p className="text-xs text-slate-500">Every save generates an immutable snapshot you can inspect or restore.</p>
              </div>
            </div>

            {revisions.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">No previous revisions recorded yet.</p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {revisions.map((rev) => (
                  <div key={rev.id} className="py-3.5 flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-indigo-600 dark:text-amber-400">
                          Rev #{rev.revision_number}
                        </span>
                        <span className="text-xs text-slate-700 dark:text-slate-300 font-semibold">
                          {rev.notes || 'Content update'}
                        </span>
                      </div>
                      <span className="text-[11px] text-slate-400 block mt-0.5">
                        {new Date(rev.created_at).toLocaleString()} by {rev.creator?.name || 'Administrator'}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleRestoreRevision(rev.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-indigo-950 text-indigo-600 dark:text-amber-400 text-xs font-semibold transition-colors"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Restore This Snapshot</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Section Selector Modal */}
      <SectionSelectorModal
        isOpen={showSectionSelector}
        onClose={() => setShowSectionSelector(false)}
        onSelectSection={handleInsertSection}
      />

      {/* Section Configuration Modal */}
      <SectionConfigModal
        isOpen={configModal.isOpen}
        section={configModal.section}
        onClose={() => setConfigModal({ isOpen: false, section: null, index: null })}
        onSave={handleSaveSectionSettings}
      />

      {/* Media Picker Modal */}
      <MediaPickerModal
        isOpen={!!mediaPickerField}
        onClose={() => setMediaPickerField(null)}
        onSelect={(url) => {
          if (mediaPickerField) setForm(prev => ({ ...prev, [mediaPickerField]: url }));
        }}
        currentUrl={mediaPickerField ? form[mediaPickerField] : ''}
      />

      {/* Responsive Preview Modal */}
      <PreviewModal
        isOpen={previewState.isOpen}
        onClose={() => setPreviewState(prev => ({ ...prev, isOpen: false }))}
        previewUrl={previewState.url}
        title={previewState.title}
      />
    </div>
  );
}
