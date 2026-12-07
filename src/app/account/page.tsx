'use client';

import React, { useEffect, useState, useSyncExternalStore, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Coins, Sparkles, Heart, LogOut, CheckCircle2, AlertCircle } from 'lucide-react';
import { GlassCard } from '@/components/ui/glass-card';
import { Button } from '@/components/ui/button';
import { Pill } from '@/components/ui/pill';
import { GameCard } from '@/components/game/game-card';
import { useAuth } from '@/lib/auth-client';
import { gamesCatalogue } from '@/content/games-data';
import { toast } from '@/components/ui/toast-provider';
import { useSwrFetch } from '@/lib/swr-cache';
import {
  requestRedemption,
  WalletState,
  LedgerEntry,
} from '@/lib/wallet-ledger';

const subscribeStore = (callback: () => void) => {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener('storage', callback);
  window.addEventListener('favorites-changed', callback);
  window.addEventListener('99s_wallet_updated', callback);
  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener('favorites-changed', callback);
    window.removeEventListener('99s_wallet_updated', callback);
  };
};

const getFavoritesSnapshot = () => {
  if (typeof window === 'undefined') return '[]';
  try {
    return localStorage.getItem('99_favorites') || '[]';
  } catch {
    return '[]';
  }
};

const getWalletSnapshot = () => {
  if (typeof window === 'undefined') {
    return '{"goldCoins":500,"sweepsCoins":5,"sweepsCoinsUnplayed":5,"sweepsCoinsRedeemable":0}';
  }
  try {
    return (
      localStorage.getItem('99s_user_wallet') ||
      '{"goldCoins":500,"sweepsCoins":5,"sweepsCoinsUnplayed":5,"sweepsCoinsRedeemable":0}'
    );
  } catch {
    return '{"goldCoins":500,"sweepsCoins":5,"sweepsCoinsUnplayed":5,"sweepsCoinsRedeemable":0}';
  }
};

const getLedgerSnapshot = () => {
  if (typeof window === 'undefined') return '[]';
  try {
    return localStorage.getItem('99s_user_ledger') || '[]';
  } catch {
    return '[]';
  }
};

const getServerSnapshot = () => '[]';
const getServerWalletSnapshot = () =>
  '{"goldCoins":500,"sweepsCoins":5,"sweepsCoinsUnplayed":5,"sweepsCoinsRedeemable":0}';

