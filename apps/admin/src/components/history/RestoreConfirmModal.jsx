import React from 'react';
import { AlertTriangle, RotateCcw, X, ShieldAlert, CheckCircle2 } from 'lucide-react';

export default function RestoreConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  version,
  pageTitle,
  restoringSection = null,
  isRestoring = false,
}) {
  if (!isOpen || !version) return null;

  const isFullPage = !restoringSection;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-amber-50/50 dark:bg-amber-950/20">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-900/60 text-amber-700 dark:text-amber-400 flex items-center justify-center flex-shrink-0">
              <RotateCcw className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {isFullPage ? 'Rollback & Restore Version' : `Restore Section: ${restoringSection.label || restoringSection.type}`}
              </h3>
              <p className="text-xs text-slate-500">
                Target: Version {version.versionNumber} ({new Date(version.createdAt).toLocaleDateString()})
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-4">
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 text-xs space-y-2">
            <div className="flex items-center justify-between text-slate-600 dark:text-slate-400">
              <span className="font-semibold">Target Page:</span>
              <span className="font-bold text-slate-900 dark:text-white">{pageTitle}</span>
            </div>
            <div className="flex items-center justify-between text-slate-600 dark:text-slate-400">
              <span className="font-semibold">Version to Restore:</span>
              <span className="font-mono font-bold text-indigo-600 dark:text-amber-400">
                v{version.versionNumber} • {version.summary}
              </span>
            </div>
            <div className="flex items-center justify-between text-slate-600 dark:text-slate-400">
              <span className="font-semibold">Original Snapshot Date:</span>
              <span>{new Date(version.createdAt).toLocaleString()}</span>
            </div>
          </div>

          {/* Safety Notice */}
          <div className="p-4 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200/60 dark:border-indigo-800/60 flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-indigo-600 dark:text-indigo-400 flex-shrink-0 mt-0.5" />
            <div className="text-xs text-indigo-950 dark:text-indigo-200 leading-relaxed">
              <p className="font-bold">Zero Data Loss Guarantee:</p>
              <p className="mt-1">
                Your current active page state will be automatically captured as a new backup version before the rollback begins. Restoring will create a new version entry in history rather than overwriting past records.
              </p>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-slate-50 dark:bg-slate-950/60 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-3">
          <button
            type="button"
            disabled={isRestoring}
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={isRestoring}
            onClick={() => onConfirm(version, restoringSection)}
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-md transition-all disabled:opacity-50"
          >
            <RotateCcw className={`w-3.5 h-3.5 ${isRestoring ? 'animate-spin' : ''}`} />
            <span>{isRestoring ? 'Restoring Version...' : 'Confirm & Restore'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
