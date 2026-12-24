'use client';

import React, { useEffect, useState } from 'react';
import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

interface ToastItem {
  id: string;
  type: ToastType;
  message: string;
}

const EVENT_NAME = '99s_toast';

export const toast = {
  show(type: ToastType, message: string) {
    if (typeof window === 'undefined') return;
    window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: { type, message } }));
  },
  success(message: string) {
    this.show('success', message);
  },
  error(message: string) {
    this.show('error', message);
  },
  warning(message: string) {
    this.show('warning', message);
  },
  info(message: string) {
    this.show('info', message);
  },
};

export const ToastContainer: React.FC = () => {
  const [items, setItems] = useState<ToastItem[]>([]);

  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent<{ type: ToastType; message: string }>).detail;
      if (!detail?.message) return;
      const id = `t_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      setItems((prev) => [...prev.slice(-4), { id, type: detail.type, message: detail.message }]);
      setTimeout(() => {
        setItems((prev) => prev.filter((item) => item.id !== id));
      }, 4500);
    };
    window.addEventListener(EVENT_NAME, handler);
    return () => window.removeEventListener(EVENT_NAME, handler);
  }, []);

  if (items.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed top-24 right-4 z-[70] flex w-full max-w-sm flex-col gap-2.5 px-2 sm:px-0"
    >
      {items.map((item) => {
        const styles =
          item.type === 'success'
            ? 'border-[var(--success)]/40 bg-[#0d1f1a] text-[var(--success)]'
            : item.type === 'error'
              ? 'border-red-500/40 bg-[#230e14] text-red-300'
              : item.type === 'warning'
                ? 'border-amber-500/40 bg-[#241b0b] text-amber-300'
                : 'border-[var(--primary)]/40 bg-[#17112b] text-white';

        const Icon =
          item.type === 'success'
            ? CheckCircle2
            : item.type === 'error'
              ? AlertCircle
              : item.type === 'warning'
                ? AlertTriangle
                : Info;

        return (
          <div
            key={item.id}
            role="status"
            className={`animate-in fade-in slide-in-from-right-4 flex items-start gap-2.5 rounded-2xl border px-4 py-3 text-xs font-bold shadow-2xl duration-200 ${styles}`}
          >
            <Icon className="mt-0.5 h-4 w-4 shrink-0" />
            <span className="flex-1 leading-relaxed">{item.message}</span>
            <button
              type="button"
              aria-label="Dismiss notification"
              onClick={() => setItems((prev) => prev.filter((x) => x.id !== item.id))}
              className="opacity-70 hover:opacity-100"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
