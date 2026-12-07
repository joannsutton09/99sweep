'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Copy, Check, Users, Gift, Trophy, Wallet } from 'lucide-react';
import { GlassCard } from '@/components/ui/glass-card';
import { useAuth } from '@/lib/auth-client';
import { toast } from '@/components/ui/toast-provider';

interface ReferralRow {
  id: string;
  referred_name: string | null;
  reward_sc: number;
  total_win_sc: number;
  status: 'pending' | 'claimed' | 'hold';
  created_at: string;
}

interface AffiliateStatsResponse {
  referralCode: string | null;
  totalRegistered: number;
  totalRewardSc: number;
  totalWinSc: number;
  claimedSc: number;
  pendingSc: number;
  heldSc?: number;
  remainingSc: number;
  referrals: ReferralRow[];
}

export const AffiliateDashboard: React.FC = () => {
  const { user, isLoggedIn } = useAuth();
  const [stats, setStats] = useState<AffiliateStatsResponse | null>(null);
  const [affiliateLink, setAffiliateLink] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'claimed' | 'hold'>('all');
  const [perPage, setPerPage] = useState(10);
  const [page, setPage] = useState(1);

  const userKey = user?.id || user?.email;

  const loadStats = () => {
    if (!isLoggedIn || !userKey || typeof window === 'undefined') {
      setAffiliateLink(null);
      setStats(null);
      return;
    }

    const saved = localStorage.getItem(`99_affiliate_link_${userKey}`);
    if (saved) setAffiliateLink(saved);

    fetch('/api/affiliates/stats')
      .then((r) => (r.ok ? r.json() : null))
      .then((res) => {
        if (!res?.success) return;
        setStats(res);
        if (res.referralCode) {
          const updatedLink = `${window.location.origin}/signup?ref=${res.referralCode}`;
          setAffiliateLink(updatedLink);
          try {
            localStorage.setItem(`99_affiliate_link_${userKey}`, updatedLink);
          } catch {
            // ignore
          }
        }
      })
      .catch(() => null);
  };

  useEffect(() => {
    loadStats();
    const onUpdate = () => loadStats();
    window.addEventListener('affiliate-updated', onUpdate);
    return () => window.removeEventListener('affiliate-updated', onUpdate);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoggedIn, userKey]);

  const filtered = useMemo(() => {
    const rows = stats?.referrals ?? [];
    const q = search.toLowerCase().trim();
    return rows.filter((r) => {
      if (statusFilter !== 'all' && r.status !== statusFilter) return false;
      if (!q) return true;
      return (r.referred_name || '').toLowerCase().includes(q) || r.status.includes(q);
    });
  }, [stats?.referrals, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const paged = filtered.slice((page - 1) * perPage, page * perPage);

  if (!isLoggedIn || !affiliateLink) return null;

  const copyLink = () => {
    navigator.clipboard?.writeText(affiliateLink);
    setCopied(true);
    toast.success('Affiliate link copied!');
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <section className="mx-auto max-w-[1140px] px-6 py-10">
      <GlassCard radius={24} borderStrong className="p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-['Outfit'] text-2xl font-black text-white sm:text-3xl">
              Affiliate Partner Dashboard
            </h2>
            <p className="mt-1 text-sm text-[var(--text-muted)]">
              Track players who registered with your code
              {stats?.referralCode ? (
                <>
                  {' '}
                  (<span className="font-mono font-bold text-[var(--accent)]">{stats.referralCode}</span>)
                </>
              ) : null}
              , deposit bonuses, and security holds.
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-xl border border-white/15 bg-[var(--bg-input)] px-3 py-2">
            <input
              type="text"
              readOnly
              value={affiliateLink}
              className="w-52 bg-transparent font-mono text-xs text-white outline-none sm:w-72"
            />
            <button
              type="button"
              onClick={copyLink}
              className="flex shrink-0 items-center gap-1 rounded-lg bg-[var(--primary)] px-3 py-1.5 text-xs font-bold text-white hover:opacity-90"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
        </div>

        {/* 4 Summary Metric Cards */}
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-white/10 bg-[var(--bg-input)] p-4">
            <div className="flex items-center justify-between text-xs font-bold text-[var(--text-muted)] uppercase">
              <span>Registered Users</span>
              <Users className="h-4 w-4 text-[var(--accent)]" />
            </div>
            <div className="mt-2 font-['Outfit'] text-3xl font-black text-white">
              {stats?.totalRegistered ?? 0}
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[var(--bg-input)] p-4">
            <div className="flex items-center justify-between text-xs font-bold text-[var(--text-muted)] uppercase">
              <span>Total Reward</span>
              <Gift className="h-4 w-4 text-[var(--success)]" />
            </div>
            <div className="mt-2 font-['Outfit'] text-3xl font-black text-[var(--success)]">
              {(stats?.totalRewardSc ?? 0).toFixed(2)} <span className="text-sm">SC</span>
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[var(--bg-input)] p-4">
            <div className="flex items-center justify-between text-xs font-bold text-[var(--text-muted)] uppercase">
              <span>Total Win With Affiliate</span>
              <Trophy className="h-4 w-4 text-[var(--accent)]" />
            </div>
            <div className="mt-2 font-['Outfit'] text-3xl font-black text-[var(--accent)]">
              {(stats?.totalWinSc ?? 0).toFixed(2)} <span className="text-sm">SC</span>
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[var(--bg-input)] p-4">
            <div className="flex items-center justify-between text-xs font-bold text-[var(--text-muted)] uppercase">
              <span>Claimed / Pending</span>
              <Wallet className="h-4 w-4 text-[var(--primary-text)]" />
            </div>
            <div className="mt-2 font-mono text-sm font-bold text-white">
              <div>
                Claimed: <span className="text-[var(--success)]">{(stats?.claimedSc ?? 0).toFixed(2)} SC</span>
              </div>
              <div className="mt-1">
                Pending / Remaining:{' '}
                <span className="text-[var(--accent)]">{(stats?.remainingSc ?? 0).toFixed(2)} SC</span>
              </div>
              {(stats?.heldSc ?? 0) > 0 && (
                <div className="mt-1">
                  On Hold (Review):{' '}
                  <span className="text-[var(--danger-text)]">{(stats?.heldSc ?? 0).toFixed(2)} SC</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Referrals Table Controls */}
        <div className="mt-8 mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <h3 className="font-['Outfit'] text-lg font-extrabold text-white">
            Referred Registrations
          </h3>
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              placeholder="Search player..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="rounded-xl border border-[var(--border-input)] bg-[var(--bg-input)] px-3 py-2 text-xs text-white placeholder:text-[var(--text-muted)] focus:outline-none"
            />
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as 'all' | 'pending' | 'claimed' | 'hold');
                setPage(1);
              }}
              className="rounded-xl border border-[var(--border-input)] bg-[var(--bg-input)] px-3 py-2 text-xs font-semibold text-white focus:outline-none"
            >
              <option value="all" className="bg-[#2a1059] text-white">All Status</option>
              <option value="pending" className="bg-[#2a1059] text-white">Pending</option>
              <option value="claimed" className="bg-[#2a1059] text-white">Claimed</option>
              <option value="hold" className="bg-[#2a1059] text-white">Hold</option>
            </select>
            <select
              value={perPage}
              onChange={(e) => {
                setPerPage(Number(e.target.value));
                setPage(1);
              }}
              className="rounded-xl border border-[var(--border-input)] bg-[var(--bg-input)] px-3 py-2 text-xs font-semibold text-white focus:outline-none"
            >
              <option value={10} className="bg-[#2a1059] text-white">10 / page</option>
              <option value={25} className="bg-[#2a1059] text-white">25 / page</option>
              <option value={50} className="bg-[#2a1059] text-white">50 / page</option>
            </select>
          </div>
        </div>

        {paged.length > 0 ? (
          <>
            <div className="overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--bg-input)]">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[var(--border)] bg-black/40 text-[var(--text-muted)]">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Player</th>
                    <th className="px-4 py-3 font-semibold">Joined</th>
                    <th className="px-4 py-3 font-semibold">Reward</th>
                    <th className="px-4 py-3 font-semibold">Total Win</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)] font-mono">
                  {paged.map((row) => (
                    <tr key={row.id} className="hover:bg-white/[0.02]">
                      <td className="px-4 py-3 text-white">{row.referred_name || 'Player'}</td>
                      <td className="px-4 py-3 text-[var(--text-body)]">
                        {new Date(row.created_at).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3 font-bold text-[var(--success)]">
                        +{Number(row.reward_sc).toFixed(2)} SC
                      </td>
                      <td className="px-4 py-3 text-[var(--accent)]">
                        {Number(row.total_win_sc).toFixed(2)} SC
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                            row.status === 'claimed'
                              ? 'bg-[var(--success)]/20 text-[var(--success)]'
                              : row.status === 'hold'
                                ? 'bg-red-500/20 text-[var(--danger-text)]'
                                : 'bg-[var(--accent)]/20 text-[var(--accent)]'
                          }`}
                        >
                          {row.status === 'claimed'
                            ? 'Claimed'
                            : row.status === 'hold'
                              ? 'Hold (Security Review)'
                              : 'Pending Deposit'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-3 flex items-center justify-between text-xs text-[var(--text-muted)]">
              <span>
                Page {page} of {totalPages} ({filtered.length} referrals)
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="rounded-lg border border-white/15 px-3 py-1.5 font-semibold text-white disabled:opacity-40"
                >
                  Prev
                </button>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="rounded-lg border border-white/15 px-3 py-1.5 font-semibold text-white disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="rounded-2xl border border-white/10 bg-[var(--bg-input)] p-6 text-center text-sm text-[var(--text-muted)]">
            No referred registrations yet. Share your affiliate link above to start earning!
          </div>
        )}
      </GlassCard>
    </section>
  );
};
