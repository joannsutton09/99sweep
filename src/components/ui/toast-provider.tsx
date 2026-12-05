'use client';

import React, { useEffect, useState } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'info';

export interface ToastItem {
  id: string;
  type: ToastType;
  message: string;
}

const TOAST_EVENT = '99s_toast_event';

export function showToast(message: string, type: ToastType = 'info') {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent(TOAST_EVENT, {
      detail: { id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`, type, message },
    }),
  );
}

export const toast = {
  success: (msg: string) => showToast(msg, 'success'),
  error: (msg: string) => showToast(msg, 'error'),
  info: (msg: string) => showToast(msg, 'info'),
};

export const ToastContainer: React.FC = () => {
  const [items, setItems] = useState<ToastItem[]>([]);

  useEffect(() => {
    const onToast = (e: Event) => {
      const detail = (e as CustomEvent<ToastItem>).detail;
      if (!detail?.message) return;
      setItems((prev) => [...prev.slice(-3), detail]);
      setTimeout(() => {
        setItems((prev) => prev.filter((item) => item.id !== detail.id));
      }, 4200);
    };
    window.addEventListener(TOAST_EVENT, onToast);
    return () => window.removeEventListener(TOAST_EVENT, onToast);
  }, []);

  if (items.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed right-4 bottom-5 z-[100] flex w-full max-w-sm flex-col gap-2.5 px-2 sm:right-6 sm:bottom-6"
    >
      {items.map((item) => {
        const isSuccess = item.type === 'success';
        const isError = item.type === 'error';
        return (
          <div
            key={item.id}
            role="status"
            className={`pointer-events-auto flex items-start gap-3 rounded-2xl border px-4 py-3 shadow-2xl backdrop-blur-md transition-all ${
              isSuccess
                ? 'border-[var(--success)]/45 bg-[#122e2b]/95 text-[var(--success)]'
                : isError
                  ? 'border-red-400/45 bg-[#2f1024]/95 text-[var(--danger-text)]'
                  : 'border-[var(--border-strong)] bg-[var(--surface-overlay)]/95 text-white'
            }`}
          >
            {isSuccess ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            ) : isError ? (
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            ) : (
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" />
            )}
            <p className="flex-1 font-['Inter'] text-xs leading-relaxed font-semibold text-white">
              {item.message}
            </p>
            <button
              type="button"
              aria-label="Dismiss notification"
              onClick={() => setItems((prev) => prev.filter((x) => x.id !== item.id))}
              className="text-white/60 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
