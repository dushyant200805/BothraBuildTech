import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Globe } from 'lucide-react';
import { contentService } from '../../services/contentService';

export default function CompaniesPage() {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', slug: '', category: '', description: '', website_url: '', display_order: 1 });

  useEffect(() => { load(); }, []);

  const load = async () => {
    setLoading(true);
    const res = await contentService.getCompanies();
    setLoading(false);
    if (res.success) setCompanies(res.data || []);
  };

  const handleOpen = (item = null) => {
    setEditing(item);
    setForm(item ? { ...item } : { name: '', slug: '', category: '', description: '', website_url: '', display_order: companies.length + 1 });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await contentService.saveCompany(form, editing?.id);
    setShowModal(false);
    load();
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this group company?')) {
      await contentService.deleteCompany(id);
      load();
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Group Companies</h1>
          <p className="text-xs text-slate-500 mt-1">Bothra Group corporate entities and industrial subsidiaries.</p>
        </div>
        <button type="button" onClick={() => handleOpen()} className="admin-btn admin-btn-primary text-xs">
          <Plus className="w-4 h-4" /> Add Company
        </button>
      </div>

      {loading ? (
        <div className="p-12 text-center text-slate-400">Loading companies...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {companies.map(c => (
            <div key={c.id} className="admin-card bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm p-6 flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-amber-400">{c.category || 'Entity'}</span>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-1">{c.name}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-2 line-clamp-3">{c.description}</p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center">
                {c.website_url ? (
                  <a href={c.website_url} target="_blank" rel="noreferrer" className="text-xs font-semibold text-indigo-600 dark:text-amber-400 flex items-center gap-1">
                    <Globe className="w-3.5 h-3.5" /> Website
                  </a>
                ) : <span />}
                <div className="flex gap-1">
                  <button type="button" onClick={() => handleOpen(c)} className="p-1.5 rounded text-slate-500 hover:text-indigo-600"><Edit2 className="w-4 h-4" /></button>
                  <button type="button" onClick={() => handleDelete(c.id)} className="p-1.5 rounded text-slate-400 hover:text-rose-600"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-6">
            <h3 className="text-lg font-bold mb-4">{editing ? 'Edit Company' : 'Add Group Company'}</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Company Name</label>
                <input type="text" required value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="admin-input" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Category</label>
                <input type="text" value={form.category} onChange={e => setForm({...form, category: e.target.value})} className="admin-input" placeholder="e.g. Agri-Business" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Official Website URL</label>
                <input type="text" value={form.website_url} onChange={e => setForm({...form, website_url: e.target.value})} className="admin-input" placeholder="https://..." />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Description</label>
                <textarea rows={3} value={form.description} onChange={e => setForm({...form, description: e.target.value})} className="admin-input" />
              </div>
              <div className="flex justify-end gap-2 pt-4 border-t border-slate-100 dark:border-slate-800">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-xs font-semibold text-slate-600">Cancel</button>
                <button type="submit" className="px-5 py-2 rounded-lg bg-indigo-600 text-white font-bold text-xs">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
