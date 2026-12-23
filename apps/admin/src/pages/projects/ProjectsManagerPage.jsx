import React, { useEffect, useRef, useState } from 'react';
import { Building, Plus, Save, Trash2, CheckCircle2, AlertCircle, ChevronUp, ChevronDown, ChevronRight, Image, MapPin, Info, Layers, BarChart3 } from 'lucide-react';
import ImageFieldControl from '../../components/ui/ImageFieldControl';
import apiClient from '../../services/apiClient';
import { projectsService } from '../../services/contentService';
import { SEED_PROJECTS } from '../../services/fallbackData';

const DEFAULT_STATUS_ORDER = ['Completed', 'Ongoing', 'Upcoming'];

const EMPTY_FORM = {
  id: '',
  name: '',
  slug: '',
  status: 'Ongoing',
  category: 'Commercial',
  published: true,
  featured: false,
  location: '',
  year: '',
  area: '',
  tagline: '',
  description: '',
  image: '/architecture-white-tower.jpg',
  featuresText: '',
  tagsText: '',
  details: '',
  galleryText: '',
  galleryHeadings: [],
  aboutHeading: '',
  aboutDescription: '',
  aboutImage: '',
  infrastructureHeading: 'World-Class Infrastructure',
  infrastructureDescription: '',
  infrastructureImage: '',
  brochurePages: [],
  brochureFile: '',
  brochureFileName: '',
  locationAddress: '',
  googleMapUrl: '',
  heroBgColor: '',
  aboutBgColor: '',
  infrastructureBgColor: '',
  mapBgColor: '',
  detailsBgColor: '',
};

function normalizeProject(p) {
  return {
    id: p.id || p._id || p.slug,
    name: p.name || p.title || '',
    slug: p.slug || '',
    status: p.status || 'Ongoing',
    category: p.category || 'Commercial',
    published: p.published !== undefined ? p.published : (p.publicationStatus === 'published' || true),
    featured: p.featured || false,
    location: p.location || '',
    year: p.year || '',
    area: p.area || '',
    tagline: p.tagline || '',
    description: p.description || p.excerpt || '',
    image: p.image || p.featured_image || '/architecture-white-tower.jpg',
    featuresText: Array.isArray(p.features) ? p.features.join('\n') : '',
    tagsText: Array.isArray(p.tags) ? p.tags.join(', ') : '',
    details: p.details || p.content || '',
    galleryText: Array.isArray(p.gallery) ? p.gallery.join('\n') : '',
    galleryHeadings: Array.isArray(p.galleryHeadings) ? p.galleryHeadings : [],
    aboutHeading: p.aboutHeading || '',
    aboutDescription: p.aboutDescription || '',
    aboutImage: p.aboutImage || '',
    infrastructureHeading: p.infrastructureHeading || 'World-Class Infrastructure',
    infrastructureDescription: p.infrastructureDescription || '',
    infrastructureImage: p.infrastructureImage || '',
    brochurePages: Array.isArray(p.brochurePages) ? p.brochurePages : [],
    brochureFile: p.brochureFile || '',
    brochureFileName: p.brochureFileName || '',
    locationAddress: p.locationAddress || p.location || '',
    googleMapUrl: p.googleMapUrl || '',
    heroBgColor: p.heroBgColor || '',
    aboutBgColor: p.aboutBgColor || '',
    infrastructureBgColor: p.infrastructureBgColor || '',
    mapBgColor: p.mapBgColor || '',
    detailsBgColor: p.detailsBgColor || '',
  };
}

const createNewProjectId = () => `proj_${Date.now()}`;

