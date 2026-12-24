'use client';

import React from 'react';
import { X } from 'lucide-react';
import {
  STAFF_PERMISSIONS,
  type EditModalState,
  type RunActionFn,
} from '@/components/admin/admin-types';

export function AdminEditModal({
  editModal,
  setEditModal,
  runAction,
}: {
  editModal: EditModalState;
  setEditModal: React.Dispatch<React.SetStateAction<EditModalState>>;
  runAction: RunActionFn;
}) {
  if (!editModal) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
    >
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-800 bg-[#111827] p-5 shadow-2xl sm:p-6">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h3 className="font-['Outfit'] text-lg font-bold text-white">Edit Record</h3>
          <button
            type="button"
            onClick={() => setEditModal(null)}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (editModal.kind === 'player') {
              await runAction(
                '/api/admin/players',
                { action: 'set_role', userId: editModal.data.id, role: editModal.role },
                `Updated ${editModal.data.full_name}.`,
              );
              const adj = Number(editModal.adjustAmount);
              if (Number.isFinite(adj) && adj !== 0) {
                await runAction(
                  '/api/admin/players',
                  {
                    action: 'adjust_wallet',
                    userId: editModal.data.id,
                    currency: editModal.adjustCurrency,
                    amount: adj,
                    note: 'Admin edit modal',
                  },
                  `Adjusted wallet by ${adj} ${editModal.adjustCurrency}.`,
                );
              }
            } else if (editModal.kind === 'transaction') {
              await runAction(
                '/api/admin/transactions',
                { transactionId: editModal.data.id, status: editModal.status },
                'Transaction updated.',
              );
            } else if (editModal.kind === 'redemption') {
              await runAction(
                '/api/admin/redemptions',
                {
                  redemptionId: editModal.data.id,
                  status: editModal.status,
                  reviewNotes: editModal.reviewNotes || undefined,
                },
                'Redemption updated.',
              );
            } else if (editModal.kind === 'gameAccount') {
              await runAction(
                '/api/admin/game-accounts',
                {
                  accountId: editModal.data.id,
                  status: editModal.status,
                  balanceSnapshot: Number(editModal.balanceSnapshot),
                },
                'Game account updated.',
              );
            } else if (editModal.kind === 'affiliateLead') {
              await runAction(
                '/api/admin/affiliates',
                { kind: 'lead', id: editModal.data.id, status: editModal.status },
                'Affiliate lead updated.',
              );
            } else if (editModal.kind === 'referral') {
              await runAction(
                '/api/admin/affiliates',
                { kind: 'referral', id: editModal.data.id, status: editModal.status },
                'Referral updated.',
              );
            } else if (editModal.kind === 'plan') {
              await runAction(
                '/api/admin/plans',
                {
                  id: editModal.data.id,
                  name: editModal.name,
                  priceUsd: Number(editModal.priceUsd),
                  depositCredits: Number(editModal.depositCredits),
                  bonusCredits: Number(editModal.bonusCredits),
                  badge: editModal.badge || null,
                  isActive: editModal.isActive,
                },
                `Updated plan ${editModal.name}.`,
              );
            } else if (editModal.kind === 'staff') {
              await runAction(
                '/api/admin/staff',
                {
                  userId: editModal.data.id,
                  role: editModal.role,
                  permissions: editModal.permissions,
                },
                `Updated permissions for ${editModal.data.full_name}.`,
              );
            }
            setEditModal(null);
          }}
          className="mt-4 space-y-4 text-xs"
        >
          {editModal.kind === 'player' && (
            <>
              <div>
                <label className="mb-1 block font-semibold text-slate-400 uppercase">Role</label>
                <select
                  value={editModal.role}
                  onChange={(e) => setEditModal({ ...editModal, role: e.target.value })}
                  className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 text-white"
                >
                  <option value="player">Player</option>
                  <option value="staff">Staff</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-semibold text-slate-400 uppercase">
                    Adjust Currency
                  </label>
                  <select
                    value={editModal.adjustCurrency}
                    onChange={(e) =>
                      setEditModal({ ...editModal, adjustCurrency: e.target.value as 'SC' | 'GC' })
                    }
                    className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 text-white"
                  >
                    <option value="SC">Credits (SC)</option>
                    <option value="GC">Play Credits (GC)</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-slate-400 uppercase">
                    Adjust (+/-)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={editModal.adjustAmount}
                    onChange={(e) => setEditModal({ ...editModal, adjustAmount: e.target.value })}
                    className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 font-mono text-white"
                  />
                </div>
              </div>
            </>
          )}

          {(editModal.kind === 'transaction' ||
            editModal.kind === 'redemption' ||
            editModal.kind === 'gameAccount' ||
            editModal.kind === 'affiliateLead' ||
            editModal.kind === 'referral') && (
            <div>
              <label className="mb-1 block font-semibold text-slate-400 uppercase">Status</label>
              <select
                value={editModal.status}
                onChange={(e) => setEditModal({ ...editModal, status: e.target.value })}
                className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 text-white"
              >
                {editModal.kind === 'transaction' && (
                  <>
                    <option value="pending">pending</option>
                    <option value="completed">completed</option>
                    <option value="failed">failed</option>
                    <option value="refunded">refunded</option>
                  </>
                )}
                {editModal.kind === 'redemption' && (
                  <>
                    <option value="pending">pending</option>
                    <option value="approved">approved</option>
                    <option value="completed">completed</option>
                    <option value="rejected">rejected</option>
                  </>
                )}
                {editModal.kind === 'gameAccount' && (
                  <>
                    <option value="active">active</option>
                    <option value="suspended">suspended</option>
                  </>
                )}
                {editModal.kind === 'affiliateLead' && (
                  <>
                    <option value="pending">pending</option>
                    <option value="reviewed">reviewed</option>
                    <option value="contacted">contacted</option>
                    <option value="approved">approved</option>
                    <option value="rejected">rejected</option>
                  </>
                )}
                {editModal.kind === 'referral' && (
                  <>
                    <option value="pending_deposit">pending_deposit</option>
                    <option value="rewarded">rewarded</option>
                    <option value="blocked_fraud">blocked_fraud</option>
                  </>
                )}
              </select>
            </div>
          )}

          {editModal.kind === 'gameAccount' && (
            <div>
              <label className="mb-1 block font-semibold text-slate-400 uppercase">
                Balance Snapshot
              </label>
              <input
                type="number"
                step="0.01"
                value={editModal.balanceSnapshot}
                onChange={(e) => setEditModal({ ...editModal, balanceSnapshot: e.target.value })}
                className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 font-mono text-white"
              />
            </div>
          )}

          {editModal.kind === 'redemption' && (
            <div>
              <label className="mb-1 block font-semibold text-slate-400 uppercase">
                Review Notes
              </label>
              <input
                type="text"
                value={editModal.reviewNotes}
                onChange={(e) => setEditModal({ ...editModal, reviewNotes: e.target.value })}
                placeholder="Optional payout / review note"
                className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 text-white"
              />
            </div>
          )}

          {editModal.kind === 'plan' && (
            <div className="space-y-3">
              <div>
                <label className="mb-1 block font-semibold text-slate-400 uppercase">
                  Plan Name
                </label>
                <input
                  type="text"
                  value={editModal.name}
                  onChange={(e) => setEditModal({ ...editModal, name: e.target.value })}
                  className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 text-white"
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="mb-1 block font-semibold text-slate-400 uppercase">
                    Price ($)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={editModal.priceUsd}
                    onChange={(e) => setEditModal({ ...editModal, priceUsd: e.target.value })}
                    className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 font-mono text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-slate-400 uppercase">
                    Credits
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={editModal.depositCredits}
                    onChange={(e) =>
                      setEditModal({ ...editModal, depositCredits: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 font-mono text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-slate-400 uppercase">
                    Bonus
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={editModal.bonusCredits}
                    onChange={(e) => setEditModal({ ...editModal, bonusCredits: e.target.value })}
                    className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 font-mono text-white"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block font-semibold text-slate-400 uppercase">Badge</label>
                <input
                  type="text"
                  value={editModal.badge}
                  onChange={(e) => setEditModal({ ...editModal, badge: e.target.value })}
                  className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 text-white"
                />
              </div>
            </div>
          )}

          {editModal.kind === 'staff' && (
            <div className="space-y-3">
              <div>
                <label className="mb-1 block font-semibold text-slate-400 uppercase">Role</label>
                <select
                  value={editModal.role}
                  onChange={(e) =>
                    setEditModal({
                      ...editModal,
                      role: e.target.value as 'player' | 'staff' | 'admin',
                    })
                  }
                  className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 text-white"
                >
                  <option value="staff">Staff</option>
                  <option value="admin">Admin</option>
                  <option value="player">Player (Revoke)</option>
                </select>
              </div>
              <div>
                <label className="mb-2 block font-semibold text-slate-400 uppercase">
                  Permissions
                </label>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {STAFF_PERMISSIONS.map((perm) => {
                    const checked = editModal.permissions.includes(perm.key);
                    return (
                      <label
                        key={perm.key}
                        className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 text-slate-200"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) => {
                            const next = e.target.checked
                              ? [...editModal.permissions, perm.key]
                              : editModal.permissions.filter((p) => p !== perm.key);
                            setEditModal({ ...editModal, permissions: next });
                          }}
                          className="h-3.5 w-3.5 accent-indigo-500"
                        />
                        <span>{perm.label}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          <div className="flex justify-end gap-2 border-t border-slate-800 pt-3">
            <button
              type="button"
              onClick={() => setEditModal(null)}
              className="rounded-lg border border-slate-700 px-4 py-2 font-semibold text-slate-300 hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-indigo-600 px-4 py-2 font-bold text-white hover:bg-indigo-500"
            >
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
