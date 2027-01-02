import React, { useEffect } from 'react';
import { AlertTriangle, X } from 'lucide-react';

export interface ConfirmDialogConfig {
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel?: string;
  tone?: 'warning' | 'danger';
  onConfirm: () => void;
}

interface ConfirmActionModalProps {
  dialog: ConfirmDialogConfig | null;
  onCancel: () => void;
}

export const ConfirmActionModal: React.FC<ConfirmActionModalProps> = ({ dialog, onCancel }) => {
  useEffect(() => {
    if (!dialog) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [dialog, onCancel]);

  if (!dialog) return null;

  const isDanger = dialog.tone === 'danger';

  return (
    <div
      id="confirm-action-modal-backdrop"
      className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fadeIn"
      onClick={onCancel}
    >
      <div
        id="confirm-action-modal-panel"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-action-title"
        className={`w-full max-w-sm rounded-2xl bg-slate-900 border shadow-2xl p-5 text-slate-100 space-y-4 ${
          isDanger ? 'border-rose-500/50' : 'border-amber-500/50'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div
              className={`p-2 rounded-xl border shrink-0 ${
                isDanger
                  ? 'bg-rose-500/15 border-rose-500/40 text-rose-400'
                  : 'bg-amber-500/15 border-amber-500/40 text-amber-400'
              }`}
            >
              <AlertTriangle className="w-5 h-5" />
            </div>
            <h3 id="confirm-action-title" className="text-sm sm:text-base font-bold text-white leading-snug">
              {dialog.title}
            </h3>
          </div>
          <button
            id="btn-confirm-modal-close"
            onClick={onCancel}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label="Chiudi"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Message */}
        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{dialog.message}</p>

        {/* Actions */}
        <div className="flex items-center justify-end gap-2 pt-1">
          <button
            id="btn-confirm-modal-cancel"
            onClick={onCancel}
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold transition-all cursor-pointer"
          >
            {dialog.cancelLabel || 'Annulla'}
          </button>
          <button
            id="btn-confirm-modal-proceed"
            onClick={() => {
              const fn = dialog.onConfirm;
              onCancel();
              fn();
            }}
            className={`px-4 py-2 rounded-xl text-xs font-bold shadow-lg transition-all cursor-pointer ${
              isDanger
                ? 'bg-rose-500 hover:bg-rose-400 text-slate-950'
                : 'bg-amber-400 hover:bg-amber-300 text-slate-950'
            }`}
          >
            {dialog.confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
