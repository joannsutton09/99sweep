'use client';

import React from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import { TableControls } from '@/components/admin/admin-table-controls';
import type {
  EditModalState,
  PaginateResult,
  PlayerRow,
  RunActionFn,
} from '@/components/admin/admin-types';

export function PlayersSection({
  players,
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
  players: PlayerRow[];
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
  const paged = paginate(players, (p) => tableFilter === 'all' || p.role === tableFilter);

  return (
    <section className="mt-2">
      <h2 className="mb-3 font-['Outfit'] text-xl font-black text-white">
        All Players &amp; Wallets
      </h2>
      <TableControls
        filterValue={tableFilter}
        onFilterChange={setTableFilter}
        filterOptions={[
          { value: 'all', label: 'All Roles' },
          { value: 'player', label: 'Players' },
          { value: 'staff', label: 'Staff' },
          { value: 'admin', label: 'Admins' },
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
              <th className="px-4 py-3">Player</th>
              <th className="px-4 py-3">Ref Code</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">GC Balance</th>
              <th className="px-4 py-3">SC Balance</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {paged.slice.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-[var(--text-muted)]">
                  No player records found.
                </td>
              </tr>
            ) : (
              paged.slice.map((p) => (
                <tr key={p.id}>
                  <td className="px-4 py-3">
                    <div className="font-bold text-white">{p.full_name}</div>
                    <div className="font-mono text-[11px] text-[var(--text-muted)]">{p.id}</div>
                  </td>
                  <td className="px-4 py-3 font-mono text-[var(--accent)]">
                    {p.referral_code || '—'}
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={p.role}
                      onChange={(e) =>
                        void runAction(
                          '/api/admin/players',
                          { action: 'set_role', userId: p.id, role: e.target.value },
                          `Updated ${p.full_name} role to ${e.target.value}.`,
                        )
                      }
                      className="rounded-lg border border-[var(--border)] bg-[var(--bg-base)] px-2 py-1 text-xs text-white"
                    >
                      <option value="player">player</option>
                      <option value="staff">staff</option>
                      <option value="admin">admin</option>
                    </select>
                  </td>
                  <td className="px-4 py-3 font-mono text-[var(--accent)]">
                    {p.wallet ? p.wallet.gold_coins.toLocaleString() : '0'}
                  </td>
                  <td className="px-4 py-3 font-mono text-[var(--success)]">
                    {p.wallet ? p.wallet.sweeps_coins.toFixed(2) : '0.00'}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          void runAction(
                            '/api/admin/players',
                            {
                              action: 'adjust_wallet',
                              userId: p.id,
                              currency: 'SC',
                              amount: 10,
                              note: 'Staff bonus',
                            },
                            `Credited +10 SC to ${p.full_name}.`,
                          )
                        }
                        className="rounded-lg bg-[var(--success)]/15 px-2 py-1 font-bold text-[var(--success)]"
                      >
                        +10 SC
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          void runAction(
                            '/api/admin/players',
                            {
                              action: 'adjust_wallet',
                              userId: p.id,
                              currency: 'SC',
                              amount: -10,
                              note: 'Staff debit',
                            },
                            `Debited -10 SC from ${p.full_name}.`,
                          )
                        }
                        className="rounded-lg bg-red-500/15 px-2 py-1 font-bold text-red-400"
                      >
                        -10 SC
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          void runAction(
                            '/api/admin/players',
                            {
                              action: 'adjust_wallet',
                              userId: p.id,
                              currency: 'GC',
                              amount: 500,
                              note: 'Staff GC',
                            },
                            `Credited +500 GC to ${p.full_name}.`,
                          )
                        }
                        className="rounded-lg bg-[var(--accent)]/15 px-2 py-1 font-bold text-[var(--accent)]"
                      >
                        +500 GC
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setEditModal({
                            kind: 'player',
                            data: p,
                            role: p.role,
                            adjustAmount: '0',
                            adjustCurrency: 'SC',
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
                            '/api/admin/players',
                            { id: p.id },
                            `Deleted player ${p.full_name}.`,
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
    </section>
  );
}
