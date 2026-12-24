'use client';

import React, { useState } from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import { toast } from '@/components/ui/toast';
import type { EditModalState, PlanRow, RunActionFn } from '@/components/admin/admin-types';

export function PlansSection({
  plans,
  loadAll,
  runAction,
  runDelete,
  setEditModal,
}: {
  plans: PlanRow[];
  loadAll: () => Promise<void>;
  runAction: RunActionFn;
  runDelete: RunActionFn;
  setEditModal: React.Dispatch<React.SetStateAction<EditModalState>>;
}) {
  const [planName, setPlanName] = useState('');
  const [planPrice, setPlanPrice] = useState('');
  const [planDeposit, setPlanDeposit] = useState('');
  const [planBonus, setPlanBonus] = useState('');
  const [planBadge, setPlanBadge] = useState('');

  return (
    <section className="mt-2 grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="rounded-xl border border-slate-800 bg-[#111827] p-6 lg:col-span-5">
        <h2 className="font-['Outfit'] text-xl font-black text-white">
          Add / Update Deposit Plan
        </h2>
        <form
          noValidate
          onSubmit={async (e) => {
            e.preventDefault();
            const res = await fetch('/api/admin/plans', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                name: planName,
                priceUsd: Number(planPrice),
                depositCredits: Number(planDeposit),
                bonusCredits: Number(planBonus || '0'),
                badge: planBadge || null,
                isActive: true,
              }),
            }).then((r) => r.json().catch(() => null));
            if (!res?.ok) {
              toast.error(res?.error || 'Could not save plan.');
              return;
            }
            toast.success(`Saved plan "${planName}".`);
            setPlanName('');
            setPlanPrice('');
            setPlanDeposit('');
            setPlanBonus('');
            setPlanBadge('');
            await loadAll();
          }}
          className="mt-4 space-y-3"
        >
          <input
            type="text"
            placeholder="Plan Name (e.g. Starter Bundle)"
            value={planName}
            onChange={(e) => setPlanName(e.target.value)}
            required
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-input)] px-3.5 py-2.5 text-xs text-white"
          />
          <div className="grid grid-cols-3 gap-2">
            <input
              type="number"
              step="0.01"
              placeholder="Price ($)"
              value={planPrice}
              onChange={(e) => setPlanPrice(e.target.value)}
              required
              className="rounded-xl border border-[var(--border)] bg-[var(--bg-input)] px-3 py-2.5 text-xs text-white"
            />
            <input
              type="number"
              step="0.01"
              placeholder="Credits"
              value={planDeposit}
              onChange={(e) => setPlanDeposit(e.target.value)}
              required
              className="rounded-xl border border-[var(--border)] bg-[var(--bg-input)] px-3 py-2.5 text-xs text-white"
            />
            <input
              type="number"
              step="0.01"
              placeholder="Bonus"
              value={planBonus}
              onChange={(e) => setPlanBonus(e.target.value)}
              className="rounded-xl border border-[var(--border)] bg-[var(--bg-input)] px-3 py-2.5 text-xs text-white"
            />
          </div>
          <input
            type="text"
            placeholder="Optional Badge (e.g. POPULAR, HOT)"
            value={planBadge}
            onChange={(e) => setPlanBadge(e.target.value)}
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-input)] px-3.5 py-2.5 text-xs text-white"
          />
          <button
            type="submit"
            className="w-full rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-indigo-500"
          >
            Save Deposit Plan
          </button>
        </form>
      </div>

      <div className="lg:col-span-7">
        <h2 className="mb-3 font-['Outfit'] text-xl font-black text-white">
          Active &amp; Archived Plans ({plans.length})
        </h2>
        <div className="overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--bg-input)]">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[var(--border)] text-[var(--text-muted)]">
              <tr>
                <th className="px-4 py-3">Plan</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Credits</th>
                <th className="px-4 py-3">Bonus</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {plans.map((pl) => (
                <tr key={pl.id}>
                  <td className="px-4 py-3 font-bold text-white">{pl.name}</td>
                  <td className="px-4 py-3 font-mono text-[var(--accent)]">
                    ${Number(pl.priceUsd).toFixed(2)}
                  </td>
                  <td className="px-4 py-3 font-mono text-white">{pl.depositCredits}</td>
                  <td className="px-4 py-3 font-mono text-[var(--success)]">+{pl.bonusCredits}</td>
                  <td className="px-4 py-3 font-bold">
                    {pl.isActive !== false ? 'Active' : 'Disabled'}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          setEditModal({
                            kind: 'plan',
                            data: pl,
                            name: pl.name,
                            priceUsd: String(pl.priceUsd),
                            depositCredits: String(pl.depositCredits),
                            bonusCredits: String(pl.bonusCredits),
                            badge: pl.badge ?? '',
                            isActive: pl.isActive !== false,
                          })
                        }
                        className="inline-flex items-center gap-1 rounded-lg bg-indigo-500/15 px-2.5 py-1 font-bold text-indigo-300 hover:bg-indigo-500/25"
                      >
                        <Pencil className="h-3 w-3" /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          void runAction(
                            '/api/admin/plans',
                            { id: pl.id, isActive: pl.isActive === false },
                            `Updated ${pl.name}.`,
                          )
                        }
                        className="rounded-lg bg-slate-700/60 px-2.5 py-1 font-bold text-white"
                      >
                        {pl.isActive !== false ? 'Disable' : 'Enable'}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          void runDelete('/api/admin/plans', { id: pl.id }, `Deleted plan ${pl.name}.`)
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
