'use client';

import React, { useState } from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import { toast } from '@/components/ui/toast';
import { TableControls } from '@/components/admin/admin-table-controls';
import type {
  AffiliateLeadRow,
  EditModalState,
  PaginateResult,
  ReferralRow,
  RunActionFn,
} from '@/components/admin/admin-types';

export function AffiliatesSection({
  affiliateLeads,
  referrals,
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
  initialSettings,
}: {
  affiliateLeads: AffiliateLeadRow[];
  referrals: ReferralRow[];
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
  initialSettings: {
    referrerBonus: string;
    referredBonus: string;
    minDeposit: string;
    maxDeposit: string;
    validDays: string;
  };
}) {
  const [refReferrerBonus, setRefReferrerBonus] = useState(initialSettings.referrerBonus);
  const [refReferredBonus, setRefReferredBonus] = useState(initialSettings.referredBonus);
  const [refMinDeposit, setRefMinDeposit] = useState(initialSettings.minDeposit);
  const [refMaxDeposit, setRefMaxDeposit] = useState(initialSettings.maxDeposit);
  const [refValidDays, setRefValidDays] = useState(initialSettings.validDays);
  const [savingRefSettings, setSavingRefSettings] = useState(false);

  const pagedLeads = paginate(
    affiliateLeads,
    (l) => tableFilter === 'all' || l.status === tableFilter,
  );

  return (
    <section className="mt-2 space-y-6">
      <div className="rounded-2xl border border-[var(--primary)]/30 bg-[var(--bg-input)] p-5">
        <h2 className="font-['Outfit'] text-lg font-black text-white">
          Referral &amp; Affiliate Bonus Rules
        </h2>
        <p className="mt-1 text-xs text-[var(--text-body)]">
          Control the referrer bonus, referred friend bonus, deposit limits, and validity window
          (days).
        </p>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setSavingRefSettings(true);
            const res = await fetch('/api/admin/affiliate-settings', {
              method: 'PATCH',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                referrerBonus: Number(refReferrerBonus),
                referredBonus: Number(refReferredBonus),
                minDeposit: Number(refMinDeposit),
                maxDeposit: Number(refMaxDeposit),
                validDays: Number(refValidDays),
              }),
            });
            const json = (await res.json().catch(() => null)) as {
              ok?: boolean;
              error?: string;
            } | null;
            setSavingRefSettings(false);
            if (!res.ok || !json?.ok) {
              toast.error(json?.error || 'Failed to save affiliate settings.');
            } else {
              toast.success('Affiliate referral settings updated!');
            }
          }}
          className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-5"
        >
          <div>
            <label className="mb-1 block text-[11px] font-bold text-[var(--text-muted)] uppercase">
              Referrer Bonus
            </label>
            <input
              type="number"
              min={0}
              step="0.01"
              value={refReferrerBonus}
              onChange={(e) => setRefReferrerBonus(e.target.value)}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 font-mono text-xs text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-bold text-[var(--text-muted)] uppercase">
              Friend Bonus
            </label>
            <input
              type="number"
              min={0}
              step="0.01"
              value={refReferredBonus}
              onChange={(e) => setRefReferredBonus(e.target.value)}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 font-mono text-xs text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-bold text-[var(--text-muted)] uppercase">
              Min Deposit ($)
            </label>
            <input
              type="number"
              min={1}
              step="0.01"
              value={refMinDeposit}
              onChange={(e) => setRefMinDeposit(e.target.value)}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 font-mono text-xs text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-bold text-[var(--text-muted)] uppercase">
              Max Deposit ($)
            </label>
            <input
              type="number"
              min={1}
              step="0.01"
              value={refMaxDeposit}
              onChange={(e) => setRefMaxDeposit(e.target.value)}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 font-mono text-xs text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-bold text-[var(--text-muted)] uppercase">
              Valid Days
            </label>
            <div className="flex gap-2">
              <input
                type="number"
                min={1}
                max={365}
                step="1"
                value={refValidDays}
                onChange={(e) => setRefValidDays(e.target.value)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 font-mono text-xs text-white"
              />
              <button
                type="submit"
                disabled={savingRefSettings}
                className="shrink-0 rounded-xl bg-[var(--primary)] px-4 py-2 text-xs font-bold text-white hover:opacity-90 disabled:opacity-50"
              >
                {savingRefSettings ? 'Saving...' : 'Save'}
              </button>
            </div>
          </div>
        </form>
      </div>

      <div>
        <h2 className="mb-3 font-['Outfit'] text-xl font-black text-white">
          Affiliate Applications ({pagedLeads.filtered.length})
        </h2>
        <TableControls
          filterValue={tableFilter}
          onFilterChange={setTableFilter}
          filterOptions={[
            { value: 'all', label: 'All Statuses' },
            { value: 'pending', label: 'Pending' },
            { value: 'reviewed', label: 'Reviewed' },
            { value: 'contacted', label: 'Contacted' },
            { value: 'approved', label: 'Approved' },
            { value: 'rejected', label: 'Rejected' },
          ]}
          perPage={perPage}
          onPerPageChange={setPerPage}
          page={pagedLeads.safePage}
          totalPages={pagedLeads.totalPages}
          totalItems={pagedLeads.filtered.length}
          onPageChange={setPage}
        />
        <div className="overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--bg-input)]">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[var(--border)] text-[var(--text-muted)]">
              <tr>
                <th className="px-4 py-3">Applicant</th>
                <th className="px-4 py-3">Channel / URL</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {pagedLeads.slice.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-6 text-center text-[var(--text-muted)]">
                    No affiliate applications found.
                  </td>
                </tr>
              ) : (
                pagedLeads.slice.map((l) => (
                  <tr key={l.id}>
                    <td className="px-4 py-3">
                      <div className="font-bold text-white">{l.name}</div>
                      <div className="text-[var(--text-muted)]">{l.email}</div>
                    </td>
                    <td className="px-4 py-3 text-[var(--text-body)]">
                      <div>{l.audience_channel || '—'}</div>
                      <div className="text-[11px] text-[var(--accent)]">{l.website_url}</div>
                    </td>
                    <td className="px-4 py-3 font-bold text-white">{l.status}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <select
                          value={l.status}
                          onChange={(e) =>
                            void runAction(
                              '/api/admin/affiliates',
                              { kind: 'lead', id: l.id, status: e.target.value },
                              `Updated ${l.name} to ${e.target.value}.`,
                            )
                          }
                          className="rounded-lg border border-slate-700 bg-[#0B0F17] px-2 py-1 text-xs text-white"
                        >
                          <option value="pending">pending</option>
                          <option value="reviewed">reviewed</option>
                          <option value="contacted">contacted</option>
                          <option value="approved">approved</option>
                          <option value="rejected">rejected</option>
                        </select>
                        <button
                          type="button"
                          onClick={() =>
                            setEditModal({ kind: 'affiliateLead', data: l, status: l.status })
                          }
                          className="inline-flex items-center gap-1 rounded-lg bg-indigo-500/15 px-2 py-1 font-bold text-indigo-300 hover:bg-indigo-500/25"
                        >
                          <Pencil className="h-3 w-3" /> Edit
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            void runDelete(
                              '/api/admin/affiliates',
                              { kind: 'lead', id: l.id },
                              `Deleted lead ${l.name}.`,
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
          Player Referrals ({referrals.length})
        </h3>
        <div className="overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--bg-input)]">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[var(--border)] text-[var(--text-muted)]">
              <tr>
                <th className="px-4 py-3">Referred Email</th>
                <th className="px-4 py-3">Code</th>
                <th className="px-4 py-3">Deposited</th>
                <th className="px-4 py-3">Reward</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {referrals.filter(matches).map((ref) => (
                <tr key={ref.id}>
                  <td className="px-4 py-3 text-white">{ref.referred_email}</td>
                  <td className="px-4 py-3 font-mono text-[var(--accent)]">{ref.referral_code}</td>
                  <td className="px-4 py-3">{ref.deposit_made ? 'Yes' : 'No'}</td>
                  <td className="px-4 py-3 font-bold text-[var(--success)]">
                    ${Number(ref.reward_amount).toFixed(2)}
                  </td>
                  <td className="px-4 py-3 font-bold text-white">{ref.status}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          void runAction(
                            '/api/admin/affiliates',
                            { kind: 'referral', id: ref.id, status: 'blocked_fraud' },
                            'Referral marked blocked_fraud.',
                          )
                        }
                        className="rounded-lg bg-red-500/15 px-2.5 py-1 font-bold text-red-400"
                      >
                        Block Fraud
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setEditModal({ kind: 'referral', data: ref, status: ref.status })
                        }
                        className="inline-flex items-center gap-1 rounded-lg bg-indigo-500/15 px-2 py-1 font-bold text-indigo-300 hover:bg-indigo-500/25"
                      >
                        <Pencil className="h-3 w-3" /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          void runDelete(
                            '/api/admin/affiliates',
                            { kind: 'referral', id: ref.id },
                            'Deleted referral record.',
                          )
                        }
                        className="inline-flex items-center gap-1 rounded-lg bg-rose-500/15 px-2 py-1 font-bold text-rose-300 hover:bg-rose-500/25"
                      >
                        <Trash2 className="h-3 w-3" /> Delete
                      </button>
                    </div>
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
