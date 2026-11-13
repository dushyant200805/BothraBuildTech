import React, { useState, useEffect } from 'react';
import { Sliders, Save, RefreshCw, CheckCircle2 } from 'lucide-react';
import { websiteContentService } from '../../services/contentService';

export default function WebsiteContentPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingKey, setSavingKey] = useState(null);
  const [successMsg, setSuccessMsg] = useState('');
  const [activeGroup, setActiveGroup] = useState('all');

  const loadContent = async () => {
    setLoading(true);
    const res = await websiteContentService.getAll();
    if (res.success && res.data) {
      setItems(res.data);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadContent();
  }, []);

  const handleValueChange = (key, val) => {
    setItems((prev) =>
      prev.map((item) => (item.key === key ? { ...item, value: val } : item))
    );
  };

  const handleSave = async (item) => {
    setSavingKey(item.key);
    const res = await websiteContentService.update(item.key, {
      value: item.value,
      group: item.group,
      label: item.label,
    });
    setSavingKey(null);

    if (res.success) {
      setSuccessMsg(`"${item.label || item.key}" saved successfully.`);
      setTimeout(() => setSuccessMsg(''), 3000);
    }
  };

  const groups = ['all', ...Array.from(new Set(items.map((i) => i.group || 'general')))];

  const filteredItems = activeGroup === 'all'
    ? items
    : items.filter((i) => (i.group || 'general') === activeGroup);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            <Sliders className="w-6 h-6 text-indigo-600 dark:text-amber-400" />
            <span>Website Content & Config</span>
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Manage global content, contact details, social links, and footer information.
          </p>
        </div>
        <button
          type="button"
          onClick={loadContent}
          className="inline-flex items-center gap-2 px-3.5 py-2 border border-slate-300 dark:border-slate-700 rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 transition cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {successMsg && (
        <div className="flex items-center gap-2 p-3 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 text-sm rounded-lg border border-emerald-200 dark:border-emerald-800">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Group Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 gap-2 overflow-x-auto pb-px">
        {groups.map((grp) => (
          <button
            type="button"
            key={grp}
            onClick={() => setActiveGroup(grp)}
            className={`px-4 py-2 text-xs font-semibold uppercase tracking-wider transition-all border-b-2 capitalize whitespace-nowrap cursor-pointer ${
              activeGroup === grp
                ? 'border-indigo-600 dark:border-amber-400 text-indigo-600 dark:text-amber-400'
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {grp}
          </button>
        ))}
      </div>

      {/* Content Form Cards */}
      {loading ? (
        <div className="p-12 text-center text-slate-400">Loading configurations...</div>
      ) : filteredItems.length === 0 ? (
        <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
          No configuration entries found.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredItems.map((item) => (
            <div
              key={item.key}
              className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-3 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between">
                  <label className="block text-sm font-semibold text-slate-800 dark:text-slate-100">
                    {item.label || item.key}
                  </label>
                  <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 uppercase bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded border border-slate-200/50 dark:border-slate-700">
                    {item.key}
                  </span>
                </div>
                {item.description && (
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{item.description}</p>
                )}

                <div className="mt-3">
                  {item.type === 'textarea' ? (
                    <textarea
                      rows={4}
                      value={typeof item.value === 'object' ? JSON.stringify(item.value, null, 2) : item.value || ''}
                      onChange={(e) => handleValueChange(item.key, e.target.value)}
                      className="w-full text-xs font-mono p-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                    />
                  ) : item.type === 'json' || (typeof item.value === 'object' && item.value !== null) ? (
                    <textarea
                      rows={5}
                      value={typeof item.value === 'object' ? JSON.stringify(item.value, null, 2) : item.value || ''}
                      onChange={(e) => {
                        try {
                          const parsed = JSON.parse(e.target.value);
                          handleValueChange(item.key, parsed);
                        } catch {
                          handleValueChange(item.key, e.target.value);
                        }
                      }}
                      className="w-full text-xs font-mono p-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                    />
                  ) : (
                    <input
                      type="text"
                      value={item.value || ''}
                      onChange={(e) => handleValueChange(item.key, e.target.value)}
                      className="w-full text-sm px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                    />
                  )}
                </div>
              </div>

              <div className="flex justify-end pt-2 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => handleSave(item)}
                  disabled={savingKey === item.key}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-lg shadow-sm transition disabled:opacity-50 cursor-pointer"
                >
                  <Save className={`w-3.5 h-3.5 ${savingKey === item.key ? 'animate-spin' : ''}`} />
                  <span>{savingKey === item.key ? 'Saving...' : 'Save Changes'}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
