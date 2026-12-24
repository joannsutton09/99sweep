'use client';

import React from 'react';
import {
  Users,
  Gamepad2,
  Wallet,
  ArrowDownUp,
  Handshake,
  Headphones,
  Activity,
} from 'lucide-react';
import { TableControls } from '@/components/admin/admin-table-controls';
import type {
  LedgerRow,
  OverviewStats,
  PaginateResult,
} from '@/components/admin/admin-types';

export function OverviewSection({
  stats,
  recentLedger,
  tableFilter,
  setTableFilter,
  perPage,
  setPerPage,
  setPage,
  paginate,
}: {
  stats: OverviewStats;
  recentLedger: LedgerRow[];
  tableFilter: string;
  setTableFilter: (v: string) => void;
  perPage: number;
  setPerPage: (n: number) => void;
  setPage: (p: number) => void;
  paginate: <T>(arr: T[], filterFn?: (item: T) => boolean) => PaginateResult<T>;
}) {
  const paged = paginate(
    recentLedger,
    (r) => tableFilter === 'all' || r.currency === tableFilter,
  );

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
        {[
          {
            label: 'Total Players',
            val: stats.totalPlayers,
            icon: <Users className="h-4 w-4 text-indigo-400" />,
            accent: 'bg-indigo-500/10 border-indigo-500/20',
          },
          {
            label: 'Game Accounts',
            val: stats.totalGameAccounts,
            icon: <Gamepad2 className="h-4 w-4 text-sky-400" />,
            accent: 'bg-sky-500/10 border-sky-500/20',
          },
          {
            label: 'Total Deposits',
            val: `$${stats.totalDepositsUsd.toFixed(2)}`,
            icon: <Wallet className="h-4 w-4 text-emerald-400" />,
            accent: 'bg-emerald-500/10 border-emerald-500/20',
          },
          {
            label: 'Pending Redemptions',
            val: stats.pendingRedemptions,
            icon: <ArrowDownUp className="h-4 w-4 text-amber-400" />,
            accent: 'bg-amber-500/10 border-amber-500/20',
          },
          {
            label: 'Pending Affiliates',
            val: stats.pendingAffiliates,
            icon: <Handshake className="h-4 w-4 text-violet-400" />,
            accent: 'bg-violet-500/10 border-violet-500/20',
          },
          {
            label: 'Open Support Chats',
            val: stats.openSupportTickets,
            icon: <Headphones className="h-4 w-4 text-rose-400" />,
            accent: 'bg-rose-500/10 border-rose-500/20',
          },
          {
            label: 'Total Referrals',
            val: stats.totalReferrals,
            icon: <Users className="h-4 w-4 text-teal-400" />,
            accent: 'bg-teal-500/10 border-teal-500/20',
          },
          {
            label: 'Daily Spins',
            val: stats.totalSpins,
            icon: <Activity className="h-4 w-4 text-cyan-400" />,
            accent: 'bg-cyan-500/10 border-cyan-500/20',
          },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-xl border border-slate-800 bg-[#111827] p-4 transition-colors hover:border-slate-700"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold tracking-wide text-slate-400 uppercase">
                {kpi.label}
              </span>
              <div
                className={`flex h-7 w-7 items-center justify-center rounded-lg border ${kpi.accent}`}
              >
                {kpi.icon}
              </div>
            </div>
            <div className="mt-2.5 font-['Outfit'] text-2xl font-bold text-white">{kpi.val}</div>
          </div>
        ))}
      </div>

      <section>
        <h2 className="mb-3 font-['Outfit'] text-xl font-black text-white">
          Recent Platform Ledger Activity
        </h2>
        <TableControls
          filterValue={tableFilter}
          onFilterChange={setTableFilter}
          filterOptions={[
            { value: 'all', label: 'All Currencies' },
            { value: 'SC', label: 'Credits (SC)' },
            { value: 'GC', label: 'Play Credits (GC)' },
          ]}
          perPage={perPage}
          onPerPageChange={setPerPage}
          page={paged.safePage}
          totalPages={paged.totalPages}
          totalItems={paged.filtered.length}
          onPageChange={setPage}
        />
        <div className="overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--bg-input)]">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[var(--border)] text-[var(--text-muted)]">
              <tr>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Reason</th>
                <th className="px-4 py-3">Currency</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Balance After</th>
                <th className="px-4 py-3">Reference</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)] font-mono">
              {paged.slice.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-6 text-center text-[var(--text-muted)]">
                    No ledger activity recorded yet.
                  </td>
                </tr>
              ) : (
                paged.slice.map((row) => (
                  <tr key={row.id}>
                    <td className="px-4 py-3 text-[var(--text-muted)]">
                      {new Date(row.created_at).toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-white">{row.reason}</td>
                    <td className="px-4 py-3">{row.currency}</td>
                    <td
                      className={`px-4 py-3 font-bold ${
                        Number(row.amount) >= 0 ? 'text-[var(--success)]' : 'text-red-400'
                      }`}
                    >
                      {Number(row.amount) >= 0 ? `+${row.amount}` : row.amount}
                    </td>
                    <td className="px-4 py-3 text-white">{row.balance_after}</td>
                    <td className="px-4 py-3 text-[var(--text-muted)]">
                      {row.reference_id || '—'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
