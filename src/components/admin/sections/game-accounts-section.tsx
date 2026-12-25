'use client';

import React from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import { TableControls } from '@/components/admin/admin-table-controls';
import type {
  EditModalState,
  GameAccountRow,
  PaginateResult,
  RunActionFn,
} from '@/components/admin/admin-types';

export function GameAccountsSection({
  gameAccounts,
  allowedGames,
  tableFilter,
  setTableFilter,
  perPage,
  setPerPage,
  setPage,
  paginate,
  runAction,
  runDelete,
  setEditModal,
}: {
  gameAccounts: GameAccountRow[];
  allowedGames?: Array<{ code: string; name: string; status: string; source: 'gateway' | 'static' }>;
  tableFilter: string;
  setTableFilter: (v: string) => void;
  perPage: number;
  setPerPage: (n: number) => void;
  setPage: (p: number) => void;
  paginate: <T>(arr: T[], filterFn?: (item: T) => boolean) => PaginateResult<T>;
  runAction: RunActionFn;
  runDelete: RunActionFn;
  setEditModal: React.Dispatch<React.SetStateAction<EditModalState>>;
}) {
  const paged = paginate(
    gameAccounts,
    (g) => tableFilter === 'all' || g.status === tableFilter,
  );

  return (
    <section className="mt-2 space-y-5">
      {allowedGames && allowedGames.length > 0 && (
        <div className="rounded-xl border border-slate-800 bg-[#111827] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs font-bold tracking-wider text-slate-300 uppercase">
              Allowed Games ({allowedGames.length}) —{' '}
              {allowedGames[0]?.source === 'gateway' ? 'Live API Catalog' : 'Default Static Catalog'}
            </h3>
          </div>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {allowedGames.map((g) => (
              <span
                key={g.code}
                className="rounded-lg border border-slate-700/80 bg-[#0B0F17] px-2.5 py-1 text-[11px] font-semibold text-slate-200"
              >
                {g.name}
              </span>
            ))}
          </div>
        </div>
      )}

      <div>
        <h2 className="mb-3 font-['Outfit'] text-xl font-black text-white">Player Game Accounts</h2>
      <TableControls
        filterValue={tableFilter}
        onFilterChange={setTableFilter}
        filterOptions={[
          { value: 'all', label: 'All Statuses' },
          { value: 'active', label: 'Active' },
          { value: 'suspended', label: 'Suspended' },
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
              <th className="px-4 py-3">Game</th>
              <th className="px-4 py-3">Username</th>
              <th className="px-4 py-3">Credits</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {paged.slice.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-[var(--text-muted)]">
                  No game accounts found.
                </td>
              </tr>
            ) : (
              paged.slice.map((ga) => (
                <tr key={ga.id}>
                  <td className="px-4 py-3 font-bold text-white">{ga.game_slug}</td>
                  <td className="px-4 py-3 font-mono text-[var(--accent)]">
                    {ga.game_username}
                  </td>
                  <td className="px-4 py-3 font-mono text-white">
                    {Number(ga.balance_snapshot).toFixed(2)}
                  </td>
                  <td className="px-4 py-3 font-bold text-white">{ga.status}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          void runAction(
                            '/api/admin/game-accounts',
                            { accountId: ga.id, status: 'active' },
                            `Activated ${ga.game_username}.`,
                          )
                        }
                        className="rounded-lg bg-[var(--success)]/15 px-2.5 py-1 font-bold text-[var(--success)]"
                      >
                        Activate
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          void runAction(
                            '/api/admin/game-accounts',
                            { accountId: ga.id, status: 'suspended' },
                            `Suspended ${ga.game_username}.`,
                          )
                        }
                        className="rounded-lg bg-red-500/15 px-2.5 py-1 font-bold text-red-400"
                      >
                        Suspend
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setEditModal({
                            kind: 'gameAccount',
                            data: ga,
                            status: ga.status,
                            balanceSnapshot: String(ga.balance_snapshot),
                          })
                        }
                        className="inline-flex items-center gap-1 rounded-lg bg-indigo-500/15 px-2 py-1 font-bold text-indigo-300 hover:bg-indigo-500/25"
                      >
                        <Pencil className="h-3 w-3" /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          void runDelete(
                            '/api/admin/game-accounts',
                            { id: ga.id },
                            `Deleted ${ga.game_username}.`,
                          )
                        }
                        className="inline-flex items-center gap-1 rounded-lg bg-rose-500/15 px-2 py-1 font-bold text-rose-300 hover:bg-rose-500/25"
                      >
                        <Trash2 className="h-3 w-3" /> Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      </div>
    </section>
  );
}
