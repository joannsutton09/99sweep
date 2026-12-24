'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Bell, CheckCheck } from 'lucide-react';

interface NotificationItem {
  id: string;
  title: string;
  body: string;
  link: string | null;
  is_read: boolean;
  created_at: string;
}

export const NotificationBell: React.FC<{ audience: 'player' | 'admin' }> = ({ audience }) => {
  const [open, setOpen] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const loadNotifications = useCallback(async () => {
    try {
      const res = await fetch(`/api/notifications?audience=${audience}`);
      if (!res.ok) return;
      const data = (await res.json()) as {
        notifications?: NotificationItem[];
        unreadCount?: number;
      };
      setItems(data.notifications ?? []);
      setUnreadCount(data.unreadCount ?? 0);
    } catch {
      // ignore
    }
  }, [audience]);

  useEffect(() => {
    queueMicrotask(() => {
      void loadNotifications();
    });
    const timer = setInterval(() => {
      if (typeof document === 'undefined' || document.visibilityState === 'visible') {
        void loadNotifications();
      }
    }, 15000);
    return () => clearInterval(timer);
  }, [loadNotifications]);

  const markRead = async (notificationId?: string) => {
    setItems((prev) =>
      prev.map((n) => (!notificationId || n.id === notificationId ? { ...n, is_read: true } : n)),
    );
    setUnreadCount((prev) => (notificationId ? Math.max(0, prev - 1) : 0));

    await fetch('/api/notifications', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(
        notificationId ? { audience, notificationId } : { audience, markAll: true },
      ),
    }).catch(() => {});
  };

  const visibleItems = showAll ? items : items.slice(0, 5);

  return (
    <div className="relative">
      <button
        type="button"
        aria-label="Notifications"
        onClick={() => setOpen((v) => !v)}
        className="relative flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-white transition-colors hover:border-[var(--primary)]"
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-black text-white">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-[320px] overflow-hidden rounded-2xl border border-[var(--primary)]/40 bg-[var(--bg-base)] shadow-[0_16px_48px_rgba(0,0,0,0.7)] sm:w-[360px]">
          <div className="flex items-center justify-between border-b border-[var(--border)] bg-[var(--bg-card-solid)] px-4 py-3">
            <span className="font-['Outfit'] text-sm font-extrabold text-white">
              Notifications {unreadCount > 0 ? `(${unreadCount})` : ''}
            </span>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={() => void markRead()}
                className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--accent)] hover:underline"
              >
                <CheckCheck className="h-3.5 w-3.5" />
                Mark all read
              </button>
            )}
          </div>

          <div className="royale-scroll max-h-[320px] divide-y divide-[var(--border)] overflow-y-auto">
            {visibleItems.length === 0 ? (
              <p className="px-4 py-6 text-center text-xs text-[var(--text-muted)]">
                No notifications yet.
              </p>
            ) : (
              visibleItems.map((n) => {
                const content = (
                  <div
                    className={`px-4 py-3 text-left transition-colors hover:bg-white/[0.04] ${
                      !n.is_read ? 'bg-[var(--primary)]/10' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-white">{n.title}</span>
                      {!n.is_read && <span className="h-2 w-2 shrink-0 rounded-full bg-[var(--primary)]" />}
                    </div>
                    <p className="mt-0.5 text-[11px] text-[var(--text-body)]">{n.body}</p>
                    <span className="mt-1 block text-[10px] text-[var(--text-muted)]">
                      {new Date(n.created_at).toLocaleString()}
                    </span>
                  </div>
                );

                return n.link ? (
                  <Link
                    key={n.id}
                    href={n.link}
                    onClick={() => {
                      if (!n.is_read) void markRead(n.id);
                      setOpen(false);
                    }}
                    className="block"
                  >
                    {content}
                  </Link>
                ) : (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => {
                      if (!n.is_read) void markRead(n.id);
                    }}
                    className="block w-full"
                  >
                    {content}
                  </button>
                );
              })
            )}
          </div>

          {items.length > 5 && (
            <div className="border-t border-[var(--border)] bg-[var(--bg-card-solid)] p-2 text-center">
              <button
                type="button"
                onClick={() => setShowAll((v) => !v)}
                className="w-full rounded-lg py-1.5 text-xs font-bold text-[var(--primary-text)] hover:bg-white/5"
              >
                {showAll ? 'Show Less' : `View All (${items.length})`}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
