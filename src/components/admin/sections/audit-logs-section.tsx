'use client';

import React from 'react';
import type { AuditLogRow } from '@/components/admin/admin-types';

export function AuditLogsSection({
  auditLogs,
  auditTotal,
  auditTotalPages,
  auditRoleFilter,
  setAuditRoleFilter,
  auditEntityFilter,
  setAuditEntityFilter,
  auditActionFilter,
  setAuditActionFilter,
  auditDateFrom,
  setAuditDateFrom,
  auditDateTo,
  setAuditDateTo,
  setSearch,
  page,
  setPage,
  perPage,
  setPerPage,
  loadAll,
}: {
  auditLogs: AuditLogRow[];
  auditTotal: number;
  auditTotalPages: number;
  auditRoleFilter: string;
  setAuditRoleFilter: (v: string) => void;
  auditEntityFilter: string;
  setAuditEntityFilter: (v: string) => void;
  auditActionFilter: string;
  setAuditActionFilter: (v: string) => void;
  auditDateFrom: string;
  setAuditDateFrom: (v: string) => void;
  auditDateTo: string;
  setAuditDateTo: (v: string) => void;
  setSearch: (v: string) => void;
  page: number;
  setPage: React.Dispatch<React.SetStateAction<number>>;
  perPage: number;
  setPerPage: (n: number) => void;
  loadAll: () => Promise<void>;
}) {
  return (
    <section className="mt-2 space-y-4">
      <div className="rounded-xl border border-slate-800 bg-[#111827] p-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <label className="mb-1 block text-[10px] font-semibold text-slate-400 uppercase">
              User Role
            </label>
            <select
              value={auditRoleFilter}
              onChange={(e) => {
                setAuditRoleFilter(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 text-xs text-white"
            >
              <option value="all">All Roles</option>
              <option value="player">Player</option>
              <option value="staff">Staff</option>
              <option value="admin">Admin</option>
              <option value="system">System</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-[10px] font-semibold text-slate-400 uppercase">
              Category / Entity
            </label>
            <select
              value={auditEntityFilter}
              onChange={(e) => {
                setAuditEntityFilter(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 text-xs text-white"
            >
              <option value="all">All Categories</option>
              <option value="auth">Auth (Login / Signup / Logout)</option>
              <option value="players">Players &amp; Wallets</option>
              <option value="transactions">Deposits &amp; Transactions</option>
              <option value="redemptions">Redemptions</option>
              <option value="game-accounts">Game Accounts</option>
              <option value="affiliates">Affiliates &amp; Referrals</option>
              <option value="plans">Deposit Plans</option>
              <option value="settings">Website Settings</option>
              <option value="staff">Staff &amp; Permissions</option>
              <option value="support">Support</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-[10px] font-semibold text-slate-400 uppercase">
              Action Filter
            </label>
            <input
              type="text"
              placeholder="e.g. login, delete, update"
              value={auditActionFilter}
              onChange={(e) => {
                setAuditActionFilter(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 text-xs text-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-[10px] font-semibold text-slate-400 uppercase">
              From Date
            </label>
            <input
              type="date"
              value={auditDateFrom}
              onChange={(e) => {
                setAuditDateFrom(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 text-xs text-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-[10px] font-semibold text-slate-400 uppercase">
              To Date
            </label>
            <input
              type="date"
              value={auditDateTo}
              onChange={(e) => {
                setAuditDateTo(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 text-xs text-white"
            />
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <span className="text-slate-400">
              Showing {auditLogs.length} of {auditTotal} logs
            </span>
            <select
              value={perPage}
              onChange={(e) => {
                setPerPage(Number(e.target.value));
                setPage(1);
              }}
              className="rounded-lg border border-slate-700 bg-[#0B0F17] px-2 py-1 text-xs text-white"
            >
              <option value={10}>10 / page</option>
              <option value={20}>20 / page</option>
              <option value={50}>50 / page</option>
            </select>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setAuditRoleFilter('all');
                setAuditEntityFilter('all');
                setAuditActionFilter('');
                setAuditDateFrom('');
                setAuditDateTo('');
                setSearch('');
                setPage(1);
              }}
              className="rounded-lg border border-slate-700 px-3 py-1 font-semibold text-slate-300 hover:bg-slate-800"
            >
              Reset Filters
            </button>
            <button
              type="button"
              onClick={() => void loadAll()}
              className="rounded-lg bg-indigo-600 px-3 py-1 font-semibold text-white hover:bg-indigo-500"
            >
              Apply Filters
            </button>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-800 bg-[#111827]">
        <table className="w-full min-w-[760px] text-left text-xs">
          <thead className="border-b border-slate-800 text-slate-400">
            <tr>
              <th className="px-4 py-3">Timestamp</th>
              <th className="px-4 py-3">Actor</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Action</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">IP</th>
              <th className="px-4 py-3">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {auditLogs.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-slate-400">
                  No audit logs match the selected filters.
                </td>
              </tr>
            ) : (
              auditLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-800/30">
                  <td className="whitespace-nowrap px-4 py-3 font-mono text-[11px] text-slate-400">
                    {new Date(log.created_at).toLocaleString()}
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-semibold text-white">{log.actor_email || 'Anonymous'}</div>
                    {log.actor_id && (
                      <div className="font-mono text-[10px] text-slate-400">{log.actor_id}</div>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                        log.actor_role === 'admin'
                          ? 'bg-indigo-500/20 text-indigo-300'
                          : log.actor_role === 'staff'
                            ? 'bg-amber-500/20 text-amber-300'
                            : 'bg-emerald-500/20 text-emerald-300'
                      }`}
                    >
                      {log.actor_role}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono font-semibold text-indigo-300">
                    {log.action}
                  </td>
                  <td className="px-4 py-3 text-slate-300">{log.entity_type}</td>
                  <td className="px-4 py-3 font-mono text-[11px] text-slate-400">
                    {log.ip_address || '—'}
                  </td>
                  <td className="max-w-[260px] truncate px-4 py-3 font-mono text-[11px] text-slate-400">
                    {JSON.stringify(log.details)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {auditTotalPages > 1 && (
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span>
            Page {page} of {auditTotalPages}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded-lg border border-slate-700 px-3 py-1 font-semibold text-white disabled:opacity-40"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={page >= auditTotalPages}
              onClick={() => setPage((p) => Math.min(auditTotalPages, p + 1))}
              className="rounded-lg border border-slate-700 px-3 py-1 font-semibold text-white disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
