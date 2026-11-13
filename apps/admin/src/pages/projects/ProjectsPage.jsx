import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, MapPin } from 'lucide-react';
import { projectsService } from '../../services/contentService';
import ConfirmationModal from '../../components/ui/ConfirmationModal';
import { resolveImageUrl } from '../../utils/url';

export default function ProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [editProject, setEditProject] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState({ isOpen: false, id: null });

  // Form state
  const [form, setForm] = useState({
    title: '',
    slug: '',
    category: 'ongoing',
    location: '',
    area: '',
    completion_year: '2026',
    description: '',
    image_url: '/residential-project.webp',
    is_featured: false,
    status: 'published',
    display_order: 1,
  });

  useEffect(() => {
    loadProjects();
  }, [activeTab]);

  const loadProjects = async () => {
    setLoading(true);
    const params = activeTab !== 'all' ? { category: activeTab } : {};
    const res = await projectsService.getProjects(params);
    setLoading(false);
    if (res.success && res.data) setProjects(res.data);
  };

  const handleOpenCreate = () => {
    setEditProject(null);
    setForm({
      title: '',
      slug: '',
      category: 'ongoing',
      location: '',
      area: '',
      completion_year: '2026',
      description: '',
      image_url: '/residential-project.webp',
      is_featured: false,
      status: 'published',
      display_order: projects.length + 1,
    });
    setShowModal(true);
  };

  const handleOpenEdit = (p) => {
    setEditProject(p);
    setForm({
      title: p.title,
      slug: p.slug,
      category: p.category,
      location: p.location,
      area: p.area || '',
      completion_year: p.completion_year || '',
      description: p.description || '',
      image_url: p.image_url || '/residential-project.webp',
      is_featured: p.is_featured,
      status: p.status,
      display_order: p.display_order,
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (editProject) {
      await projectsService.updateProject(editProject.id, form);
    } else {
      await projectsService.createProject(form);
    }
    setShowModal(false);
    loadProjects();
  };

  const handleDelete = async () => {
    if (deleteConfirm.id) {
      await projectsService.deleteProject(deleteConfirm.id);
      setDeleteConfirm({ isOpen: false, id: null });
      loadProjects();
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Projects Portfolio
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Manage completed, ongoing, and upcoming landmark developments.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenCreate}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-md transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Project</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 gap-2">
        {['all', 'completed', 'ongoing', 'upcoming'].map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2.5 text-xs font-bold uppercase tracking-wider border-b-2 transition-all ${
              activeTab === tab
                ? 'border-indigo-600 text-indigo-600 dark:text-amber-400'
                : 'border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Grid */}
      {loading ? (
        <div className="p-12 text-center text-slate-400">Loading projects...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((proj) => (
            <div key={proj.id} className="admin-card bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col justify-between shadow-sm">
              <div>
                <div className="h-44 bg-slate-100 dark:bg-slate-800 overflow-hidden relative">
                  <img
                    src={resolveImageUrl(proj.image_url)}
                    alt={proj.title}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = resolveImageUrl('/architecture-apartment-corner.jpg');
                    }}
                  />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-white/90 dark:bg-slate-900/90 text-slate-900 dark:text-white backdrop-blur-md">
                    {proj.category}
                  </span>
                  {proj.is_featured && (
                    <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-500 text-slate-950 shadow-md">
                      Featured
                    </span>
                  )}
                </div>
                <div className="p-5 bg-white dark:bg-slate-900">
                  <h3 className="font-bold text-base text-slate-900 dark:text-white">{proj.title}</h3>
                  <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 mt-1">
                    <MapPin className="w-3.5 h-3.5" />
                    <span>{proj.location}</span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-3 line-clamp-2">{proj.description}</p>
                </div>
              </div>

              <div className="p-4 bg-slate-50 dark:bg-slate-950/60 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">{proj.area || proj.completion_year}</span>
                <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => handleOpenEdit(proj)}
                  className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-slate-200 dark:hover:bg-slate-800"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteConfirm({ isOpen: true, id: proj.id })}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                </div>
              </div>
            </div>
          ))}
      </div>
      )}

      {/* Create/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-xl max-h-[85vh] rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col overflow-hidden">
            <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center">
              <h3 className="font-bold text-lg text-slate-900 dark:text-white">
                {editProject ? 'Edit Project' : 'Create New Project'}
              </h3>
              <button type="button" onClick={() => setShowModal(false)} className="text-slate-400">✕</button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">Project Title *</label>
                <input type="text" required value={form.title} onChange={e => setForm({...form, title: e.target.value})} className="admin-input" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">Category *</label>
                  <select value={form.category} onChange={e => setForm({...form, category: e.target.value})} className="admin-input">
                    <option value="ongoing">Ongoing</option>
                    <option value="completed">Completed</option>
                    <option value="upcoming">Upcoming</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">Location *</label>
                  <input type="text" required value={form.location} onChange={e => setForm({...form, location: e.target.value})} className="admin-input" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">Area / Built Up</label>
                  <input type="text" value={form.area} onChange={e => setForm({...form, area: e.target.value})} className="admin-input" placeholder="e.g. 180,000 sq.ft" />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">Completion Year</label>
                  <input type="text" value={form.completion_year} onChange={e => setForm({...form, completion_year: e.target.value})} className="admin-input" placeholder="2026" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">Image URL</label>
                <input type="text" required value={form.image_url} onChange={e => setForm({...form, image_url: e.target.value})} className="admin-input" />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">Description</label>
                <textarea rows={3} value={form.description} onChange={e => setForm({...form, description: e.target.value})} className="admin-input" />
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" id="is_feat" checked={form.is_featured} onChange={e => setForm({...form, is_featured: e.target.checked})} className="rounded text-indigo-600" />
                <label htmlFor="is_feat" className="text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">Feature on Homepage</label>
              </div>
              <div className="pt-4 flex justify-end gap-2 border-t border-slate-100 dark:border-slate-800">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-600">Cancel</button>
                <button type="submit" className="px-5 py-2 rounded-lg bg-indigo-600 text-white font-bold text-xs">Save Project</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      <ConfirmationModal
        isOpen={deleteConfirm.isOpen}
        title="Delete Project Record"
        message="Are you sure you want to remove this project? It will no longer appear on public project listings."
        onConfirm={handleDelete}
        onCancel={() => setDeleteConfirm({ isOpen: false, id: null })}
      />
    </div>
  );
}
