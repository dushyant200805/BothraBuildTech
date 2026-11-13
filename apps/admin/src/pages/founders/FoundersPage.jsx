import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import { contentService } from '../../services/contentService';
import { resolveImageUrl } from '../../utils/url';

export default function FoundersPage() {
  const [founders, setFounders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', designation: '', biography: '', image_url: '/portrait-m-c-bothra.webp', display_order: 1 });

  useEffect(() => { load(); }, []);

  const load = async () => {
    setLoading(true);
    const res = await contentService.getFounders();
    setLoading(false);
    if (res.success) setFounders(res.data || []);
  };

  const handleOpen = (item = null) => {
    setEditing(item);
    setForm(item ? { ...item } : { name: '', designation: '', biography: '', image_url: '/portrait-m-c-bothra.webp', display_order: founders.length + 1 });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await contentService.saveFounder(form, editing?.id);
    setShowModal(false);
    load();
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this founder profile?')) {
      await contentService.deleteFounder(id);
      load();
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Founders & Leadership</h1>
          <p className="text-xs text-slate-500 mt-1">Founding directors and executive leadership profiles.</p>
        </div>
        <button type="button" onClick={() => handleOpen()} className="admin-btn admin-btn-primary text-xs">
          <Plus className="w-4 h-4" /> Add Profile
        </button>
      </div>

      {loading ? (
        <div className="p-12 text-center text-slate-400">Loading founders...</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
          {founders.map(f => (
            <div key={f.id} className="admin-card bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col justify-between shadow-sm">
              <div>
                <div className="h-56 bg-slate-100 dark:bg-slate-800 relative overflow-hidden">
                  <img
                    src={resolveImageUrl(f.image_url)}
                    alt={f.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = resolveImageUrl('/owner-1.jpg');
                    }}
                  />
                </div>
                <div className="p-4 bg-white dark:bg-slate-900">
                  <h3 className="font-bold text-base text-slate-900 dark:text-white">{f.name}</h3>
                  <span className="text-[11px] font-semibold text-indigo-600 dark:text-amber-400 uppercase tracking-wider block mt-0.5">{f.designation}</span>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-2 line-clamp-3">{f.biography}</p>
                </div>
              </div>
              <div className="p-3 bg-slate-50 dark:bg-slate-950/60 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-1">
                <button type="button" onClick={() => handleOpen(f)} className="p-1.5 rounded text-slate-500 hover:text-indigo-600"><Edit2 className="w-4 h-4" /></button>
                <button type="button" onClick={() => handleDelete(f.id)} className="p-1.5 rounded text-slate-400 hover:text-rose-600"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-6">
            <h3 className="text-lg font-bold mb-4">{editing ? 'Edit Profile' : 'Add Founder Profile'}</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Name</label>
                <input type="text" required value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="admin-input" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Designation</label>
                <input type="text" required value={form.designation} onChange={e => setForm({...form, designation: e.target.value})} className="admin-input" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Photo URL</label>
                <input type="text" value={form.image_url} onChange={e => setForm({...form, image_url: e.target.value})} className="admin-input" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Biography</label>
                <textarea rows={3} value={form.biography} onChange={e => setForm({...form, biography: e.target.value})} className="admin-input" />
              </div>
              <div className="flex justify-end gap-2 pt-4 border-t border-slate-100 dark:border-slate-800">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-xs font-semibold text-slate-600">Cancel</button>
                <button type="submit" className="px-5 py-2 rounded-lg bg-indigo-600 text-white font-bold text-xs">Save Profile</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
