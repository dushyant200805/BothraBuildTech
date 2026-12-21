import React, { useState, useEffect, useCallback } from 'react';
import { Layers, Image as ImageIcon, Search, Grid3X3, MessageSquareQuote, Save, CheckCircle2, AlertCircle, ChevronDown, ChevronRight, Eye, EyeOff, ExternalLink } from 'lucide-react';
import ImageFieldControl from '../../components/ui/ImageFieldControl';
import apiClient from '../../services/apiClient';
import { projectsService } from '../../services/contentService';
import { SEED_PROJECTS, SEED_PAGES } from '../../services/fallbackData';
import { getPublicWebsiteUrl, resolveImageUrl } from '../../utils/url';

const DEFAULT_HERO = {
  subheading: 'Our work',
  heading: 'Projects, with purpose.',
  description: 'Browse our portfolio of developments and landmark projects built with architectural rigor and sustainable engineering.',
  imageUrl: '/architecture-white-tower.jpg',
  buttonLabel: '',
  buttonUrl: '/projects',
};

export default function ProjectsPageEditor() {
  const [hero, setHero] = useState(DEFAULT_HERO);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);
  const [expandedSections, setExpandedSections] = useState({ hero: true, directory: true, testimonials: false });
  const [sectionsEnabled, setSectionsEnabled] = useState({ hero: true, overview: true, directory: true, testimonials: true });

  const showToast = useCallback((type, message) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 3000);
  }, []);

  useEffect(() => {
    let mounted = true;

    const loadData = async () => {
      try {
        const pageRes = await apiClient.get('/public/pages/projects').catch(() => null);
        const pageData = pageRes?.data?.data || pageRes?.data;
        if (mounted && pageData?.sections) {
          const heroSec = pageData.sections.find((s) => s.id === 'sec_prj_hero' || s.id === 'sec_projects_hero');
          if (heroSec?.section_data || heroSec?.data) {
            const d = heroSec.section_data || heroSec.data;
            setHero((prev) => ({ ...prev, ...d }));
          }
          const visibility = {};
          pageData.sections.forEach((s) => {
            const id = s.id || '';
            if (id.includes('hero')) visibility.hero = s.is_enabled !== false && s.isVisible !== false;
            if (id.includes('overview')) visibility.overview = s.is_enabled !== false && s.isVisible !== false;
            if (id.includes('directory')) visibility.directory = s.is_enabled !== false && s.isVisible !== false;
            if (id.includes('testimonials')) visibility.testimonials = s.is_enabled !== false && s.isVisible !== false;
          });
          setSectionsEnabled((prev) => ({ ...prev, ...visibility }));
        }
      } catch {}

      try {
        const projRes = await apiClient.get('/public/projects').catch(() => null);
        const projData = projRes?.data?.data || projRes?.data;
        if (mounted && Array.isArray(projData) && projData.length > 0) {
          setProjects(projData.map((p) => ({
            id: p.id || p._id || p.slug,
            name: p.name || p.title,
            slug: p.slug,
            status: p.status || 'Ongoing',
            category: p.category || 'Commercial',
            image: p.image || p.featured_image || '/architecture-white-tower.jpg',
            location: p.location || '',
          })));
        } else {
          const stored = localStorage.getItem('bothra_admin_projects');
          if (stored) {
            try {
              const parsed = JSON.parse(stored);
              if (Array.isArray(parsed) && parsed.length > 0) {
                setProjects(parsed.map((p) => ({
                  id: p.id || p.slug,
                  name: p.name || p.title,
                  slug: p.slug,
                  status: p.status || 'Ongoing',
                  category: p.category || 'Commercial',
                  image: p.image || '/architecture-white-tower.jpg',
                  location: p.location || '',
                })));
              }
            } catch {}
          }
          if (mounted && projects.length === 0) {
            setProjects(SEED_PROJECTS.map((p) => ({
              id: p.id || p.slug,
              name: p.name || p.title,
              slug: p.slug,
              status: p.status || 'Ongoing',
              category: p.category || 'Commercial',
              image: p.image || p.featured_image || '/architecture-white-tower.jpg',
              location: p.location || '',
            })));
          }
        }
      } catch {}

      if (mounted) setLoading(false);
    };

    loadData();
    return () => { mounted = false; };
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const sections = [
        {
          id: 'sec_prj_hero',
          section_type: 'hero',
          label: 'Projects Page Hero',
          is_enabled: sectionsEnabled.hero,
          display_order: 0,
          section_data: hero,
        },
        {
          id: 'sec_prj_overview',
          section_type: 'rich_text',
          label: 'Status Overview & Search',
          is_enabled: sectionsEnabled.overview,
          display_order: 1,
          section_data: {},
        },
        {
          id: 'sec_prj_directory',
          section_type: 'featured_projects',
          label: 'Projects Directory',
          is_enabled: sectionsEnabled.directory,
          display_order: 2,
          section_data: {},
        },
        {
          id: 'sec_prj_testimonials',
          section_type: 'testimonials',
          label: 'Testimonials Marquee',
          is_enabled: sectionsEnabled.testimonials,
          display_order: 3,
          section_data: {},
        },
      ];

      await apiClient.put('/pages/projects', {
        id: 'pg_projects',
        title: 'Projects Portfolio',
        slug: 'projects',
        path: '/projects',
        sections,
      });

      const stored = JSON.parse(localStorage.getItem('bothra_admin_pages') || '{}');
      stored.projects = { id: 'pg_projects', title: 'Projects Portfolio', slug: 'projects', path: '/projects', sections };
      localStorage.setItem('bothra_admin_pages', JSON.stringify(stored));
      window.dispatchEvent(new CustomEvent('bothra_cms_update', { detail: { pageSlug: 'projects' } }));

      showToast('success', 'Projects page saved!');
    } catch (err) {
      showToast('error', err?.message || 'Failed to save.');
    } finally {
      setSaving(false);
    }
  };

  const toggleSection = (key) => setExpandedSections((prev) => ({ ...prev, [key]: !prev[key] }));
  const toggleEnabled = (key) => setSectionsEnabled((prev) => ({ ...prev, [key]: !prev[key] }));

  const SectionPanel = ({ sectionKey, icon: Icon, title, children, toggleable = true }) => {
    const isOpen = expandedSections[sectionKey];
    const isEnabled = sectionsEnabled[sectionKey];
    return (
      <div className={`border rounded-xl overflow-hidden transition-opacity ${isEnabled ? 'border-slate-200 dark:border-slate-700' : 'border-slate-200/50 dark:border-slate-700/50 opacity-60'}`}>
        <div className="flex items-center bg-slate-50 dark:bg-slate-800/50">
          <button
            type="button"
            onClick={() => toggleSection(sectionKey)}
            className="flex-1 flex items-center gap-3 px-4 py-3 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-left"
          >
            <Icon className="w-5 h-5 text-indigo-500 shrink-0" />
            <span className="text-sm font-semibold text-slate-900 dark:text-white">{title}</span>
            {isOpen ? <ChevronDown className="w-4 h-4 text-slate-400" /> : <ChevronRight className="w-4 h-4 text-slate-400" />}
          </button>
          {toggleable && (
            <button
              type="button"
              onClick={() => toggleEnabled(sectionKey)}
              className={`mr-3 p-1.5 rounded-lg transition-colors ${isEnabled ? 'text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20' : 'text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
              title={isEnabled ? 'Section visible — click to hide' : 'Section hidden — click to show'}
            >
              {isEnabled ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
            </button>
          )}
        </div>
        {isOpen && <div className="p-4 space-y-4 border-t border-slate-200 dark:border-slate-700">{children}</div>}
      </div>
    );
  };

  const statusGroups = {
    Completed: projects.filter((p) => p.status === 'Completed'),
    Ongoing: projects.filter((p) => p.status === 'Ongoing'),
    Upcoming: projects.filter((p) => p.status === 'Upcoming'),
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin h-8 w-8 border-4 border-indigo-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      {toast && (
        <div className={`fixed top-5 right-5 z-50 flex items-center gap-2 px-4 py-3 rounded-xl shadow-lg text-sm font-medium ${toast.type === 'success' ? 'bg-emerald-600 text-white' : 'bg-red-600 text-white'}`}>
          {toast.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          {toast.message}
        </div>
      )}

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Layers className="w-6 h-6 text-indigo-600" />
            Projects Page
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Manage the sections displayed on the projects listing page.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <a
            href={`${getPublicWebsiteUrl()}/projects`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-2 text-sm text-slate-600 dark:text-slate-300 border border-slate-300 dark:border-slate-600 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            View Live
          </a>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>

      <div className="space-y-3">
        <SectionPanel sectionKey="hero" icon={ImageIcon} title="Hero Section">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-400 mb-1">Eyebrow / Subheading</label>
              <input
                type="text"
                value={hero.subheading}
                onChange={(e) => setHero((h) => ({ ...h, subheading: e.target.value }))}
                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                placeholder="Our work"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-400 mb-1">Heading</label>
              <input
                type="text"
                value={hero.heading}
                onChange={(e) => setHero((h) => ({ ...h, heading: e.target.value }))}
                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                placeholder="Projects, with purpose."
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-400 mb-1">Description</label>
            <textarea
              rows={2}
              value={hero.description}
              onChange={(e) => setHero((h) => ({ ...h, description: e.target.value }))}
              className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
              placeholder="Page description..."
            />
          </div>
          <ImageFieldControl
            label="Hero Image"
            value={hero.imageUrl}
            onChange={(url) => setHero((h) => ({ ...h, imageUrl: url }))}
            hideLibrary
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-400 mb-1">Button Label</label>
              <input
                type="text"
                value={hero.buttonLabel || ''}
                onChange={(e) => setHero((h) => ({ ...h, buttonLabel: e.target.value }))}
                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                placeholder="Explore projects"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-400 mb-1">Button URL</label>
              <input
                type="text"
                value={hero.buttonUrl || ''}
                onChange={(e) => setHero((h) => ({ ...h, buttonUrl: e.target.value }))}
                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                placeholder="/projects"
              />
            </div>
          </div>
        </SectionPanel>

        <SectionPanel sectionKey="overview" icon={Search} title="Status Overview & Search" toggleable>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            This section shows the status filter tabs (All / Completed / Ongoing / Upcoming) and project search bar. Content is generated automatically from your projects.
          </p>
        </SectionPanel>

        <SectionPanel sectionKey="directory" icon={Grid3X3} title="Projects Directory">
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">
            Live project cards from your project list. Manage individual projects in <a href="/admin/projects" className="text-indigo-600 dark:text-indigo-400 font-semibold hover:underline">Project Details</a>.
          </p>
          {Object.entries(statusGroups).map(([status, items]) => (
            <div key={status} className="mb-4">
              <h4 className="text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-2">
                {status} ({items.length})
              </h4>
              {items.length === 0 ? (
                <p className="text-xs text-slate-400 italic">No {status.toLowerCase()} projects</p>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {items.map((p) => (
                    <div key={p.id} className="rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden bg-white dark:bg-slate-900">
                      <div className="h-20 bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <img
                          src={resolveImageUrl(p.image)}
                          alt={p.name}
                          className="w-full h-full object-cover"
                          onError={(e) => { e.target.style.display = 'none'; }}
                        />
                      </div>
                      <div className="px-2.5 py-2">
                        <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">{p.name}</p>
                        <p className="text-[10px] text-slate-500 dark:text-slate-400">{p.category} · {p.location || 'Rajasthan'}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </SectionPanel>

        <SectionPanel sectionKey="testimonials" icon={MessageSquareQuote} title="Testimonials Marquee" toggleable>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Shows a scrolling marquee of testimonials at the bottom of the projects page. Manage testimonials in <a href="/admin/testimonials" className="text-indigo-600 dark:text-indigo-400 font-semibold hover:underline">Testimonials &amp; FAQs</a>.
          </p>
        </SectionPanel>
      </div>
    </div>
  );
}
