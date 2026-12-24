import React, { useEffect, useState } from 'react';
import { Menu as MenuIcon, Plus, Trash2, Save, ChevronUp, ChevronDown, CheckCircle2, AlertCircle } from 'lucide-react';
import navigationService from '../../services/navigationService';

const DEFAULT_MENUS = [
  {
    id: 'nav_header',
    name: 'Header Navigation',
    location: 'header',
    items: [
      { label: 'Home', url: '/', order: 1 },
      { label: 'About Us', url: '/about-us', order: 2 },
      { label: 'Projects', url: '/projects', order: 3 },
      { label: 'Other Businesses', url: '/other-businesses', order: 4 },
      { label: 'Contact', url: '/contact', order: 5 },
    ],
  },
  {
    id: 'nav_footer',
    name: 'Footer Navigation',
    location: 'footer',
    items: [
      { label: 'About Us', url: '/about-us', order: 1 },
      { label: 'Founders', url: '/founders', order: 2 },
      { label: 'Projects', url: '/projects', order: 3 },
      { label: 'Our Infrastructure', url: '/other-businesses', order: 4 },
      { label: 'Contact', url: '/contact', order: 5 },
    ],
  },
  {
    id: 'nav_footer_ventures',
    name: 'Footer Ventures',
    location: 'footer_ventures',
    items: [
      { label: 'Bothra Buildtech', url: '/', order: 1 },
      { label: 'Bothra International', url: '/other-businesses', order: 2 },
      { label: 'Bothra Tea Co.', url: '/other-businesses', order: 3 },
      { label: 'Bodhi School', url: '/other-businesses', order: 4 },
    ],
  },
  {
    id: 'nav_footer_bothra',
    name: 'Footer Bothra',
    location: 'footer_bothra',
    items: [
      { label: 'Home', url: '/', order: 1 },
      { label: 'Privacy Policy', url: '/privacy-policy', order: 2 },
      { label: 'Terms of Use', url: '/terms-of-use', order: 3 },
    ],
  },
  {
    id: 'nav_footer_social',
    name: 'Footer Social',
    location: 'footer_social',
    items: [
      { label: 'facebook', url: 'https://facebook.com', order: 1 },
      { label: 'instagram', url: 'https://instagram.com', order: 2 },
      { label: 'linkedin', url: 'https://linkedin.com', order: 3 },
      { label: 'youtube', url: 'https://youtube.com', order: 4 },
    ],
  },
];

