import React, { useState, useEffect } from 'react';
import { Plus, Trash2, ChevronUp, ChevronDown, Save, CheckCircle2 } from 'lucide-react';
import navigationService from '../../services/navigationService';
import pagesService from '../../services/pagesService';

export default function NavigationManagementPage() {
  const [menus, setMenus] = useState([]);
  const [selectedMenuId, setSelectedMenuId] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [pages, setPages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  // New Item State
  const [newItem, setNewItem] = useState({
    label: '',
    destination_type: 'cms_page',
    page_id: '',
    url: '',
    target: '_self',
  });

  useEffect(() => {
    loadMenus();
    pagesService.getPages({ per_page: 100, status: 'published' }).then(res => {
      if (res.success && res.data) setPages(res.data);
    });
  }, []);

  const loadMenus = async () => {
    setLoading(true);
    const res = await navigationService.getMenus();
    setLoading(false);

    if (res.success && res.data?.length > 0) {
      setMenus(res.data);
      if (!selectedMenuId) {
        setSelectedMenuId(res.data[0].id);
        loadMenuItems(res.data[0].id);
      }
    }
  };

  const loadMenuItems = async (menuId) => {
    const res = await navigationService.getMenuItems(menuId);
    if (res.success && res.items) {
      setMenuItems(res.items);
    }
  };

  const handleMenuChange = (id) => {
    setSelectedMenuId(id);
    loadMenuItems(id);
    setMessage('');
  };

  const handleAddItem = (e) => {
    e.preventDefault();
    if (!newItem.label) return;

    let targetUrl = newItem.url;
    if (newItem.destination_type === 'cms_page' && newItem.page_id) {
      const matchedPage = pages.find(p => String(p.id) === String(newItem.page_id));
      if (matchedPage) targetUrl = matchedPage.full_path;
    }

    const itemToAdd = {
      label: newItem.label,
      destination_type: newItem.destination_type,
      page_id: newItem.page_id || null,
      url: targetUrl || '/',
      target: newItem.target,
      display_order: menuItems.length + 1,
      is_visible: true,
      children: [],
    };

    setMenuItems(prev => [...prev, itemToAdd]);
    setNewItem({ label: '', destination_type: 'cms_page', page_id: '', url: '', target: '_self' });
  };

  const handleMoveUp = (index) => {
    if (index === 0) return;
    const items = [...menuItems];
    const temp = items[index - 1];
    items[index - 1] = items[index];
    items[index] = temp;
    setMenuItems(items);
  };

  const handleMoveDown = (index) => {
    if (index === menuItems.length - 1) return;
    const items = [...menuItems];
    const temp = items[index + 1];
    items[index + 1] = items[index];
    items[index] = temp;
    setMenuItems(items);
  };

  const handleRemove = (index) => {
    setMenuItems(prev => prev.filter((_, i) => i !== index));
  };

  const handleSaveTree = async () => {
    if (!selectedMenuId) return;
    setSaving(true);
    setMessage('');

    const res = await navigationService.updateMenuItems(selectedMenuId, menuItems);
    setSaving(false);

    if (res.success) {
      setMessage('Navigation menu changes published successfully.');
      loadMenuItems(selectedMenuId);
    } else {
      setMessage('Error updating navigation menu.');
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Navigation Menu Management
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Build and reorder header, sidebar, and footer menus.
          </p>
        </div>

        <button
          type="button"
          disabled={saving}
          onClick={handleSaveTree}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-md shadow-indigo-600/20 transition-all cursor-pointer"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Saving...' : 'Save & Publish Menu'}</span>
        </button>
      </div>

      {message && (
        <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>{message}</span>
        </div>
      )}

      {/* Menu Selector Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 gap-2">
        {menus.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => handleMenuChange(m.id)}
            className={`px-5 py-3 text-xs sm:text-sm font-bold border-b-2 transition-all ${
              selectedMenuId === m.id
                ? 'border-indigo-600 text-indigo-600 dark:text-amber-400 bg-white/40 dark:bg-slate-900/40'
                : 'border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {m.name} ({m.menu_key})
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Add Menu Item Form */}
        <div className="lg:col-span-1">
          <div className="admin-card p-6 space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Add Navigation Item</h3>
            <form onSubmit={handleAddItem} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                  Display Label *
                </label>
                <input
                  type="text"
                  required
                  value={newItem.label}
                  onChange={(e) => setNewItem({ ...newItem, label: e.target.value })}
                  className="admin-input"
                  placeholder="e.g. Infrastructure"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                  Destination Type
                </label>
                <select
                  value={newItem.destination_type}
                  onChange={(e) => setNewItem({ ...newItem, destination_type: e.target.value })}
                  className="admin-input"
                >
                  <option value="cms_page">Dynamic CMS Page</option>
                  <option value="internal_route">System Internal Route</option>
                  <option value="external_url">External Website Link</option>
                </select>
              </div>

              {newItem.destination_type === 'cms_page' && (
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                    Select CMS Page
                  </label>
                  <select
                    value={newItem.page_id}
                    onChange={(e) => setNewItem({ ...newItem, page_id: e.target.value })}
                    className="admin-input"
                  >
                    <option value="">Select published page...</option>
                    {pages.map(p => (
                      <option key={p.id} value={p.id}>{p.title} ({p.full_path})</option>
                    ))}
                  </select>
                </div>
              )}

              {newItem.destination_type !== 'cms_page' && (
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                    Destination URL
                  </label>
                  <input
                    type="text"
                    value={newItem.url}
                    onChange={(e) => setNewItem({ ...newItem, url: e.target.value })}
                    className="admin-input"
                    placeholder="/projects or https://..."
                  />
                </div>
              )}

              <button
                type="submit"
                className="w-full py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add to Menu</span>
              </button>
            </form>
          </div>
        </div>

        {/* Right: Items Tree & Reorder */}
        <div className="lg:col-span-2">
          <div className="admin-card p-6 space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Menu Item Structure</h3>
            <p className="text-xs text-slate-500">Order of items rendered in the visitor interface.</p>

            {loading ? (
              <div className="py-12 text-center text-xs text-slate-400">
                Loading menu structure...
              </div>
            ) : menuItems.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-400">
                No items in this menu. Add items from the left form.
              </div>
            ) : (
              <div className="space-y-2">
                {menuItems.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex flex-col gap-0.5">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => handleMoveUp(idx)}
                          className="p-0.5 rounded text-slate-400 hover:text-indigo-600 disabled:opacity-20"
                        >
                          <ChevronUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === menuItems.length - 1}
                          onClick={() => handleMoveDown(idx)}
                          className="p-0.5 rounded text-slate-400 hover:text-indigo-600 disabled:opacity-20"
                        >
                          <ChevronDown className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <span className="w-6 h-6 rounded bg-slate-100 dark:bg-slate-800 text-[11px] font-mono font-bold flex items-center justify-center">
                        {idx + 1}
                      </span>

                      <div>
                        <span className="font-bold text-sm text-slate-900 dark:text-white block">
                          {item.label}
                        </span>
                        <span className="text-[11px] font-mono text-slate-400 block">
                          {item.url}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleRemove(idx)}
                      className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