export default function ProjectsManagerPage() {
  const [projects, setProjects] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);
  const [brochureBusy, setBrochureBusy] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  // True only when the form holds a project's COMPLETE record (full base64), so we
  // never save a lightweight list item (which omits galleries/brochures) and wipe
  // those fields. New projects start complete; opening one flips it until loaded.
  const [formComplete, setFormComplete] = useState(true);
  const selectReqRef = useRef(0);
  const [expandedSections, setExpandedSections] = useState({ hero: true, about: false, infrastructure: false, brochure: false, map: false, details: false });
  const [statusOrder, setStatusOrder] = useState(() => {
    try {
      const stored = localStorage.getItem('bothra_project_status_order');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length === 3) return parsed;
      }
    } catch {}
    return DEFAULT_STATUS_ORDER;
  });

  useEffect(() => {
    apiClient.get('/public/project-status-order').then((res) => {
      if (res?.success && Array.isArray(res.data) && res.data.length === 3) {
        setStatusOrder(res.data);
        try {
          localStorage.setItem('bothra_project_status_order', JSON.stringify(res.data));
        } catch {}
      }
    }).catch(() => {});
  }, []);

  const moveStatusOrder = async (index, direction) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= statusOrder.length) return;
    const nextOrder = [...statusOrder];
    const [moved] = nextOrder.splice(index, 1);
    nextOrder.splice(targetIdx, 0, moved);
    setStatusOrder(nextOrder);
    try {
      localStorage.setItem('bothra_project_status_order', JSON.stringify(nextOrder));
      window.dispatchEvent(new CustomEvent('bothra_project_status_order_update', { detail: nextOrder }));
    } catch {}
    try {
      await apiClient.put('/admin/project-status-order', { order: nextOrder });
      showToast('success', `Display order updated: ${nextOrder.join(' → ')}`);
    } catch {
      showToast('success', `Display order updated locally: ${nextOrder.join(' → ')}`);
    }
  };

  const showToast = (type, message) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => {
    let mounted = true;
    async function load() {
      setLoading(true);
      try {
        const res = await projectsService.getProjects();
        const list = res?.data?.data || res?.data || [];
        if (mounted && Array.isArray(list) && list.length > 0) {
          setProjects(list);
          setLoading(false);
          selectProject(list[0]);
          return;
        }
      } catch {
        // Fallback to localStorage / SEED_PROJECTS
      }
      if (mounted) {
        let fallback = SEED_PROJECTS;
        try {
          const stored = localStorage.getItem('bothra_admin_projects');
          if (stored) {
            const parsed = JSON.parse(stored);
            if (Array.isArray(parsed) && parsed.length > 0) fallback = parsed;
          }
        } catch {}
        setProjects(fallback);
        if (fallback.length > 0) {
          setSelectedId(fallback[0].id || fallback[0].slug);
          setForm(normalizeProject(fallback[0]));
        }
        setLoading(false);
      }
    }
    load();
    return () => {
      mounted = false;
    };
  }, []);

  // Opening a project loads its FULL record (the admin list is lightweight and
  // omits galleries, brochure pages/files and section images). The light list item
  // is shown instantly, then the full record replaces it once fetched. A request
  // counter guards against a slower earlier fetch overwriting a newer selection.
  const selectProject = async (proj) => {
    const id = proj.id || proj._id || proj.slug;
    const reqId = ++selectReqRef.current;
    setSelectedId(id);
    setForm(normalizeProject(proj));
    if (!id || id === 'new') { setFormComplete(true); return; }
    setFormLoading(true);
    setFormComplete(false);
    try {
      const res = await projectsService.getProject(id);
      const d = res?.data;
      const full = d && (d.name || d.title || d.slug) ? d : (d?.data || null);
      if (selectReqRef.current !== reqId) return;
      if (full) {
        setForm(normalizeProject(full));
        setFormComplete(true);
      }
    } catch {
      // Keep the lightweight form but leave it marked incomplete so saving is
      // blocked — saving now would wipe the fields the list omits.
    } finally {
      if (selectReqRef.current === reqId) setFormLoading(false);
    }
  };

  const handleSelect = (proj) => { selectProject(proj); };

  const handleNew = () => {
    selectReqRef.current += 1; // cancel any in-flight full-record fetch
    setSelectedId('new');
    setFormLoading(false);
    setFormComplete(true);
    setForm({
      ...EMPTY_FORM,
      id: createNewProjectId(),
    });
  };

  const handleChange = (field, value) => {
    setForm((prev) => {
      const next = { ...prev, [field]: value };
      if (field === 'name' && selectedId === 'new') {
        next.slug = value
          .toLowerCase()
          .trim()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '');
      }
      return next;
    });
  };

  const readAsDataUri = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
      reader.onerror = () => reject(new Error('Could not read the file'));
      reader.readAsDataURL(file);
    });

  // Brochure upload: PDFs over the limit are auto-compressed in the browser (pdf.js
  // + pdf-lib, loaded on demand) so large decks still fit under the upload cap.
  const handleBrochureUpload = async (e) => {
    const file = (e.target.files || [])[0];
    if (!file) return;
    const MB = 1024 * 1024;
    const MAX_BYTES = 2.5 * MB;
    const isPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name);
    try {
      if (isPdf && file.size > MAX_BYTES) {
        setBrochureBusy(true);
        const { compressPdfToDataUri } = await import('../../utils/pdf.js');
        const res = await compressPdfToDataUri(file, MAX_BYTES);
        if (res.bytes > MAX_BYTES) {
          showToast('error', `This PDF is still ${(res.bytes / MB).toFixed(1)} MB after compression (too many high-resolution pages). Please split it or remove some pages.`);
          return;
        }
        handleChange('brochureFile', res.dataUri);
        handleChange('brochureFileName', file.name.replace(/\.[^.]+$/, '') + '.pdf');
        showToast('success', `PDF compressed from ${(file.size / MB).toFixed(1)} MB to ${(res.bytes / MB).toFixed(1)} MB.`);
      } else if (file.size > MAX_BYTES) {
        showToast('error', `"${file.name}" is ${(file.size / MB).toFixed(1)} MB. PowerPoint/Word can't be compressed here — keep them under 2.5 MB, or export to PDF (PDFs are auto-compressed).`);
        return;
      } else {
        const dataUri = await readAsDataUri(file);
        handleChange('brochureFile', dataUri);
        handleChange('brochureFileName', file.name);
      }
    } catch (err) {
      showToast('error', `Could not process this file: ${err?.message || 'unknown error'}`);
    } finally {
      setBrochureBusy(false);
      if (e.target) e.target.value = '';
    }
  };

  const syncLocalStorage = (updatedList) => {
    try {
      localStorage.setItem('bothra_admin_projects', JSON.stringify(updatedList));
      window.dispatchEvent(new CustomEvent('bothra_cms_update', { detail: { key: 'projects', items: updatedList } }));
    } catch {}
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.slug.trim()) {
      showToast('error', 'Project name and slug are required.');
      return;
    }
    if (formLoading) {
      showToast('error', "Still loading this project's full details — please wait a moment before saving.");
      return;
    }
    if (!formComplete) {
      showToast('error', "Couldn't load this project's full details, so saving is disabled to avoid wiping images. Click the project in the list again to reload.");
      return;
    }

    setSaving(true);
    const payload = {
      id: form.id || form.slug,
      name: form.name.trim(),
      title: form.name.trim(),
      slug: form.slug.trim(),
      status: form.status,
      category: form.category,
      published: form.published,
      featured: form.featured,
      location: form.location.trim(),
      year: form.year.trim(),
      area: form.area.trim(),
      tagline: form.tagline.trim(),
      description: form.description.trim(),
      image: form.image.trim() || '/architecture-white-tower.jpg',
      features: form.featuresText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      tags: form.tagsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      details: form.details,
      content: form.details,
      gallery: form.galleryText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      galleryHeadings: Array.isArray(form.galleryHeadings) ? form.galleryHeadings : [],
      aboutHeading: form.aboutHeading.trim(),
      aboutDescription: form.aboutDescription.trim(),
      aboutImage: form.aboutImage.trim(),
      infrastructureHeading: form.infrastructureHeading.trim() || 'World-Class Infrastructure',
      infrastructureDescription: form.infrastructureDescription.trim(),
      infrastructureImage: form.infrastructureImage.trim(),
      brochurePages: Array.isArray(form.brochurePages) ? form.brochurePages.filter(Boolean) : [],
      brochureFile: form.brochureFile || '',
      brochureFileName: form.brochureFileName || '',
      locationAddress: form.locationAddress.trim() || form.location.trim(),
      googleMapUrl: form.googleMapUrl.trim(),
      heroBgColor: form.heroBgColor || '',
      aboutBgColor: form.aboutBgColor || '',
      infrastructureBgColor: form.infrastructureBgColor || '',
      mapBgColor: form.mapBgColor || '',
      detailsBgColor: form.detailsBgColor || '',
    };

    try {
      if (selectedId === 'new') {
        const res = await projectsService.createProject(payload);
        if (res && res.success === false) {
          showToast('error', res.message || 'Server rejected project creation.');
          return;
        }
        const updated = [payload, ...projects];
        setProjects(updated);
        syncLocalStorage(updated);
        setSelectedId(payload.id);
        showToast('success', 'Project created successfully.');
      } else {
        const res = await projectsService.updateProject(selectedId, payload);
        if (res && res.success === false) {
          showToast('error', res.message || 'Server rejected project update.');
          return;
        }
        const saved = res?.data?.data || res?.data || payload;
        const updated = projects.map((p) =>
          (p.id || p._id || p.slug) === selectedId ? { ...p, ...saved } : p
        );
        setProjects(updated);
        syncLocalStorage(updated);
        showToast('success', 'Project details saved.');
      }
    } catch (err) {
      showToast('error', err?.message || 'Failed to save project details to server.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedId || selectedId === 'new') return;
    try {
      const res = await projectsService.deleteProject(selectedId);
      if (res && res.success === false) {
        showToast('error', res.message || 'Server rejected project deletion.');
        return;
      }
      const updated = projects.filter((p) => (p.id || p._id || p.slug) !== selectedId);
      setProjects(updated);
      syncLocalStorage(updated);
      if (updated.length > 0) {
        handleSelect(updated[0]);
      } else {
        handleNew();
      }
      showToast('success', 'Project deleted.');
    } catch (err) {
      showToast('error', err?.message || 'Failed to delete project from server.');
    }
  };

  const toggleSection = (key) => setExpandedSections((prev) => ({ ...prev, [key]: !prev[key] }));

  const SectionPanel = ({ sectionKey, icon: Icon, title, subtitle, children }) => {
    const isOpen = expandedSections[sectionKey];
    return (
      <div className="border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden">
        <button
          type="button"
          onClick={() => toggleSection(sectionKey)}
          className="w-full flex items-center gap-3 px-4 py-3 bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-left"
        >
          <Icon className="w-5 h-5 text-indigo-500 shrink-0" />
          <div className="flex-1 min-w-0">
            <span className="text-sm font-semibold text-slate-900 dark:text-white">{title}</span>
            {subtitle && !isOpen && <span className="ml-2 text-xs text-slate-500 dark:text-slate-400 truncate">{subtitle}</span>}
          </div>
          {isOpen ? <ChevronDown className="w-4 h-4 text-slate-400" /> : <ChevronRight className="w-4 h-4 text-slate-400" />}
        </button>
        {isOpen && <div className="p-4 space-y-4 border-t border-slate-200 dark:border-slate-700">{children}</div>}
      </div>
    );
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Building className="w-6 h-6 text-indigo-600" />
            Project Details Manager
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Edit project overview, specifications, features, tags, and full details content.
          </p>
        </div>
        <button
          type="button"
          onClick={handleNew}
          className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          New Project
        </button>
      </div>

      {toast && (
        <div
          className={`mb-4 px-4 py-3 rounded-lg flex items-center gap-2 text-sm font-medium ${
            toast.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              : 'bg-red-50 text-red-800 border border-red-200'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          ) : (
            <AlertCircle className="w-4 h-4 text-red-600" />
          )}
          {toast.message}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Project List & Status Display Order */}
        <div className="lg:col-span-4 space-y-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 h-fit">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3 px-2">
            Projects ({projects.length})
          </h2>
          {loading ? (
            <p className="text-sm text-slate-500 px-2 py-4">Loading projects...</p>
          ) : (
            <div className="space-y-1.5">
              {projects.map((proj) => {
                const id = proj.id || proj._id || proj.slug;
                const active = selectedId === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handleSelect(proj)}
                    className={`w-full text-left px-3 py-2.5 rounded-lg transition-colors border ${
                      active
                        ? 'bg-indigo-50 dark:bg-indigo-950/40 border-indigo-200 dark:border-indigo-800 text-indigo-900 dark:text-indigo-200'
                        : 'bg-white dark:bg-slate-900 border-transparent hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <div className="font-medium text-sm truncate">{proj.name || proj.title}</div>
                    <div className="text-xs text-slate-500 flex items-center justify-between mt-0.5">
                      <span>{proj.category || 'Commercial'}</span>
                      <span>{proj.status || 'Ongoing'}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Category Display Order */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 h-fit">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1 px-1">
            Projects Display Order
          </h2>
          <p className="text-xs text-slate-500 mb-3 px-1">
            Move which section appears first on the Projects page.
          </p>
          <div className="space-y-1.5">
            {statusOrder.map((status, idx) => (
              <div
                key={status}
                className="flex items-center justify-between px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/50"
              >
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-indigo-600 w-4">{idx + 1}.</span>
                  <span className="text-sm font-medium text-slate-800 dark:text-slate-200">{status}</span>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveStatusOrder(idx, -1)}
                    className="p-1 rounded hover:bg-slate-200 text-slate-600 disabled:opacity-30 disabled:cursor-not-allowed"
                    title="Move up"
                  >
                    <ChevronUp className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === statusOrder.length - 1}
                    onClick={() => moveStatusOrder(idx, 1)}
                    className="p-1 rounded hover:bg-slate-200 text-slate-600 disabled:opacity-30 disabled:cursor-not-allowed"
                    title="Move down"
                  >
                    <ChevronDown className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
        </div>

        {/* Right: Project Editor Form */}
        <form
          onSubmit={handleSave}
          className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Project Name *</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => handleChange('name', e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="e.g. Bothra Horizon Tower"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">URL Slug *</label>
              <input
                type="text"
                value={form.slug}
                onChange={(e) => handleChange('slug', e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="e.g. bothra-horizon-tower"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Status</label>
              <select
                value={form.status}
                onChange={(e) => handleChange('status', e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="Completed">Completed</option>
                <option value="Ongoing">Ongoing</option>
                <option value="Upcoming">Upcoming</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Category</label>
              <select
                value={form.category}
                onChange={(e) => handleChange('category', e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="Commercial">Commercial</option>
                <option value="Residential">Residential</option>
                <option value="Mixed-Use">Mixed-Use</option>
                <option value="Institutional">Institutional</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Location</label>
              <input
                type="text"
                value={form.location}
                onChange={(e) => handleChange('location', e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="e.g. Jaipur"
              />
            </div>
          </div>

          <div className="flex items-center gap-6 py-1">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.published}
                onChange={(e) => handleChange('published', e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Published on website</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) => handleChange('featured', e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-amber-600 focus:ring-amber-500"
              />
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Featured project</span>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Development Area</label>
              <input
                type="text"
                value={form.area}
                onChange={(e) => handleChange('area', e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="e.g. 420,000 sq.ft."
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Timeline / Year</label>
              <input
                type="text"
                value={form.year}
                onChange={(e) => handleChange('year', e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="e.g. 2025"
              />
            </div>
          </div>

          <ImageFieldControl
            label="Project Cover Image"
            value={form.image}
            onChange={(url) => handleChange('image', url)}
            category="Commercial"
          />

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Tagline</label>
            <input
              type="text"
              value={form.tagline}
              onChange={(e) => handleChange('tagline', e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="e.g. Grade-A Corporate Headquarters"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Short Overview Description</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => handleChange('description', e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="Brief overview shown at the top of the project page..."
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                Key Highlights & Features (one per line)
              </label>
              <textarea
                rows={4}
                value={form.featuresText}
                onChange={(e) => handleChange('featuresText', e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="LEED Gold standard efficiency&#10;Column-free flexible floorplates"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                Tags (comma-separated)
              </label>
              <textarea
                rows={4}
                value={form.tagsText}
                onChange={(e) => handleChange('tagsText', e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="Commercial, LEED Gold, Jaipur, Smart Building"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
              Project Details Content (supports ### Headings and - Bullet points)
            </label>
            <textarea
              rows={4}
              value={form.details}
              onChange={(e) => handleChange('details', e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="Write detailed project engineering, architecture, and sustainability notes..."
            />
          </div>

          <div className="pt-4 border-t border-slate-200 dark:border-slate-700 space-y-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Layers className="w-4 h-4 text-indigo-500" />
              Project Details Page Sections
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Click a section to expand and edit its content. Each section maps to a live section on the project detail page.</p>

            <SectionPanel sectionKey="hero" icon={Image} title="Hero Gallery" subtitle={form.galleryText ? `${form.galleryText.split('\n').filter(Boolean).length} slides` : 'No images'}>
              <div className="flex items-center justify-between gap-3">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-400">Gallery Images</label>
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer">
                  <span>Upload Images</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={async (e) => {
                      const files = Array.from(e.target.files || []);
                      if (files.length === 0) return;
                      const compressImageFile = (file) =>
                        new Promise((resolve) => {
                          const reader = new FileReader();
                          reader.onload = () => {
                            const img = new window.Image();
                            img.onload = () => {
                              const maxW = 1200;
                              const scale = img.width > maxW ? maxW / img.width : 1;
                              const canvas = document.createElement('canvas');
                              canvas.width = Math.round(img.width * scale);
                              canvas.height = Math.round(img.height * scale);
                              const ctx = canvas.getContext('2d');
                              ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                              resolve(canvas.toDataURL('image/webp', 0.7));
                            };
                            img.onerror = () => resolve(typeof reader.result === 'string' ? reader.result : '');
                            img.src = reader.result;
                          };
                          reader.onerror = () => resolve('');
                          reader.readAsDataURL(file);
                        });
                      const urls = (await Promise.all(files.map(compressImageFile))).filter(Boolean);
                      if (urls.length > 0) {
                        handleChange(
                          'galleryText',
                          form.galleryText ? `${form.galleryText.trim()}\n${urls.join('\n')}` : urls.join('\n')
                        );
                      }
                      e.target.value = '';
                    }}
                  />
                </label>
              </div>
              {form.galleryText && form.galleryText.trim() && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {form.galleryText
                    .split('\n')
                    .map((s) => s.trim())
                    .filter(Boolean)
                    .map((imgUrl, idx) => (
                      <div key={idx} className="rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 flex flex-col">
                        <div className="relative h-24">
                          <img src={imgUrl} alt={`Gallery ${idx + 1}`} className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={() => {
                              const next = form.galleryText
                                .split('\n')
                                .map((s) => s.trim())
                                .filter(Boolean)
                                .filter((_, i) => i !== idx)
                                .join('\n');
                              handleChange('galleryText', next);
                              handleChange(
                                'galleryHeadings',
                                (form.galleryHeadings || []).filter((_, i) => i !== idx)
                              );
                            }}
                            className="absolute top-1 right-1 px-1.5 py-0.5 rounded bg-red-600 text-white text-[10px] font-semibold opacity-90 hover:opacity-100"
                          >
                            Remove
                          </button>
                        </div>
                        <input
                          type="text"
                          value={(form.galleryHeadings || [])[idx] || ''}
                          onChange={(e) => {
                            const nextHeadings = [...(form.galleryHeadings || [])];
                            nextHeadings[idx] = e.target.value;
                            handleChange('galleryHeadings', nextHeadings);
                          }}
                          placeholder={`Slide ${idx + 1} heading`}
                          className="w-full px-2 py-1.5 text-xs border-t border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 dark:text-white focus:outline-none"
                        />
                      </div>
                    ))}
                </div>
              )}
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Background Color</label>
                <div className="flex items-center gap-3">
                  <input type="color" value={form.heroBgColor || '#ffffff'} onChange={(e) => handleChange('heroBgColor', e.target.value)} className="w-8 h-8 rounded border border-slate-300 dark:border-slate-700 cursor-pointer p-0.5" />
                  <input type="text" value={form.heroBgColor} onChange={(e) => handleChange('heroBgColor', e.target.value)} className="flex-1 px-3 py-1.5 border border-slate-300 dark:border-slate-700 rounded-lg text-xs bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="#ffffff or rgb(255,255,255)" />
                  {form.heroBgColor && <button type="button" onClick={() => handleChange('heroBgColor', '')} className="px-2 py-1 text-xs text-slate-500 dark:text-slate-400 border border-slate-300 dark:border-slate-700 rounded hover:bg-slate-100 dark:hover:bg-slate-800">Clear</button>}
                </div>
                {form.heroBgColor && <div className="mt-1 h-4 rounded border border-slate-200 dark:border-slate-700" style={{ backgroundColor: form.heroBgColor }} />}
              </div>
            </SectionPanel>

            <SectionPanel sectionKey="about" icon={Info} title="About Section" subtitle={form.aboutHeading || 'No heading set'}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-400 mb-1">Section Heading</label>
                  <input
                    type="text"
                    value={form.aboutHeading}
                    onChange={(e) => handleChange('aboutHeading', e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                    placeholder="Modern Living, Greater Tomorrow"
                  />
                </div>
                <ImageFieldControl
                  label="Section Image"
                  value={form.aboutImage}
                  onChange={(url) => handleChange('aboutImage', url)}
                  hideLibrary
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-400 mb-1">Description</label>
                <textarea
                  rows={2}
                  value={form.aboutDescription}
                  onChange={(e) => handleChange('aboutDescription', e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                  placeholder="Project introduction copy..."
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Background Color</label>
                <div className="flex items-center gap-3">
                  <input type="color" value={form.aboutBgColor || '#ffffff'} onChange={(e) => handleChange('aboutBgColor', e.target.value)} className="w-8 h-8 rounded border border-slate-300 dark:border-slate-700 cursor-pointer p-0.5" />
                  <input type="text" value={form.aboutBgColor} onChange={(e) => handleChange('aboutBgColor', e.target.value)} className="flex-1 px-3 py-1.5 border border-slate-300 dark:border-slate-700 rounded-lg text-xs bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="#ffffff or rgb(255,255,255)" />
                  {form.aboutBgColor && <button type="button" onClick={() => handleChange('aboutBgColor', '')} className="px-2 py-1 text-xs text-slate-500 dark:text-slate-400 border border-slate-300 dark:border-slate-700 rounded hover:bg-slate-100 dark:hover:bg-slate-800">Clear</button>}
                </div>
                {form.aboutBgColor && <div className="mt-1 h-4 rounded border border-slate-200 dark:border-slate-700" style={{ backgroundColor: form.aboutBgColor }} />}
              </div>
            </SectionPanel>

            <SectionPanel sectionKey="infrastructure" icon={Building} title="Infrastructure" subtitle={form.infrastructureHeading || 'No heading set'}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-400 mb-1">Section Heading</label>
                  <input
                    type="text"
                    value={form.infrastructureHeading}
                    onChange={(e) => handleChange('infrastructureHeading', e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                    placeholder="World-Class Infrastructure"
                  />
                </div>
                <ImageFieldControl
                  label="Section Image"
                  value={form.infrastructureImage}
                  onChange={(url) => handleChange('infrastructureImage', url)}
                  hideLibrary
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-400 mb-1">Description</label>
                <textarea
                  rows={2}
                  value={form.infrastructureDescription}
                  onChange={(e) => handleChange('infrastructureDescription', e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                  placeholder="Describe infrastructure and amenities..."
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Background Color</label>
                <div className="flex items-center gap-3">
                  <input type="color" value={form.infrastructureBgColor || '#ffffff'} onChange={(e) => handleChange('infrastructureBgColor', e.target.value)} className="w-8 h-8 rounded border border-slate-300 dark:border-slate-700 cursor-pointer p-0.5" />
                  <input type="text" value={form.infrastructureBgColor} onChange={(e) => handleChange('infrastructureBgColor', e.target.value)} className="flex-1 px-3 py-1.5 border border-slate-300 dark:border-slate-700 rounded-lg text-xs bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="#ffffff or rgb(255,255,255)" />
                  {form.infrastructureBgColor && <button type="button" onClick={() => handleChange('infrastructureBgColor', '')} className="px-2 py-1 text-xs text-slate-500 dark:text-slate-400 border border-slate-300 dark:border-slate-700 rounded hover:bg-slate-100 dark:hover:bg-slate-800">Clear</button>}
                </div>
                {form.infrastructureBgColor && <div className="mt-1 h-4 rounded border border-slate-200 dark:border-slate-700" style={{ backgroundColor: form.infrastructureBgColor }} />}
              </div>
            </SectionPanel>

            <SectionPanel sectionKey="brochure" icon={Layers} title="Brochure" subtitle={form.brochureFile ? (form.brochureFileName || 'Document uploaded') : (form.brochurePages && form.brochurePages.length) ? `${form.brochurePages.length} page${form.brochurePages.length > 1 ? 's' : ''}` : 'No brochure'}>
              <p className="text-xs text-slate-500 dark:text-slate-400">Upload the brochure as a single document (PDF, PPT, PPTX, DOC or DOCX), or as a series of page images. Visitors open the brochure on the project page and page through it. If you add page images, they are shown as a flip-through and take priority over any uploaded document.</p>

              <div className="rounded-lg border border-slate-200 dark:border-slate-700 p-3 space-y-2">
                <div className="flex items-center justify-between gap-3">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-400">Brochure Document (PDF auto-compressed; PPT/DOC max 2.5 MB)</label>
                  <label className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-white text-xs font-semibold ${brochureBusy ? 'bg-indigo-400 cursor-wait' : 'bg-indigo-600 hover:bg-indigo-700 cursor-pointer'}`}>
                    <span>{brochureBusy ? 'Compressing…' : 'Upload Document'}</span>
                    <input
                      type="file"
                      accept=".pdf,.ppt,.pptx,.doc,.docx,application/pdf,application/vnd.ms-powerpoint,application/vnd.openxmlformats-officedocument.presentationml.presentation,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                      className="hidden"
                      disabled={brochureBusy}
                      onChange={handleBrochureUpload}
                    />
                  </label>
                </div>
                {form.brochureFile ? (
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="truncate text-slate-700 dark:text-slate-300">📄 {form.brochureFileName || 'Brochure document'}</span>
                    <button
                      type="button"
                      onClick={() => { handleChange('brochureFile', ''); handleChange('brochureFileName', ''); }}
                      className="px-2 py-0.5 rounded bg-red-600 text-white text-[10px] font-semibold"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <p className="text-[11px] text-slate-400 dark:text-slate-500">No document uploaded. <strong>Upload a PDF</strong> to display the brochure directly on the site — large PDFs are compressed automatically to fit. (PPT/DOC can&apos;t be shown inline or compressed here; keep them under 2.5 MB or export to PDF.)</p>
                )}
              </div>

              <div className="flex items-center justify-between gap-3">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-400">Brochure Pages (images)</label>
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer">
                  <span>Upload Pages</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={async (e) => {
                      const files = Array.from(e.target.files || []);
                      if (files.length === 0) return;
                      const compressImageFile = (file) =>
                        new Promise((resolve) => {
                          const reader = new FileReader();
                          reader.onload = () => {
                            const img = new window.Image();
                            img.onload = () => {
                              const maxW = 1400;
                              const scale = img.width > maxW ? maxW / img.width : 1;
                              const canvas = document.createElement('canvas');
                              canvas.width = Math.round(img.width * scale);
                              canvas.height = Math.round(img.height * scale);
                              const ctx = canvas.getContext('2d');
                              ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                              resolve(canvas.toDataURL('image/webp', 0.75));
                            };
                            img.onerror = () => resolve(typeof reader.result === 'string' ? reader.result : '');
                            img.src = reader.result;
                          };
                          reader.onerror = () => resolve('');
                          reader.readAsDataURL(file);
                        });
                      const urls = (await Promise.all(files.map(compressImageFile))).filter(Boolean);
                      if (urls.length > 0) {
                        handleChange('brochurePages', [...(form.brochurePages || []), ...urls]);
                      }
                      e.target.value = '';
                    }}
                  />
                </label>
              </div>
              {Array.isArray(form.brochurePages) && form.brochurePages.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {form.brochurePages.map((imgUrl, idx) => (
                    <div key={idx} className="rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 flex flex-col">
                      <div className="relative h-28">
                        <img src={imgUrl} alt={`Brochure page ${idx + 1}`} className="w-full h-full object-cover" />
                        <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-slate-900/70 text-white text-[10px] font-semibold">Page {idx + 1}</span>
                        <button
                          type="button"
                          onClick={() => handleChange('brochurePages', (form.brochurePages || []).filter((_, i) => i !== idx))}
                          className="absolute top-1 right-1 px-1.5 py-0.5 rounded bg-red-600 text-white text-[10px] font-semibold opacity-90 hover:opacity-100"
                        >
                          Remove
                        </button>
                      </div>
                      <div className="flex items-center justify-between gap-1 px-1.5 py-1 border-t border-slate-200 dark:border-slate-700">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => {
                            if (idx === 0) return;
                            const next = [...(form.brochurePages || [])];
                            [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                            handleChange('brochurePages', next);
                          }}
                          className="px-1.5 py-0.5 rounded text-[10px] font-semibold text-slate-600 dark:text-slate-300 border border-slate-300 dark:border-slate-700 disabled:opacity-40"
                        >
                          ← Move
                        </button>
                        <button
                          type="button"
                          disabled={idx === form.brochurePages.length - 1}
                          onClick={() => {
                            if (idx === form.brochurePages.length - 1) return;
                            const next = [...(form.brochurePages || [])];
                            [next[idx + 1], next[idx]] = [next[idx], next[idx + 1]];
                            handleChange('brochurePages', next);
                          }}
                          className="px-1.5 py-0.5 rounded text-[10px] font-semibold text-slate-600 dark:text-slate-300 border border-slate-300 dark:border-slate-700 disabled:opacity-40"
                        >
                          Move →
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-400 dark:text-slate-500">No brochure pages yet. Upload page images to enable the brochure button on the project page.</p>
              )}
            </SectionPanel>

            <SectionPanel sectionKey="map" icon={MapPin} title="Location & Map" subtitle={form.locationAddress || 'No address set'}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-400 mb-1">Location Address</label>
                  <input
                    type="text"
                    value={form.locationAddress}
                    onChange={(e) => handleChange('locationAddress', e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                    placeholder="Full project address"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-400 mb-1">Google Map (Embed URL or Place Link)</label>
                  <input
                    type="text"
                    value={form.googleMapUrl}
                    onChange={(e) => handleChange('googleMapUrl', e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                    placeholder="https://www.google.com/maps/embed?..."
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Background Color</label>
                <div className="flex items-center gap-3">
                  <input type="color" value={form.mapBgColor || '#ffffff'} onChange={(e) => handleChange('mapBgColor', e.target.value)} className="w-8 h-8 rounded border border-slate-300 dark:border-slate-700 cursor-pointer p-0.5" />
                  <input type="text" value={form.mapBgColor} onChange={(e) => handleChange('mapBgColor', e.target.value)} className="flex-1 px-3 py-1.5 border border-slate-300 dark:border-slate-700 rounded-lg text-xs bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="#ffffff or rgb(255,255,255)" />
                  {form.mapBgColor && <button type="button" onClick={() => handleChange('mapBgColor', '')} className="px-2 py-1 text-xs text-slate-500 dark:text-slate-400 border border-slate-300 dark:border-slate-700 rounded hover:bg-slate-100 dark:hover:bg-slate-800">Clear</button>}
                </div>
                {form.mapBgColor && <div className="mt-1 h-4 rounded border border-slate-200 dark:border-slate-700" style={{ backgroundColor: form.mapBgColor }} />}
              </div>
            </SectionPanel>

            <SectionPanel sectionKey="details" icon={BarChart3} title="Details & Specifications" subtitle={form.details ? 'Content set' : 'No content'}>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-400 mb-1">Details Content</label>
                <textarea
                  rows={4}
                  value={form.details}
                  onChange={(e) => handleChange('details', e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                  placeholder="Project specifications, details, and additional information..."
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Background Color</label>
                <div className="flex items-center gap-3">
                  <input type="color" value={form.detailsBgColor || '#ffffff'} onChange={(e) => handleChange('detailsBgColor', e.target.value)} className="w-8 h-8 rounded border border-slate-300 dark:border-slate-700 cursor-pointer p-0.5" />
                  <input type="text" value={form.detailsBgColor} onChange={(e) => handleChange('detailsBgColor', e.target.value)} className="flex-1 px-3 py-1.5 border border-slate-300 dark:border-slate-700 rounded-lg text-xs bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="#ffffff or rgb(255,255,255)" />
                  {form.detailsBgColor && <button type="button" onClick={() => handleChange('detailsBgColor', '')} className="px-2 py-1 text-xs text-slate-500 dark:text-slate-400 border border-slate-300 dark:border-slate-700 rounded hover:bg-slate-100 dark:hover:bg-slate-800">Clear</button>}
                </div>
                {form.detailsBgColor && <div className="mt-1 h-4 rounded border border-slate-200 dark:border-slate-700" style={{ backgroundColor: form.detailsBgColor }} />}
              </div>
            </SectionPanel>
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-slate-200 dark:border-slate-700">
            {selectedId !== 'new' ? (
              <button
                type="button"
                onClick={handleDelete}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                Delete Project
              </button>
            ) : (
              <div />
            )}

            <button
              type="submit"
              disabled={saving || formLoading || !formComplete}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Saving...' : formLoading ? 'Loading details…' : !formComplete ? 'Reopen to edit' : 'Save Project Details'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
