'use client';

import React, { useEffect, useState } from 'react';
import { Copy, Check, ShieldCheck, Users } from 'lucide-react';
import { GlassCard } from '@/components/ui/glass-card';
import { Pill } from '@/components/ui/pill';
import { useAuth } from '@/lib/auth-client';

interface ReferralItem {
  id: string;
  email: string;
  depositMade: boolean;
  qualifyingDepositUsd: number;
  rewardAmount: number;
  status: string;
  createdAt: string;
}

export const ReferralDashboard: React.FC = () => {
  const { user, isLoggedIn, isSupabaseEnabled } = useAuth();
  const [referralCode, setReferralCode] = useState<string>('');
  const [referralUrl, setReferralUrl] = useState<string>('');
  const [items, setItems] = useState<ReferralItem[]>([]);
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(5);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [copied, setCopied] = useState<'code' | 'url' | null>(null);

  const fallbackCode = user
    ? user.id.replace(/[^A-Za-z0-9]/g, '').slice(0, 7).toUpperCase().padEnd(7, '9')
    : '';
  const origin =
    typeof window !== 'undefined' ? window.location.origin : 'https://99sweepstakes.com';
  const fallbackUrl = fallbackCode ? `${origin}/signup?ref=${fallbackCode}` : '';

  useEffect(() => {
    if (!isLoggedIn || !user || !isSupabaseEnabled) return;

    let cancelled = false;
    fetch(`/api/referrals?page=${page}&perPage=${perPage}`)
      .then((r) => (r.ok ? r.json() : null))
      .then(
        (
          data: {
            configured?: boolean;
            referralCode?: string;
            referralUrl?: string;
            items?: ReferralItem[];
            total?: number;
            totalPages?: number;
          } | null,
        ) => {
          if (cancelled || !data) return;
          if (data.referralCode) setReferralCode(data.referralCode);
          if (data.referralUrl) setReferralUrl(data.referralUrl);
          setItems(data.items ?? []);
          setTotal(data.total ?? 0);
          setTotalPages(data.totalPages ?? 1);
        },
      )
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [isLoggedIn, isSupabaseEnabled, user, page, perPage]);

  if (!isLoggedIn) return null;

  const activeCode = referralCode || fallbackCode;
  const activeUrl = referralUrl || fallbackUrl;

  const copyValue = async (val: string, kind: 'code' | 'url') => {
    try {
      await navigator.clipboard.writeText(val);
      setCopied(kind);
      setTimeout(() => setCopied(null), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <section className="mx-auto max-w-[1140px] px-6 py-8">
      <GlassCard className="border-[var(--primary)]/35 p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <Pill tint="green">YOUR REFERRAL ACCOUNT</Pill>
            <h2 className="mt-2 font-['Outfit'] text-2xl font-black text-white">
              Share Your 7-Character Referral Code
            </h2>
            <p className="mt-1 font-['Inter'] text-sm text-[var(--text-body)]">
              Friends enter your code on signup. Rewards ($10 bonus, playable &amp; 10% redeemable)
              are credited only after their qualifying $10+ deposit. Duplicate/self-referrals are
              blocked automatically.
            </p>
          </div>
          <div className="flex items-center gap-1.5 rounded-full border border-[var(--success)]/30 bg-[var(--success)]/10 px-3 py-1 text-xs font-bold text-[var(--success)]">
            <ShieldCheck className="h-4 w-4" />
            Anti-Fraud Protected
          </div>
        </div>

        {/* Code + URL Row */}
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-input)] p-4">
            <span className="text-xs font-bold tracking-wider text-[var(--text-muted)] uppercase">
              7-Character Referral Code
            </span>
            <div className="mt-2 flex items-center justify-between gap-3">
              <code className="font-mono text-2xl font-black tracking-widest text-[var(--accent)]">
                {activeCode}
              </code>
              <button
                type="button"
                onClick={() => void copyValue(activeCode, 'code')}
                className="flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs font-bold text-white hover:border-[var(--primary)]"
              >
                {copied === 'code' ? <Check className="h-4 w-4 text-[var(--success)]" /> : <Copy className="h-4 w-4" />}
                {copied === 'code' ? 'Copied' : 'Copy Code'}
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-input)] p-4">
            <span className="text-xs font-bold tracking-wider text-[var(--text-muted)] uppercase">
              Your Referral Link
            </span>
            <div className="mt-2 flex items-center justify-between gap-3">
              <span className="truncate font-mono text-xs text-white sm:text-sm">{activeUrl}</span>
              <button
                type="button"
                onClick={() => void copyValue(activeUrl, 'url')}
                className="flex shrink-0 items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs font-bold text-white hover:border-[var(--primary)]"
              >
                {copied === 'url' ? <Check className="h-4 w-4 text-[var(--success)]" /> : <Copy className="h-4 w-4" />}
                {copied === 'url' ? 'Copied' : 'Copy URL'}
              </button>
            </div>
          </div>
        </div>

        {/* Referral History Table with Pagination & Per-Page */}
        <div className="mt-8">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <h3 className="flex items-center gap-2 font-['Outfit'] text-lg font-bold text-white">
              <Users className="h-5 w-5 text-[var(--primary-text)]" />
              Referral History ({total})
            </h3>
            <label className="flex items-center gap-2 text-xs font-semibold text-[var(--text-body)]">
              Per page:
              <select
                value={perPage}
                onChange={(e) => {
                  setPerPage(Number(e.target.value));
                  setPage(1);
                }}
                className="rounded-lg border border-[var(--border)] bg-[var(--bg-input)] px-2 py-1 text-white"
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={20}>20</option>
              </select>
            </label>
          </div>

          {items.length === 0 ? (
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-input)] p-6 text-center text-sm text-[var(--text-body)]">
              No referrals yet. Share your code or link above — rewards appear once a referred player makes a qualifying deposit.
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--bg-input)]">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[var(--border)] text-xs uppercase text-[var(--text-muted)]">
                  <tr>
                    <th className="px-4 py-3">Referred Email</th>
                    <th className="px-4 py-3">Deposit Status</th>
                    <th className="px-4 py-3">Reward (Deposit Only)</th>
                    <th className="px-4 py-3">Joined</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)]">
                  {items.map((row) => (
                    <tr key={row.id}>
                      <td className="px-4 py-3 font-medium text-white">{row.email}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                            row.depositMade
                              ? 'bg-[var(--success)]/15 text-[var(--success)]'
                              : 'bg-white/10 text-[var(--text-muted)]'
                          }`}
                        >
                          {row.depositMade ? `Deposited ($${row.qualifyingDepositUsd.toFixed(2)})` : 'Pending Deposit'}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-bold text-[var(--accent)]">
                        {row.depositMade ? `+$${row.rewardAmount.toFixed(2)}` : '$0.00'}
                      </td>
                      <td className="px-4 py-3 text-xs text-[var(--text-muted)]">
                        {new Date(row.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {totalPages > 1 && (
            <div className="mt-4 flex items-center justify-between text-xs text-[var(--text-body)]">
              <span>
                Page {page} of {totalPages}
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="rounded-lg border border-[var(--border)] px-3 py-1.5 font-semibold text-white disabled:opacity-40"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="rounded-lg border border-[var(--border)] px-3 py-1.5 font-semibold text-white disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      </GlassCard>
    </section>
  );
};