export default function NavigationMenusPage() {
  const [menus, setMenus] = useState([]);
  const [selectedMenuId, setSelectedMenuId] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (type, message) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const res = await navigationService.getMenus();
        const apiList = res?.success && Array.isArray(res.data) ? res.data : [];
        const existingIds = new Set(apiList.map((m) => m.id || m._id));
        const list = [
          ...apiList,
          ...DEFAULT_MENUS.filter((d) => !existingIds.has(d.id)),
        ];
        setMenus(list);
        if (list.length > 0) {
          setSelectedMenuId(list[0].id || list[0]._id);
          setItems(Array.isArray(list[0].items) ? list[0].items : []);
        }
      } catch {
        setMenus([]);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleSelectMenu = (menu) => {
    setSelectedMenuId(menu.id || menu._id);
    setItems(Array.isArray(menu.items) ? menu.items : []);
  };

  const handleAddItem = () => {
    setItems((prev) => [...prev, { label: 'New Link', url: '/', order: prev.length + 1 }]);
  };

  const handleMove = (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    const [moved] = next.splice(idx, 1);
    next.splice(target, 0, moved);
    setItems(next.map((it, i) => ({ ...it, order: i + 1 })));
  };

  const handleDeleteItem = async (idx) => {
    const next = items.filter((_, i) => i !== idx).map((it, i) => ({ ...it, order: i + 1 }));
    setItems(next);
    setMenus((prev) =>
      prev.map((m) => ((m.id || m._id) === selectedMenuId ? { ...m, items: next } : m))
    );
    if (!selectedMenuId) return;
    try {
      const res = await navigationService.updateMenuItems(selectedMenuId, next);
      if (res && res.success === false) {
        throw new Error(res.message || 'Failed to delete link.');
      }
      showToast('success', 'Link removed and menu saved.');
    } catch (err) {
      showToast('error', err?.message || 'Failed to delete link.');
    }
  };

  const handleSave = async () => {
    if (!selectedMenuId) return;
    setSaving(true);
    try {
      const res = await navigationService.updateMenuItems(selectedMenuId, items);
      if (res && res.success === false) {
        throw new Error(res.message || 'Failed to save menu items.');
      }
      setMenus((prev) =>
        prev.map((m) => ((m.id || m._id) === selectedMenuId ? { ...m, items } : m))
      );
      showToast('success', 'Navigation menu updated.');
    } catch (err) {
      showToast('error', err?.message || 'Failed to save navigation menu.');
    } finally {
      setSaving(false);
    }
  };

  const activeMenu = menus.find((m) => (m.id || m._id) === selectedMenuId);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
            <MenuIcon className="w-6 h-6 text-blue-600" />
            Navigation Menus
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Configure header, sidebar, and footer navigation links.
          </p>
        </div>
        <button
          type="button"
          disabled={saving || !selectedMenuId}
          onClick={handleSave}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-sm disabled:opacity-60"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Saving...' : 'Save Menu'}</span>
        </button>
      </div>

      {toast && (
        <div className={`px-4 py-3 rounded-xl border text-sm font-medium flex items-center gap-2 ${
          toast.type === 'success'
            ? 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-950/30 dark:border-emerald-800 dark:text-emerald-300'
            : 'bg-rose-50 border-rose-200 text-rose-800 dark:bg-rose-950/30 dark:border-rose-800 dark:text-rose-300'
        }`}>
          {toast.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          <span>{toast.message}</span>
        </div>
      )}

      {loading ? (
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-12 text-center text-sm text-slate-400">
          Loading navigation menus...
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 h-fit space-y-1.5">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400 px-2 mb-2">Menus</h2>
            {menus.map((menu) => {
              const id = menu.id || menu._id;
              const active = id === selectedMenuId;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleSelectMenu(menu)}
                  className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors flex items-center justify-between ${
                    active
                      ? 'bg-blue-50 text-blue-700 border border-blue-200 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-800'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/50 border border-transparent'
                  }`}
                >
                  <span>{menu.name || menu.location || id}</span>
                  <span className="text-xs text-slate-400">{(menu.items || []).length} links</span>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-8 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                {activeMenu ? `${activeMenu.name || activeMenu.location} Links` : 'Select a Menu'}
              </h2>
              <button
                type="button"
                onClick={handleAddItem}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Link</span>
              </button>
            </div>

            {items.length === 0 ? (
              <p className="text-sm text-slate-500 py-8 text-center">No links in this menu yet.</p>
            ) : (
              <div className="space-y-2.5">
                {items.map((item, idx) => (
                  <div key={idx} className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/30">
                    <div className="flex flex-col gap-0.5">
                      <button type="button" disabled={idx === 0} onClick={() => handleMove(idx, -1)} className="p-0.5 text-slate-400 hover:text-blue-600 disabled:opacity-25">
                        <ChevronUp className="w-3.5 h-3.5" />
                      </button>
                      <button type="button" disabled={idx === items.length - 1} onClick={() => handleMove(idx, 1)} className="p-0.5 text-slate-400 hover:text-blue-600 disabled:opacity-25">
                        <ChevronDown className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <input
                      type="text"
                      value={item.label || ''}
                      onChange={(e) => {
                        const next = [...items];
                        next[idx] = { ...next[idx], label: e.target.value };
                        setItems(next);
                      }}
                      placeholder="Link label"
                      className="flex-1 min-w-[140px] px-3 py-1.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                    />
                    <input
                      type="text"
                      value={item.url || item.path || ''}
                      onChange={(e) => {
                        const next = [...items];
                        next[idx] = { ...next[idx], url: e.target.value, path: e.target.value };
                        setItems(next);
                      }}
                      placeholder="/path"
                      className="flex-1 min-w-[140px] px-3 py-1.5 text-sm font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                    />
                    <button
                      type="button"
                      onClick={() => handleDeleteItem(idx)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                      title="Remove link"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