export default function AccountPage() {
  const router = useRouter();
  const { user, isLoggedIn, logout } = useAuth();

  const walletRaw = useSyncExternalStore(
    subscribeStore,
    getWalletSnapshot,
    getServerWalletSnapshot,
  );
  const wallet: WalletState = useMemo(() => {
    try {
      return JSON.parse(walletRaw);
    } catch {
      return { goldCoins: 500, sweepsCoins: 5, sweepsCoinsUnplayed: 5, sweepsCoinsRedeemable: 0 };
    }
  }, [walletRaw]);

  const ledgerRaw = useSyncExternalStore(subscribeStore, getLedgerSnapshot, getServerSnapshot);
  const ledger: LedgerEntry[] = useMemo(() => {
    try {
      return JSON.parse(ledgerRaw);
    } catch {
      return [];
    }
  }, [ledgerRaw]);

  const [activeTab, setActiveTab] = useState<'favorites' | 'store' | 'redeem' | 'history'>(
    'favorites',
  );

  // Deposit & Transaction History state
  const [creditsPerUsd, setCreditsPerUsd] = useState(1);
  const [paymentMethods, setPaymentMethods] = useState<
    Array<{ code: string; label: string; preset_amounts?: number[]; min_amount?: number; max_amount?: number }>
  >([]);
  const [depositAmount, setDepositAmount] = useState('25');
  const [depositMethod, setDepositMethod] = useState('');
  const [selectedGameAccount, setSelectedGameAccount] = useState('');
  const [isDepositing, setIsDepositing] = useState(false);
  const [depositNotice, setDepositNotice] = useState<{ ok?: boolean; text?: string }>({});
  const [uapiTransactions, setUapiTransactions] = useState<
    Array<{
      transaction_id?: string;
      action?: string;
      type?: string;
      amount?: number;
      credits?: number;
      balance_before?: number;
      balance_after?: number;
      game_code?: string;
      game_username?: string;
      created_at?: string;
    }>
  >([]);

  // Table 1 (Deposit & Game Transactions) controls
  const [txSearch, setTxSearch] = useState('');
  const [txActionFilter, setTxActionFilter] = useState('all');
  const [txPerPage, setTxPerPage] = useState(10);
  const [txPage, setTxPage] = useState(1);

  // Table 2 (Immutable Ledger) controls
  const [ledgerSearch, setLedgerSearch] = useState('');
  const [ledgerCurrencyFilter, setLedgerCurrencyFilter] = useState('all');
  const [ledgerPerPage, setLedgerPerPage] = useState(10);
  const [ledgerPage, setLedgerPage] = useState(1);

  const playerGameAccounts = useMemo(() => {
    if (typeof window === 'undefined' || !user?.id) return [];
    try {
      const raw = localStorage.getItem(`99_uapi_accounts_${user.id}`);
      const map: Record<string, { game_code: string; game_username: string }> = raw
        ? JSON.parse(raw)
        : {};
      return Object.entries(map).map(([slug, acc]) => ({
        slug,
        game_code: acc.game_code,
        game_username: acc.game_username,
      }));
    } catch {
      return [];
    }
  }, [user?.id]);

  const { data: methodsRes } = useSwrFetch<{
    creditsPerUsd?: number;
    methods?: Array<{ code: string; label: string; preset_amounts?: number[]; min_amount?: number; max_amount?: number }>;
  }>('/api/uapi/payments/methods', { dedupingIntervalMs: 60_000 });

  const { data: txRes } = useSwrFetch<{
    data?: Array<{
      transaction_id?: string;
      action?: string;
      type?: string;
      amount?: number;
      credits?: number;
      balance_before?: number;
      balance_after?: number;
      game_code?: string;
      game_username?: string;
      created_at?: string;
    }>;
  }>('/api/uapi/transactions?per_page=25', { dedupingIntervalMs: 30_000 });

  useEffect(() => {
    if (typeof methodsRes?.creditsPerUsd === 'number') setCreditsPerUsd(methodsRes.creditsPerUsd);
    if (Array.isArray(methodsRes?.methods) && methodsRes.methods.length > 0) {
      setPaymentMethods(methodsRes.methods);
      setDepositMethod((prev) => prev || methodsRes.methods![0].code);
    }
  }, [methodsRes]);

  useEffect(() => {
    if (Array.isArray(txRes?.data)) setUapiTransactions(txRes.data);
  }, [txRes]);

  // Verify TapTapUp return token or ?tab=... query param
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const tabParam = params.get('tab');
    if (tabParam === 'favorites' || tabParam === 'store' || tabParam === 'redeem' || tabParam === 'history') {
      setActiveTab(tabParam);
    }
    const token = params.get('token');
    const gameCode = params.get('game_code') || undefined;
    const account = params.get('account') || undefined;
    if (!token) return;

    setActiveTab('store');
    fetch('/api/uapi/payments/verify-and-credit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, game_code: gameCode, account }),
    })
      .then((r) => r.json())
      .then((res) => {
        if (res?.success) {
          const msg = `Deposit verified ($${res.amountUsd}). ${res.creditsLoaded} credits processed!`;
          setDepositNotice({ ok: true, text: msg });
          toast.success(msg);
        } else {
          const msg = res?.message || res?.error || 'Could not verify deposit token.';
          setDepositNotice({ ok: false, text: msg });
          toast.error(msg);
        }
        window.history.replaceState({}, '', '/account');
      })
      .catch(() => null);
  }, []);

  const handleUapiDeposit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.email) {
      const msg = 'Please sign in before making a deposit.';
      setDepositNotice({ ok: false, text: msg });
      toast.error(msg);
      return;
    }
    const amt = parseFloat(depositAmount);
    if (!amt || amt < 1) {
      const msg = 'Enter a valid deposit amount ($1 minimum).';
      setDepositNotice({ ok: false, text: msg });
      toast.error(msg);
      return;
    }

    setIsDepositing(true);
    setDepositNotice({});

    try {
      const chosen = playerGameAccounts.find((a) => a.game_username === selectedGameAccount);
      const returnUrl = new URL('/account', window.location.origin);
      if (chosen) {
        returnUrl.searchParams.set('game_code', chosen.game_code);
        returnUrl.searchParams.set('account', chosen.game_username);
      }

      const res = await fetch('/api/uapi/payments/initiate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: amt,
          email: user.email,
          payment_method: depositMethod || undefined,
          player_id: user.id,
          return_url: returnUrl.toString(),
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json?.redirect_url) {
        const msg = json?.message || json?.error || 'Failed to initiate payment.';
        setDepositNotice({ ok: false, text: msg });
        toast.error(msg);
        return;
      }
      window.location.href = json.redirect_url;
    } catch (err) {
      const msg = (err as Error)?.message || 'Network error initiating deposit.';
      setDepositNotice({ ok: false, text: msg });
      toast.error(msg);
    } finally {
      setIsDepositing(false);
    }
  };

  // Redemption form state
  const [redeemAmount, setRedeemAmount] = useState('20');
  const [redeemMethod, setRedeemMethod] = useState<
    'cash_app' | 'crypto_usdt' | 'crypto_btc' | 'bank_transfer'
  >('cash_app');
  const [redeemDestination, setRedeemDestination] = useState('');
  const [redeemStatus, setRedeemStatus] = useState<{ success?: boolean; message?: string }>({});

  // Read favorites reactively
  const favoritesRaw = useSyncExternalStore(
    subscribeStore,
    getFavoritesSnapshot,
    getServerSnapshot,
  );
  let favoriteSlugs: string[] = [];
  try {
    const list = JSON.parse(favoritesRaw);
    favoriteSlugs = Array.isArray(list) ? list : [];
  } catch {
    favoriteSlugs = [];
  }

  const favoriteGames = gamesCatalogue.filter((game) => favoriteSlugs.includes(game.slug));

  const filteredTx = useMemo(() => {
    const q = txSearch.toLowerCase().trim();
    return uapiTransactions.filter((tx) => {
      const amt = Number(tx.amount ?? tx.credits ?? 0);
      const act = (tx.action || tx.type || '').toLowerCase();
      if (amt === 0 || act.includes('account_create') || act === 'account created') return false;
      if (txActionFilter !== 'all' && act !== txActionFilter) return false;
      if (!q) return true;
      return (
        (tx.transaction_id || '').toLowerCase().includes(q) ||
        act.includes(q) ||
        (tx.game_code || '').toLowerCase().includes(q) ||
        (tx.game_username || '').toLowerCase().includes(q)
      );
    });
  }, [uapiTransactions, txSearch, txActionFilter]);

  const txTotalPages = Math.max(1, Math.ceil(filteredTx.length / txPerPage));
  const pagedTx = filteredTx.slice((txPage - 1) * txPerPage, txPage * txPerPage);

  const filteredLedger = useMemo(() => {
    const q = ledgerSearch.toLowerCase().trim();
    return ledger.filter((entry) => {
      if (ledgerCurrencyFilter !== 'all' && entry.currency !== ledgerCurrencyFilter) return false;
      if (!q) return true;
      return (
        entry.id.toLowerCase().includes(q) ||
        entry.reason.toLowerCase().includes(q) ||
        entry.currency.toLowerCase().includes(q)
      );
    });
  }, [ledger, ledgerSearch, ledgerCurrencyFilter]);

  const ledgerTotalPages = Math.max(1, Math.ceil(filteredLedger.length / ledgerPerPage));
  const pagedLedger = filteredLedger.slice(
    (ledgerPage - 1) * ledgerPerPage,
    ledgerPage * ledgerPerPage,
  );

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  const handleRedemptionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setRedeemStatus({});
    const res = requestRedemption(parseFloat(redeemAmount), redeemMethod, redeemDestination);
    if (res.success) {
      const msg = `Redemption requested (ID: ${res.redemptionId}). Estimated processing: under 24 hours.`;
      setRedeemStatus({ success: true, message: msg });
      toast.success(msg);
      setRedeemDestination('');
    } else {
      const msg = res.error || 'Failed to submit redemption.';
      setRedeemStatus({ success: false, message: msg });
      toast.error(msg);
    }
  };

  return (
    <div className="pb-24">
      <div className="mx-auto max-w-[1140px] px-6">
        {/* Header Bar */}
        <div className="flex flex-col items-start justify-between gap-4 border-b border-[var(--border)] pt-4 pb-8 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <Pill tint="purple">PLAYER ACCOUNT</Pill>
              <Pill tint="green" hasDot dotColor="green">
                Phase 9 Active
              </Pill>
            </div>
            <h1 className="mt-2 font-['Outfit'] text-3xl font-black text-[var(--text-heading)] sm:text-4xl">
              {isLoggedIn ? `Welcome, ${user?.fullName}` : 'Guest Player'}
            </h1>
            <p className="mt-1 font-['Inter'] text-sm text-[var(--text-body)]">
              {isLoggedIn
                ? user?.email
                : 'Sign in to access your wallet, favorites, and redemptions.'}
            </p>
          </div>

          <div className="flex items-center gap-3">
            {isLoggedIn ? (
              <Button
                variant="ghost"
                size="md"
                onClick={handleLogout}
                className="border border-[var(--border-strong)] text-[var(--text-body)] hover:text-white"
              >
                <LogOut className="mr-2 h-4 w-4" />
                Sign Out
              </Button>
            ) : (
              <>
                <Button href="/login" variant="secondary-outline" size="md">
                  Sign In
                </Button>
                <Button href="/signup" variant="primary-gradient" size="md">
                  Create Account
                </Button>
              </>
            )}
          </div>
        </div>

        {/* Live Wallet Balances */}
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {/* Gold Coins */}
          <GlassCard
            radius={24}
            className="flex flex-col justify-between border border-[var(--border)] p-6 sm:p-7"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="font-['Inter'] text-xs font-bold tracking-wider text-[var(--text-muted)] uppercase">
                  Gold Coins (Free Play)
                </span>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--accent)]/30 bg-[var(--accent)]/15 text-[var(--accent)]">
                  <Coins className="h-5 w-5" />
                </div>
              </div>
              <div className="mt-4 font-['Outfit'] text-3xl font-black text-white sm:text-4xl">
                {wallet.goldCoins.toLocaleString()}{' '}
                <span className="text-sm font-semibold text-[var(--accent)]">GC</span>
              </div>
              <p className="mt-2 font-['Inter'] text-xs text-[var(--text-muted)]">
                Recreational fun-play tokens with no cash value.
              </p>
            </div>

            <Button
              onClick={() => setActiveTab('store')}
              variant="primary-solid"
              size="sm"
              className="mt-4 w-full justify-center"
            >
              Get More GC
            </Button>
          </GlassCard>

          {/* Sweeps Coins */}
          <GlassCard
            radius={24}
            className="flex flex-col justify-between border border-[var(--border)] p-6 sm:p-7"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="font-['Inter'] text-xs font-bold tracking-wider text-[var(--text-muted)] uppercase">
                  Sweeps Coins (Promotional)
                </span>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--success)]/30 bg-[var(--success)]/15 text-[var(--success)]">
                  <Sparkles className="h-5 w-5" />
                </div>
              </div>
              <div className="mt-4 font-['Outfit'] text-3xl font-black text-[var(--success)] sm:text-4xl">
                {wallet.sweepsCoins.toFixed(2)}{' '}
                <span className="text-sm font-semibold text-white/80">SC</span>
              </div>
              <div className="mt-2 flex items-center justify-between text-xs text-[var(--text-muted)]">
                <span>
                  Redeemable:{' '}
                  <strong className="text-white">
                    {wallet.sweepsCoinsRedeemable.toFixed(2)} SC
                  </strong>
                </span>
                <span>
                  Freeplay:{' '}
                  <strong className="text-white">{wallet.sweepsCoinsUnplayed.toFixed(2)} SC</strong>
                </span>
              </div>
            </div>

            <Button
              onClick={() => setActiveTab('redeem')}
              variant="success-green"
              size="sm"
              className="mt-4 w-full justify-center"
            >
              Redeem Cash Prizes
            </Button>
          </GlassCard>

          {/* Daily Spin Streak */}
          <GlassCard
            radius={24}
            className="flex flex-col justify-between border border-[var(--border)] p-6 sm:p-7"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="font-['Inter'] text-xs font-bold tracking-wider text-[var(--text-muted)] uppercase">
                  Daily Free Spin
                </span>
                <Pill tint="amber" size="sm">
                  ACTIVE
                </Pill>
              </div>
              <div className="mt-3 font-['Outfit'] text-xl font-bold text-white">
                Spin Every 24h
              </div>
              <p className="mt-1 font-['Inter'] text-xs text-[var(--text-body)]">
                Claim complimentary GC &amp; SC daily bonuses with zero purchase required.
              </p>
            </div>

            <Button
              href="/free-spin"
              variant="secondary-outline"
              size="sm"
              className="mt-4 w-full justify-center"
            >
              Spin Wheel Now
            </Button>
          </GlassCard>
        </div>

        {/* Navigation Tabs */}
        <div className="mt-10 flex gap-6 border-b border-[var(--border)]">
          <button
            onClick={() => setActiveTab('favorites')}
            className={`pb-3 font-['Inter'] text-sm font-semibold transition-all ${
              activeTab === 'favorites'
                ? 'border-b-2 border-[var(--primary)] text-white'
                : 'text-[var(--text-muted)] hover:text-white'
            }`}
          >
            My Favorites ({favoriteGames.length})
          </button>
          <button
            onClick={() => setActiveTab('store')}
            className={`pb-3 font-['Inter'] text-sm font-semibold transition-all ${
              activeTab === 'store'
                ? 'border-b-2 border-[var(--primary)] text-white'
                : 'text-[var(--text-muted)] hover:text-white'
            }`}
          >
            Deposit
          </button>
          <button
            onClick={() => setActiveTab('redeem')}
            className={`pb-3 font-['Inter'] text-sm font-semibold transition-all ${
              activeTab === 'redeem'
                ? 'border-b-2 border-[var(--primary)] text-white'
                : 'text-[var(--text-muted)] hover:text-white'
            }`}
          >
            Redeem Prizes
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`pb-3 font-['Inter'] text-sm font-semibold transition-all ${
              activeTab === 'history'
                ? 'border-b-2 border-[var(--primary)] text-white'
                : 'text-[var(--text-muted)] hover:text-white'
            }`}
          >
            Ledger Audit ({ledger.length})
          </button>
        </div>

        {/* Tab 1: Favorites */}
        {activeTab === 'favorites' && (
          <section className="mt-8">
            {favoriteGames.length > 0 ? (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {favoriteGames.map((game) => (
                  <GameCard key={game.slug} game={game} variant="home-grid" />
                ))}
              </div>
            ) : (
              <GlassCard radius={20} className="border border-[var(--border)] p-12 text-center">
                <Heart className="mx-auto h-10 w-10 text-[var(--text-muted)]" />
                <h4 className="mt-4 font-['Outfit'] text-lg font-bold text-white">
                  No favorites bookmarked yet
                </h4>
                <p className="mt-1 text-sm text-[var(--text-body)]">
                  Explore our games catalogue and click the heart icon to save your top titles here.
                </p>
                <div className="mt-6">
                  <Button href="/games" variant="primary-solid" size="md">
                    Explore Games Catalogue
                  </Button>
                </div>
              </GlassCard>
            )}
          </section>
        )}

        {/* Tab 2: Deposit & Load Game Credits */}
        {activeTab === 'store' && (
          <section className="mt-8 space-y-8">
            <GlassCard radius={24} className="border border-[var(--border-strong)] p-6 sm:p-8">
              <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                <div>
                  <h3 className="font-['Outfit'] text-2xl font-black text-white">
                    Deposit &amp; Load Game Credits
                  </h3>
                  <p className="text-sm text-[var(--text-muted)]">
                    Rate: <strong className="text-[var(--accent)]">$1.00 = {creditsPerUsd} Credit{creditsPerUsd === 1 ? '' : 's'}</strong>. Pay securely and load credits straight into your game account.
                  </p>
                </div>
              </div>

              {depositNotice.text && (
                <div
                  className={`mt-4 flex items-center gap-3 rounded-2xl p-4 text-sm font-bold ${
                    depositNotice.ok
                      ? 'border border-[var(--tint-green-border)] bg-[var(--tint-green-bg)] text-[var(--success)]'
                      : 'border border-red-500/20 bg-red-500/10 text-red-400'
                  }`}
                >
                  <span>{depositNotice.text}</span>
                </div>
              )}

              <form onSubmit={handleUapiDeposit} className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-4 sm:items-end">
                <div>
                  <label className="mb-1 block text-xs font-bold text-[var(--text-muted)] uppercase">
                    Game Account
                  </label>
                  <select
                    value={selectedGameAccount}
                    onChange={(e) => setSelectedGameAccount(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border-input)] bg-[var(--bg-input)] px-3 py-3 text-sm font-semibold text-white focus:ring-2 focus:ring-[var(--primary)] focus:outline-none"
                  >
                    <option value="" className="bg-[#2a1059] text-white">
                      General Deposit
                    </option>
                    {playerGameAccounts.map((acc) => (
                      <option
                        key={acc.game_username}
                        value={acc.game_username}
                        className="bg-[#2a1059] text-white"
                      >
                        {acc.game_code} ({acc.game_username})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-[var(--text-muted)] uppercase">
                    Amount ($ USD)
                  </label>
                  <input
                    type="number"
                    min="1"
                    step="1"
                    value={depositAmount}
                    onChange={(e) => setDepositAmount(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border-input)] bg-[var(--bg-input)] px-3 py-3 font-mono text-sm font-semibold text-white focus:ring-2 focus:ring-[var(--primary)] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-[var(--text-muted)] uppercase">
                    Payment Method
                  </label>
                  <select
                    value={depositMethod}
                    onChange={(e) => setDepositMethod(e.target.value)}
                    disabled={paymentMethods.length === 0}
                    className="w-full rounded-xl border border-[var(--border-input)] bg-[var(--bg-input)] px-3 py-3 text-sm font-semibold text-white focus:ring-2 focus:ring-[var(--primary)] focus:outline-none disabled:opacity-60"
                  >
                    {paymentMethods.length > 0 ? (
                      paymentMethods.map((m) => (
                        <option key={m.code} value={m.code} className="bg-[#2a1059] text-white">
                          {m.label}
                        </option>
                      ))
                    ) : (
                      <option value="" className="bg-[#2a1059] text-white">
                        No payment methods enabled
                      </option>
                    )}
                  </select>
                </div>

                <Button
                  type="submit"
                  variant="primary-gradient"
                  size="md"
                  disabled={isDepositing || paymentMethods.length === 0}
                  className="w-full justify-center py-3"
                >
                  {isDepositing
                    ? 'Redirecting...'
                    : `Deposit $${Number(depositAmount || 0).toFixed(0)} (${(Number(depositAmount || 0) * creditsPerUsd).toFixed(0)} Cr)`}
                </Button>
              </form>
            </GlassCard>
          </section>
        )}

        {/* Tab 3: Redeem Cash Prizes */}
        {activeTab === 'redeem' && (
          <section className="mt-8">
            <div className="max-w-xl">
              <h3 className="font-['Outfit'] text-2xl font-black text-white">
                Redeem Sweeps Coins
              </h3>
              <p className="mt-1 text-sm text-[var(--text-muted)]">
                1 SC = $1.00 USD. Minimum redemption is 20.00 SC. All redeemed coins require 1x
                playthrough.
              </p>

              {redeemStatus.message && (
                <div
                  className={`mt-4 flex items-center gap-3 rounded-2xl p-4 text-sm font-bold ${
                    redeemStatus.success
                      ? 'border border-[var(--tint-green-border)] bg-[var(--tint-green-bg)] text-[var(--success)]'
                      : 'border border-red-500/20 bg-red-500/10 text-red-400'
                  }`}
                >
                  {redeemStatus.success ? (
                    <CheckCircle2 className="h-5 w-5 shrink-0" />
                  ) : (
                    <AlertCircle className="h-5 w-5 shrink-0" />
                  )}
                  <span>{redeemStatus.message}</span>
                </div>
              )}

              <form onSubmit={handleRedemptionSubmit} className="mt-6 space-y-4">
                <div>
                  <label className="mb-1 block text-xs font-bold text-[var(--text-muted)] uppercase">
                    Redemption Amount (SC)
                  </label>
                  <input
                    type="number"
                    min="20"
                    step="1"
                    value={redeemAmount}
                    onChange={(e) => setRedeemAmount(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-input)] px-4 py-3 font-mono text-white focus:ring-2 focus:ring-[var(--primary)] focus:outline-none"
                  />
                  <span className="mt-1 block text-xs text-[var(--text-muted)]">
                    Available redeemable balance:{' '}
                    <strong>{wallet.sweepsCoinsRedeemable.toFixed(2)} SC</strong>
                  </span>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-[var(--text-muted)] uppercase">
                    Redemption Method
                  </label>
                  <select
                    value={redeemMethod}
                    onChange={(e) =>
                      setRedeemMethod(
                        e.target.value as
                          'cash_app' | 'crypto_usdt' | 'crypto_btc' | 'bank_transfer',
                      )
                    }
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-input)] px-4 py-3 text-white focus:ring-2 focus:ring-[var(--primary)] focus:outline-none"
                  >
                    <option value="cash_app">Cash App ($Cashtag)</option>
                    <option value="crypto_usdt">USDT (TRC-20 / ERC-20)</option>
                    <option value="crypto_btc">Bitcoin (BTC)</option>
                    <option value="bank_transfer">ACH Direct Bank Transfer</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-[var(--text-muted)] uppercase">
                    Destination Account / Address
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={
                      redeemMethod === 'cash_app'
                        ? '$YourCashtag'
                        : redeemMethod.startsWith('crypto')
                          ? 'Your Crypto Wallet Address'
                          : 'Routing & Account Number'
                    }
                    value={redeemDestination}
                    onChange={(e) => setRedeemDestination(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-input)] px-4 py-3 text-white focus:ring-2 focus:ring-[var(--primary)] focus:outline-none"
                  />
                </div>

                <Button
                  type="submit"
                  variant="success-green"
                  size="lg"
                  className="w-full justify-center"
                >
                  Submit Redemption Request
                </Button>
              </form>
            </div>
          </section>
        )}

        {/* Tab 4: Deposit & Ledger History */}
        {activeTab === 'history' && (
          <section className="mt-8 space-y-10">
            <div>
              <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <h3 className="font-['Outfit'] text-2xl font-black text-white">
                  Deposit &amp; Game Transaction History
                </h3>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    placeholder="Search ID, action, game..."
                    value={txSearch}
                    onChange={(e) => {
                      setTxSearch(e.target.value);
                      setTxPage(1);
                    }}
                    className="rounded-xl border border-[var(--border-input)] bg-[var(--bg-input)] px-3 py-2 text-xs text-white placeholder:text-[var(--text-muted)] focus:outline-none"
                  />
                  <select
                    value={txActionFilter}
                    onChange={(e) => {
                      setTxActionFilter(e.target.value);
                      setTxPage(1);
                    }}
                    className="rounded-xl border border-[var(--border-input)] bg-[var(--bg-input)] px-3 py-2 text-xs font-semibold text-white focus:outline-none"
                  >
                    <option value="all" className="bg-[#2a1059] text-white">All Actions</option>
                    <option value="deposit" className="bg-[#2a1059] text-white">Deposit</option>
                    <option value="transfer_in" className="bg-[#2a1059] text-white">Credit In</option>
                    <option value="transfer_out" className="bg-[#2a1059] text-white">Credit Out</option>
                  </select>
                  <select
                    value={txPerPage}
                    onChange={(e) => {
                      setTxPerPage(Number(e.target.value));
                      setTxPage(1);
                    }}
                    className="rounded-xl border border-[var(--border-input)] bg-[var(--bg-input)] px-3 py-2 text-xs font-semibold text-white focus:outline-none"
                  >
                    <option value={10} className="bg-[#2a1059] text-white">10 / page</option>
                    <option value={25} className="bg-[#2a1059] text-white">25 / page</option>
                    <option value={50} className="bg-[#2a1059] text-white">50 / page</option>
                  </select>
                </div>
              </div>

              {pagedTx.length > 0 ? (
                <>
                  <div className="overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--bg-input)]">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-[var(--border)] bg-black/40 text-[var(--text-muted)]">
                        <tr>
                          <th className="px-4 py-3 font-semibold">Transaction ID</th>
                          <th className="px-4 py-3 font-semibold">Date</th>
                          <th className="px-4 py-3 font-semibold">Action</th>
                          <th className="px-4 py-3 font-semibold">Amount / Credits</th>
                          <th className="px-4 py-3 font-semibold">Balance After</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--border)] font-mono">
                        {pagedTx.map((tx, idx) => {
                          const amt = Number(tx.amount ?? tx.credits ?? 0);
                          return (
                            <tr key={tx.transaction_id || idx} className="hover:bg-white/[0.02]">
                              <td className="px-4 py-3 text-[var(--text-muted)]">
                                {tx.transaction_id || '—'}
                              </td>
                              <td className="px-4 py-3 text-[var(--text-body)]">
                                {tx.created_at ? new Date(tx.created_at).toLocaleString() : '—'}
                              </td>
                              <td className="px-4 py-3 text-white capitalize">
                                {(tx.action || tx.type || 'deposit').replace(/_/g, ' ')}
                              </td>
                              <td
                                className={`px-4 py-3 font-bold ${
                                  amt >= 0 ? 'text-[var(--success)]' : 'text-red-400'
                                }`}
                              >
                                {amt >= 0 ? `+${amt}` : amt}
                              </td>
                              <td className="px-4 py-3 text-white">{tx.balance_after ?? '—'}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                  <div className="mt-3 flex items-center justify-between text-xs text-[var(--text-muted)]">
                    <span>
                      Page {txPage} of {txTotalPages} ({filteredTx.length} records)
                    </span>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={txPage <= 1}
                        onClick={() => setTxPage((p) => Math.max(1, p - 1))}
                        className="rounded-lg border border-white/15 px-3 py-1.5 font-semibold text-white disabled:opacity-40"
                      >
                        Prev
                      </button>
                      <button
                        type="button"
                        disabled={txPage >= txTotalPages}
                        onClick={() => setTxPage((p) => Math.min(txTotalPages, p + 1))}
                        className="rounded-lg border border-white/15 px-3 py-1.5 font-semibold text-white disabled:opacity-40"
                      >
                        Next
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <GlassCard radius={20} className="p-6 text-center text-sm text-[var(--text-muted)]">
                  No deposit or game transactions found.
                </GlassCard>
              )}
            </div>

            <div>
              <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <h3 className="font-['Outfit'] text-2xl font-black text-white">
                  Immutable Ledger History
                </h3>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    placeholder="Search ID or reason..."
                    value={ledgerSearch}
                    onChange={(e) => {
                      setLedgerSearch(e.target.value);
                      setLedgerPage(1);
                    }}
                    className="rounded-xl border border-[var(--border-input)] bg-[var(--bg-input)] px-3 py-2 text-xs text-white placeholder:text-[var(--text-muted)] focus:outline-none"
                  />
                  <select
                    value={ledgerCurrencyFilter}
                    onChange={(e) => {
                      setLedgerCurrencyFilter(e.target.value);
                      setLedgerPage(1);
                    }}
                    className="rounded-xl border border-[var(--border-input)] bg-[var(--bg-input)] px-3 py-2 text-xs font-semibold text-white focus:outline-none"
                  >
                    <option value="all" className="bg-[#2a1059] text-white">All Currencies</option>
                    <option value="GC" className="bg-[#2a1059] text-white">GC Only</option>
                    <option value="SC" className="bg-[#2a1059] text-white">SC Only</option>
                  </select>
                  <select
                    value={ledgerPerPage}
                    onChange={(e) => {
                      setLedgerPerPage(Number(e.target.value));
                      setLedgerPage(1);
                    }}
                    className="rounded-xl border border-[var(--border-input)] bg-[var(--bg-input)] px-3 py-2 text-xs font-semibold text-white focus:outline-none"
                  >
                    <option value={10} className="bg-[#2a1059] text-white">10 / page</option>
                    <option value={25} className="bg-[#2a1059] text-white">25 / page</option>
                    <option value={50} className="bg-[#2a1059] text-white">50 / page</option>
                  </select>
                </div>
              </div>

              {pagedLedger.length > 0 ? (
                <>
                  <div className="overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--bg-input)]">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-[var(--border)] bg-black/40 text-[var(--text-muted)]">
                        <tr>
                          <th className="px-4 py-3 font-semibold">ID</th>
                          <th className="px-4 py-3 font-semibold">Date</th>
                          <th className="px-4 py-3 font-semibold">Reason</th>
                          <th className="px-4 py-3 font-semibold">Currency</th>
                          <th className="px-4 py-3 font-semibold">Amount</th>
                          <th className="px-4 py-3 font-semibold">Balance After</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--border)] font-mono">
                        {pagedLedger.map((entry) => (
                          <tr key={entry.id} className="hover:bg-white/[0.02]">
                            <td className="px-4 py-3 text-[var(--text-muted)]">{entry.id}</td>
                            <td className="px-4 py-3 text-[var(--text-body)]">
                              {new Date(entry.createdAt).toLocaleDateString()}
                            </td>
                            <td className="px-4 py-3 text-white capitalize">
                              {entry.reason.replace(/_/g, ' ')}
                            </td>
                            <td className="px-4 py-3">
                              <span
                                className={`rounded px-1.5 py-0.5 font-bold ${
                                  entry.currency === 'SC'
                                    ? 'bg-[var(--success)]/20 text-[var(--success)]'
                                    : 'bg-[var(--accent)]/20 text-[var(--accent)]'
                                }`}
                              >
                                {entry.currency}
                              </span>
                            </td>
                            <td
                              className={`px-4 py-3 font-bold ${
                                entry.amount >= 0 ? 'text-[var(--success)]' : 'text-red-400'
                              }`}
                            >
                              {entry.amount >= 0 ? `+${entry.amount}` : entry.amount}
                            </td>
                            <td className="px-4 py-3 text-white">{entry.balanceAfter}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className="mt-3 flex items-center justify-between text-xs text-[var(--text-muted)]">
                    <span>
                      Page {ledgerPage} of {ledgerTotalPages} ({filteredLedger.length} records)
                    </span>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={ledgerPage <= 1}
                        onClick={() => setLedgerPage((p) => Math.max(1, p - 1))}
                        className="rounded-lg border border-white/15 px-3 py-1.5 font-semibold text-white disabled:opacity-40"
                      >
                        Prev
                      </button>
                      <button
                        type="button"
                        disabled={ledgerPage >= ledgerTotalPages}
                        onClick={() => setLedgerPage((p) => Math.min(ledgerTotalPages, p + 1))}
                        className="rounded-lg border border-white/15 px-3 py-1.5 font-semibold text-white disabled:opacity-40"
                      >
                        Next
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <GlassCard radius={20} className="p-8 text-center text-sm text-[var(--text-muted)]">
                  No ledger transactions recorded yet.
                </GlassCard>
              )}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
