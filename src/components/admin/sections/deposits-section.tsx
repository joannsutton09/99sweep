'use client';

import React from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import { TableControls } from '@/components/admin/admin-table-controls';
import type {
  EditModalState,
  LedgerRow,
  PaginateResult,
  RunActionFn,
  TxRow,
} from '@/components/admin/admin-types';

export function DepositsSection({
  transactions,
  ledger,
  tableFilter,
  setTableFilter,
  perPage,
  setPerPage,
  setPage,
  paginate,
  matches,
  runAction,
  runDelete,
  setEditModal,
}: {
  transactions: TxRow[];
  ledger: LedgerRow[];
  tableFilter: string;
  setTableFilter: (v: string) => void;
  perPage: number;
  setPerPage: (n: number) => void;
  setPage: (p: number) => void;
  paginate: <T>(arr: T[], filterFn?: (item: T) => boolean) => PaginateResult<T>;
  matches: (val: unknown) => boolean;
  runAction: RunActionFn;
  runDelete: RunActionFn;
  setEditModal: React.Dispatch<React.SetStateAction<EditModalState>>;
}) {
  const pagedTx = paginate(
    transactions,
    (t) => tableFilter === 'all' || t.status === tableFilter,
  );

  return (
    <section className="mt-2 space-y-6">
      <div>
        <h2 className="mb-3 font-['Outfit'] text-xl font-black text-white">
          Payment Transactions ({pagedTx.filtered.length})
        </h2>
        <TableControls
          filterValue={tableFilter}
          onFilterChange={setTableFilter}
          filterOptions={[
            { value: 'all', label: 'All Statuses' },
            { value: 'pending', label: 'Pending' },
            { value: 'completed', label: 'Completed' },
            { value: 'failed', label: 'Failed' },
            { value: 'refunded', label: 'Refunded' },
          ]}
          perPage={perPage}
          onPerPageChange={setPerPage}
          page={pagedTx.safePage}
          totalPages={pagedTx.totalPages}
          totalItems={pagedTx.filtered.length}
          onPageChange={setPage}
        />
        <div className="overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--bg-input)]">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[var(--border)] text-[var(--text-muted)]">
              <tr>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">User ID</th>
                <th className="px-4 py-3">Package</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {pagedTx.slice.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-6 text-center text-[var(--text-muted)]">
                    No payment transactions found.
                  </td>
                </tr>
              ) : (
                pagedTx.slice.map((tx) => (
                  <tr key={tx.id}>
                    <td className="px-4 py-3 text-[var(--text-muted)]">
                      {new Date(tx.created_at).toLocaleString()}
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px] text-white">
                      {tx.user_id.slice(0, 8)}…
                    </td>
                    <td className="px-4 py-3 text-white">{tx.package_id || 'Custom'}</td>
                    <td className="px-4 py-3 font-bold text-[var(--accent)]">
                      ${Number(tx.amount_usd).toFixed(2)}
                    </td>
                    <td className="px-4 py-3 font-bold text-white">{tx.status}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1.5">
                        {tx.status !== 'completed' && (
                          <button
                            type="button"
                            onClick={() =>
                              void runAction(
                                '/api/admin/transactions',
                                { transactionId: tx.id, status: 'completed' },
                                'Deposit approved & wallet credited.',
                              )
                            }
                            className="rounded-lg bg-[var(--success)]/15 px-2.5 py-1 font-bold text-[var(--success)]"
                          >
                            Approve &amp; Credit
                          </button>
                        )}
                        {tx.status === 'pending' && (
                          <button
                            type="button"
                            onClick={() =>
                              void runAction(
                                '/api/admin/transactions',
                                { transactionId: tx.id, status: 'failed' },
                                'Transaction marked failed.',
                              )
                            }
                            className="rounded-lg bg-red-500/15 px-2.5 py-1 font-bold text-red-400"
                          >
                            Mark Failed
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            setEditModal({ kind: 'transaction', data: tx, status: tx.status })
                          }
                          className="inline-flex items-center gap-1 rounded-lg bg-indigo-500/15 px-2 py-1 font-bold text-indigo-300 hover:bg-indigo-500/25"
                        >
                          <Pencil className="h-3 w-3" /> Edit
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            void runDelete(
                              '/api/admin/transactions',
                              { id: tx.id },
                              'Deleted transaction.',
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

      <div>
        <h3 className="mb-3 font-['Outfit'] text-lg font-bold text-white">
          Full Ledger Audit ({ledger.length})
        </h3>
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
              {ledger.filter(matches).map((l) => (
                <tr key={l.id}>
                  <td className="px-4 py-2.5 text-[var(--text-muted)]">
                    {new Date(l.created_at).toLocaleString()}
                  </td>
                  <td className="px-4 py-2.5 text-white">{l.reason}</td>
                  <td className="px-4 py-2.5">{l.currency}</td>
                  <td className="px-4 py-2.5 font-bold text-[var(--accent)]">{l.amount}</td>
                  <td className="px-4 py-2.5 text-white">{l.balance_after}</td>
                  <td className="px-4 py-2.5 text-[var(--text-muted)]">
                    {l.reference_id || '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
