'use client';

import React from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import { TableControls } from '@/components/admin/admin-table-controls';
import type {
  EditModalState,
  PaginateResult,
  RedemptionRow,
  RunActionFn,
} from '@/components/admin/admin-types';

export function RedemptionsSection({
  redemptions,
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
  redemptions: RedemptionRow[];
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
    redemptions,
    (r) => tableFilter === 'all' || r.status === tableFilter,
  );

  return (
    <section className="mt-2">
      <h2 className="mb-3 font-['Outfit'] text-xl font-black text-white">Prize Redemptions</h2>
      <TableControls
        filterValue={tableFilter}
        onFilterChange={setTableFilter}
        filterOptions={[
          { value: 'all', label: 'All Statuses' },
          { value: 'pending', label: 'Pending' },
          { value: 'approved', label: 'Approved' },
          { value: 'completed', label: 'Completed' },
          { value: 'rejected', label: 'Rejected' },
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
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Method / Dest</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {paged.slice.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-[var(--text-muted)]">
                  No redemption requests found.
                </td>
              </tr>
            ) : (
              paged.slice.map((r) => (
                <tr key={r.id}>
                  <td className="px-4 py-3 text-[var(--text-muted)]">
                    {new Date(r.created_at).toLocaleString()}
                  </td>
                  <td className="px-4 py-3 font-bold text-[var(--accent)]">
                    {Number(r.amount_sc).toFixed(2)} Credits
                  </td>
                  <td className="px-4 py-3 text-white">
                    {r.method} — {r.destination_account}
                  </td>
                  <td className="px-4 py-3 font-bold text-white">{r.status}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          void runAction(
                            '/api/admin/redemptions',
                            { redemptionId: r.id, status: 'approved' },
                            'Redemption approved.',
                          )
                        }
                        className="rounded-lg bg-[var(--primary)]/20 px-2.5 py-1 font-bold text-white"
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          void runAction(
                            '/api/admin/redemptions',
                            { redemptionId: r.id, status: 'completed' },
                            'Redemption marked completed.',
                          )
                        }
                        className="rounded-lg bg-[var(--success)]/15 px-2.5 py-1 font-bold text-[var(--success)]"
                      >
                        Complete
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          void runAction(
                            '/api/admin/redemptions',
                            {
                              redemptionId: r.id,
                              status: 'rejected',
                              reviewNotes: 'Rejected by staff',
                            },
                            'Redemption rejected and SC refunded.',
                          )
                        }
                        className="rounded-lg bg-red-500/15 px-2.5 py-1 font-bold text-red-400"
                      >
                        Reject &amp; Refund
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setEditModal({
                            kind: 'redemption',
                            data: r,
                            status: r.status,
                            reviewNotes: '',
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
                            '/api/admin/redemptions',
                            { id: r.id },
                            'Deleted redemption record.',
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
