import { useState, useEffect, useCallback } from 'react';
import { registerAlertTrigger } from '../utils/swalService';

const ICON_CONFIG = {
  success: {
    ring: 'border-emerald-200 bg-emerald-50 text-emerald-600',
    btn: 'bg-emerald-600 hover:bg-emerald-700 focus:ring-emerald-300',
    symbol: '✓',
  },
  error: {
    ring: 'border-rose-200 bg-rose-50 text-rose-600',
    btn: 'bg-rose-600 hover:bg-rose-700 focus:ring-rose-300',
    symbol: '✕',
  },
  warning: {
    ring: 'border-amber-200 bg-amber-50 text-amber-600',
    btn: 'bg-amber-600 hover:bg-amber-700 focus:ring-amber-300',
    symbol: '!',
  },
  info: {
    ring: 'border-blue-200 bg-blue-50 text-blue-600',
    btn: 'bg-blue-600 hover:bg-blue-700 focus:ring-blue-300',
    symbol: 'i',
  },
};

export default function SwalAlertHost() {
  const [modal, setModal] = useState({
    open: false,
    type: 'success',
    title: '',
    message: '',
    isConfirm: false,
    confirmText: 'Confirm',
    timer: 0,
    resolve: null,
  });

  const handleClose = useCallback((confirmed = false) => {
    setModal((prev) => {
      if (prev.resolve) prev.resolve(confirmed);
      return { ...prev, open: false, resolve: null };
    });
  }, []);

  useEffect(() => {
    return registerAlertTrigger((payload) => setModal(payload));
  }, []);

  // Auto-close timer (e.g., 2000ms for success alerts)
  useEffect(() => {
    if (!modal.open || !modal.timer || modal.isConfirm) return;
    const id = setTimeout(() => {
      handleClose(true);
    }, modal.timer);
    return () => clearTimeout(id);
  }, [modal.open, modal.timer, modal.isConfirm, handleClose]);

  useEffect(() => {
    if (!modal.open) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') handleClose(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modal.open, handleClose]);

  if (!modal.open) return null;

  const cfg = ICON_CONFIG[modal.type] || ICON_CONFIG.info;

  return (
    <div
      className="fixed inset-0 z-9999 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]"
      onClick={() => !modal.isConfirm && handleClose(false)}
    >
      <div
        className="w-full max-w-sm transform rounded-2xl bg-white p-6 text-center shadow-2xl transition-all"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className={`mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full border-4 text-3xl font-bold ${cfg.ring}`}
        >
          {cfg.symbol}
        </div>
        <h3 className="mb-1.5 text-lg font-bold text-slate-900">{modal.title}</h3>
        <p className="mb-6 max-h-60 overflow-y-auto whitespace-pre-line text-sm leading-relaxed text-slate-600">
          {modal.message}
        </p>

        {/* <p className="mb-6 text-sm leading-relaxed text-slate-600">{modal.message}</p> */}
        <div className="flex justify-center gap-3">
          {modal.isConfirm && (
            <button
              type="button"
              onClick={() => handleClose(false)}
              className="rounded-lg border border-slate-300 bg-white px-5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
          )}
          <button
            type="button"
            autoFocus
            onClick={() => handleClose(true)}
            className={`rounded-lg px-6 py-2 text-sm font-semibold text-white shadow-sm focus:outline-none focus:ring-4 ${cfg.btn}`}
          >
            {modal.isConfirm ? modal.confirmText : 'OK'}
          </button>
        </div>
      </div>
    </div>
  );
}
