'use client';

import React, { useEffect, useState } from 'react';
import { Copy, Check, ShieldCheck, Users, Wallet, Clock, Award, Info, ArrowRight } from 'lucide-react';
import { GlassCard } from '@/components/ui/glass-card';
import { Pill } from '@/components/ui/pill';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/toast';
import { useAuth } from '@/lib/auth-client';
import { useSiteSettings } from '@/lib/use-site-settings';

interface ReferralItem {
  id: string;
  email: string;
  depositMade: boolean;
  qualifyingDepositUsd: number;
  rewardAmount: number;
  status: string;
  createdAt: string;
}

interface ReferralSettings {
  referrerBonus: number;
  referredBonus: number;
  minDeposit: number;
  maxDeposit: number;
  validDays: number;
}

export const ReferralDashboard: React.FC = () => {
  const { user, isLoggedIn, isSupabaseEnabled } = useAuth();
  const siteSettings = useSiteSettings();
  const [referralCode, setReferralCode] = useState<string>('');
  const [referralUrl, setReferralUrl] = useState<string>('');
  const [items, setItems] = useState<ReferralItem[]>([]);
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(5);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [copied, setCopied] = useState<'code' | 'url' | null>(null);
  const [affiliateBalance, setAffiliateBalance] = useState(0);
  const [affiliateWithdrawnTotal, setAffiliateWithdrawnTotal] = useState(0);
  const [totalReceivedBonus, setTotalReceivedBonus] = useState(0);
  const [pendingBonus, setPendingBonus] = useState(0);
  const [apiSettings, setApiSettings] = useState<ReferralSettings | null>(null);
  const settings: ReferralSettings = apiSettings ?? {
    referrerBonus: siteSettings.referrerBonus,
    referredBonus: siteSettings.referredBonus,
    minDeposit: siteSettings.affiliateMinDeposit,
    maxDeposit: siteSettings.affiliateMaxDeposit,
    validDays: siteSettings.affiliateValidDays,
  };
  const [withdrawAmount, setWithdrawAmount] = useState('10');
  const [withdrawing, setWithdrawing] = useState(false);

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
            affiliateBalance?: number;
            affiliateWithdrawnTotal?: number;
            totalReceivedBonus?: number;
            pendingBonus?: number;
            settings?: ReferralSettings;
            items?: ReferralItem[];
            total?: number;
            totalPages?: number;
          } | null,
        ) => {
          if (cancelled || !data) return;
          if (data.referralCode) setReferralCode(data.referralCode);
          if (data.referralUrl) setReferralUrl(data.referralUrl);
          setAffiliateBalance(Number(data.affiliateBalance ?? 0));
          setAffiliateWithdrawnTotal(Number(data.affiliateWithdrawnTotal ?? 0));
          setTotalReceivedBonus(Number(data.totalReceivedBonus ?? 0));
          setPendingBonus(Number(data.pendingBonus ?? 0));
          if (data.settings) setApiSettings(data.settings);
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
      toast.success(kind === 'code' ? 'Referral code copied!' : 'Referral link copied!');
      setTimeout(() => setCopied(null), 2000);
    } catch {
      toast.error('Unable to copy to clipboard.');
    }
  };

  const parsedWithdraw = Number(withdrawAmount);
  const withdrawFieldError =
    withdrawAmount.trim() !== '' && (!Number.isFinite(parsedWithdraw) || parsedWithdraw < 5)
      ? 'Minimum transfer to wallet is 5.00 Credits.'
      : withdrawAmount.trim() !== '' && parsedWithdraw > affiliateBalance
        ? `Insufficient affiliate balance (available: ${affiliateBalance.toFixed(2)} Credits).`
        : null;

  const handleWithdrawToWallet = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!Number.isFinite(parsedWithdraw) || parsedWithdraw < 5) {
      toast.error('Minimum transfer to wallet is 5.00 Credits.');
      return;
    }
    if (parsedWithdraw > affiliateBalance) {
      toast.error('Insufficient affiliate balance.');
      return;
    }
    setWithdrawing(true);
    try {
      const res = await fetch('/api/referrals/withdraw', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: parsedWithdraw }),
      });
      const json = (await res.json()) as {
        error?: string;
        affiliateBalance?: number;
        affiliateWithdrawnTotal?: number;
      };
      if (!res.ok) {
        toast.error(json.error ?? 'Failed to transfer affiliate bonus.');
      } else {
        setAffiliateBalance(Number(json.affiliateBalance ?? 0));
        setAffiliateWithdrawnTotal(Number(json.affiliateWithdrawnTotal ?? 0));
        toast.success(`Transferred ${parsedWithdraw.toFixed(2)} Credits to your wallet!`);
        window.dispatchEvent(new Event('99s_wallet_updated'));
      }
    } catch {
      toast.error('Network error while transferring bonus.');
    } finally {
      setWithdrawing(false);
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
              Friends enter your code on signup. Rewards (${settings.referrerBonus.toFixed(2)} for you &amp; ${settings.referredBonus.toFixed(2)} for your friend) are earned when they make a qualifying deposit within {settings.validDays} days.
            </p>
          </div>
          <div className="flex items-center gap-1.5 rounded-full border border-[var(--success)]/30 bg-[var(--success)]/10 px-3 py-1 text-xs font-bold text-[var(--success)]">
            <ShieldCheck className="h-4 w-4" />
            Anti-Fraud Protected
          </div>
        </div>

        {/* Affiliate Balance & Bonus KPIs */}
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-input)] p-4">
            <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-[var(--text-muted)] uppercase">
              <Award className="h-4 w-4 text-[var(--gold)]" />
              Total Received Bonus
            </div>
            <p className="mt-2 font-['Outfit'] text-2xl font-black text-white">
              {totalReceivedBonus.toFixed(2)}{' '}
              <span className="text-xs font-bold text-[var(--gold)]">Credits</span>
            </p>
            <p className="mt-1 text-[11px] text-[var(--text-muted)]">
              Withdrawn to Wallet: {affiliateWithdrawnTotal.toFixed(2)} Credits
            </p>
          </div>

          <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-input)] p-4">
            <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-[var(--text-muted)] uppercase">
              <Clock className="h-4 w-4 text-[var(--accent)]" />
              Pending Bonus
            </div>
            <p className="mt-2 font-['Outfit'] text-2xl font-black text-white">
              {pendingBonus.toFixed(2)}{' '}
              <span className="text-xs font-bold text-[var(--accent)]">Credits</span>
            </p>
            <p className="mt-1 text-[11px] text-[var(--text-muted)]">
              Awaiting qualifying deposit within {settings.validDays} days
            </p>
          </div>

          <div className="rounded-2xl border border-[var(--success)]/35 bg-[var(--bg-input)] p-4">
            <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-[var(--success)] uppercase">
              <Wallet className="h-4 w-4" />
              Available to Withdraw
            </div>
            <p className="mt-2 font-['Outfit'] text-2xl font-black text-[var(--success)]">
              {affiliateBalance.toFixed(2)}{' '}
              <span className="text-xs font-bold text-white">Credits</span>
            </p>
            <p className="mt-1 text-[11px] text-[var(--text-muted)]">
              Move to your main wallet to play or cash out
            </p>
          </div>
        </div>

        {/* Withdraw Affiliate Bonus to Wallet */}
        <form
          onSubmit={handleWithdrawToWallet}
          className="mt-4 rounded-2xl border border-[var(--border)] bg-[var(--bg-input)] p-4"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex-1">
              <label className="mb-1 block text-xs font-bold tracking-wider text-[var(--text-muted)] uppercase">
                Withdraw Affiliate Bonus to Main Wallet (Min 5.00 Credits)
              </label>
              <input
                type="number"
                min={5}
                step="0.01"
                value={withdrawAmount}
                onChange={(e) => setWithdrawAmount(e.target.value)}
                placeholder="Enter amount (min 5)"
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 font-mono text-sm text-white focus:border-[var(--primary)] focus:outline-none"
              />
              {withdrawFieldError && (
                <p className="mt-1.5 text-xs font-semibold text-red-400">{withdrawFieldError}</p>
              )}
            </div>
            <Button
              type="submit"
              variant="primary-gradient"
              disabled={withdrawing || !!withdrawFieldError || affiliateBalance < 5}
              className="shrink-0"
            >
              {withdrawing ? 'Transferring...' : 'Withdraw to Wallet'}
              <ArrowRight className="ml-1.5 h-4 w-4" />
            </Button>
          </div>
        </form>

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
                        {new Date(row.createdAt).toLocaleString()}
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

        {/* Referral Rules & Instructions */}
        <div className="mt-8 rounded-2xl border border-[var(--primary)]/25 bg-[var(--bg-input)] p-5">
          <h3 className="flex items-center gap-2 font-['Outfit'] text-base font-bold text-white">
            <Info className="h-4 w-4 text-[var(--accent)]" />
            How Referral Bonuses Work
          </h3>
          <ul className="mt-3 space-y-2 text-xs leading-relaxed text-[var(--text-body)] sm:text-sm">
            <li>
              <strong className="text-white">1. Share your code or link:</strong> Your friend must enter your 7-character code (or open your referral link) when creating a new account.
            </li>
            <li>
              <strong className="text-white">2. {settings.validDays}-Day Validity Window:</strong> Both players earn the bonus only if the referred player completes a qualifying deposit within{' '}
              <strong className="text-[var(--gold)]">{settings.validDays} days</strong> of account registration.
            </li>
            <li>
              <strong className="text-white">3. Deposit Limits:</strong> Qualifying deposits must be between{' '}
              <strong className="text-white">${settings.minDeposit.toFixed(2)}</strong> and{' '}
              <strong className="text-white">${settings.maxDeposit.toFixed(2)}</strong>.
            </li>
            <li>
              <strong className="text-white">4. Exact Bonus Payouts:</strong> You receive{' '}
              <strong className="text-[var(--success)]">{settings.referrerBonus.toFixed(2)} Credits</strong> in your Affiliate Balance above, and your referred friend receives{' '}
              <strong className="text-[var(--success)]">{settings.referredBonus.toFixed(2)} Credits</strong> directly in their wallet.
            </li>
            <li>
              <strong className="text-white">5. Withdraw Anytime:</strong> Transfer your earned Affiliate Balance to your main wallet (min 5.00 Credits) to play any game or request a cash redemption.
            </li>
          </ul>
        </div>
      </GlassCard>
    </section>
  );
};
