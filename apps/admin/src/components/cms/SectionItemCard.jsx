import React from 'react';
import { ChevronUp, ChevronDown, Settings, Trash2, Eye, EyeOff } from 'lucide-react';

export default function SectionItemCard({
  section,
  index,
  total,
  onMoveUp,
  onMoveDown,
  onEdit,
  onToggleEnabled,
  onRemove,
}) {
  const data = section.section_data || section.config || section.data || {};
  const rawType = section.section_type || section.type || 'section';
  const previewTitle = data.heading || data.title || data.caption || data.overlayText || section.label || rawType;

  return (
    <div className={`p-4 rounded-xl border transition-all flex items-center justify-between gap-4 ${
      section.is_enabled !== false
        ? 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-sm'
        : 'bg-slate-100/60 dark:bg-slate-950/40 border-slate-200 dark:border-slate-800/60 opacity-60'
    }`}>
      {/* Left: Reorder Controls & Index */}
      <div className="flex items-center gap-3">
        <div className="flex flex-col gap-0.5">
          <button
            type="button"
            disabled={index === 0}
            onClick={() => onMoveUp(index)}
            className="p-1 rounded text-slate-400 hover:text-indigo-600 disabled:opacity-20 hover:bg-slate-100 dark:hover:bg-slate-800"
            title="Move Section Up"
          >
            <ChevronUp className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            disabled={index === total - 1}
            onClick={() => onMoveDown(index)}
            className="p-1 rounded text-slate-400 hover:text-indigo-600 disabled:opacity-20 hover:bg-slate-100 dark:hover:bg-slate-800"
            title="Move Section Down"
          >
            <ChevronDown className="w-3.5 h-3.5" />
          </button>
        </div>

        <span className="w-6 h-6 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-mono text-xs font-bold flex items-center justify-center">
          {index + 1}
        </span>

        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-indigo-600 dark:text-amber-400">
              {rawType.replace(/[-_]/g, ' ')}
            </span>
            {section.is_enabled === false && (
              <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-200 dark:bg-slate-800 text-slate-500 font-medium">
                Disabled
              </span>
            )}
          </div>
          <h4 className="text-sm font-semibold text-slate-900 dark:text-white truncate max-w-sm sm:max-w-md mt-0.5">
            {previewTitle}
          </h4>
        </div>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onToggleEnabled(index)}
          className={`p-2 rounded-lg text-xs font-medium transition-colors ${
            section.is_enabled !== false
              ? 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
              : 'text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/30'
          }`}
          title={section.is_enabled !== false ? 'Disable Section' : 'Enable Section'}
        >
          {section.is_enabled !== false ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
        </button>

        <button
          type="button"
          onClick={() => onEdit(section, index)}
          className="p-2 rounded-lg text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 transition-colors"
          title="Edit Section Settings"
        >
          <Settings className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => onRemove(index)}
          className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
          title="Remove Section"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
