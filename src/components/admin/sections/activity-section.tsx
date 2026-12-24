'use client';

import React from 'react';
import type { ConsentRow, SpinRow } from '@/components/admin/admin-types';

export function ActivitySection({
  spins,
  consents,
  matches,
}: {
  spins: SpinRow[];
  consents: ConsentRow[];
  matches: (val: unknown) => boolean;
}) {
  return (
    <section className="mt-2 grid grid-cols-1 gap-6 lg:grid-cols-2">
      <div>
        <h2 className="mb-3 font-['Outfit'] text-xl font-black text-white">
          Recent Daily Spins ({spins.length})
        </h2>
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-input)] p-4 text-xs">
          {spins.filter(matches).map((s) => (
            <div
              key={s.id}
              className="flex items-center justify-between border-b border-[var(--border)] py-2.5 last:border-0"
            >
              <span className="font-mono text-[var(--text-muted)]">{s.user_id.slice(0, 8)}…</span>
              <span className="font-bold text-[var(--accent)]">{s.sc_amount} Freeplay</span>
              <span className="text-[var(--text-muted)]">Day {s.streak_day}</span>
            </div>
          ))}
          {spins.length === 0 && (
            <p className="py-6 text-center text-[var(--text-muted)]">No spin logs yet.</p>
          )}
        </div>
      </div>

      <div>
        <h2 className="mb-3 font-['Outfit'] text-xl font-black text-white">
          Compliance Consents ({consents.length})
        </h2>
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-input)] p-4 text-xs">
          {consents.filter(matches).map((c) => (
            <div
              key={c.id}
              className="flex items-center justify-between border-b border-[var(--border)] py-2.5 last:border-0"
            >
              <span className="font-bold text-white">{c.document_slug}</span>
              <span className="text-[var(--text-muted)]">v{c.version}</span>
              <span className="text-[var(--text-muted)]">
                {new Date(c.accepted_at).toLocaleDateString()}
              </span>
            </div>
          ))}
          {consents.length === 0 && (
            <p className="py-6 text-center text-[var(--text-muted)]">No consent logs yet.</p>
          )}
        </div>
      </div>
    </section>
  );
}
