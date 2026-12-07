'use client';

import React, { useEffect, useState, useSyncExternalStore, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import {
  Coins,
  Sparkles,
  Heart,
  LogOut,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  CreditCard,
  ArrowRight,
  Zap,
  Clock,
} from 'lucide-react';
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

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const raw = localStorage.getItem('99_current_user');
    if (!raw && !isLoggedIn) {
      router.replace('/login?next=/account');
    }
  }, [isLoggedIn, router]);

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

  const formatLocalDateTime = (iso?: string) => {
    if (!iso) return '—';
    try {
      return new Intl.DateTimeFormat(undefined, {
        dateStyle: 'medium',
        timeStyle: 'short',
      }).format(new Date(iso));
    } catch {
      return new Date(iso).toLocaleString();
    }
  };

  // Deposit & Transaction History state
  const [creditsPerUsd, setCreditsPerUsd] = useState(1);
  const [paymentMethods, setPaymentMethods] = useState<
    Array<{ code: string; label: string; preset_amounts?: number[]; min_amount?: number; max_amount?: number }>
  >([]);
  const [depositAmount, setDepositAmount] = useState('25');
  const [depositMethod, setDepositMethod] = useState('');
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

  // Verify return token or ?tab=... query param (Vault Deposit)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const tabParam = params.get('tab');
    if (tabParam === 'favorites' || tabParam === 'store' || tabParam === 'redeem' || tabParam === 'history') {
      setActiveTab(tabParam);
    }
    const token = params.get('token');
    if (!token) return;

    setActiveTab('store');
    fetch('/api/uapi/payments/verify-and-credit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token }),
    })
      .then((r) => r.json())
      .then((res) => {
        if (res?.success) {
          if (res.wallet) {
            localStorage.setItem(
              '99s_user_wallet',
              JSON.stringify({
                goldCoins: Number(res.wallet.gold_coins ?? wallet.goldCoins),
                sweepsCoins: Number(res.wallet.sweeps_coins ?? wallet.sweepsCoins),
                sweepsCoinsUnplayed: Number(res.wallet.sweeps_coins_unplayed ?? wallet.sweepsCoinsUnplayed),
                sweepsCoinsRedeemable: Number(res.wallet.sweeps_coins_redeemable ?? wallet.sweepsCoinsRedeemable),
              }),
            );
            window.dispatchEvent(new Event('99s_wallet_updated'));
          } else if (res.creditsLoaded > 0) {
            const nextWallet = {
              ...wallet,
              sweepsCoins: Number((wallet.sweepsCoins + res.creditsLoaded).toFixed(2)),
              sweepsCoinsUnplayed: Number((wallet.sweepsCoinsUnplayed + res.creditsLoaded).toFixed(2)),
            };
            localStorage.setItem('99s_user_wallet', JSON.stringify(nextWallet));
            window.dispatchEvent(new Event('99s_wallet_updated'));
          }
          const msg = `Deposit verified ($${res.amountUsd}). ${res.creditsLoaded} credits added to your Vault!`;
          setDepositNotice({ ok: true, text: msg });
          toast.success(msg);
        } else {
          const msg = res?.message || res?.error || 'Could not verify deposit token.';
          setDepositNotice({ ok: false, text: msg });
          toast.error(msg);
        }
        window.history.replaceState({}, '', '/account?tab=store');
      })
      .catch(() => null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
      const returnUrl = new URL('/account', window.location.origin);
      returnUrl.searchParams.set('tab', 'store');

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

        {/* Tab 2: Deposit to Player Vault */}
        {activeTab === 'store' && (
          <section className="mt-8">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Left: Main Deposit Form */}
              <GlassCard
                radius={24}
                className="border border-[var(--border-strong)] p-6 sm:p-8 lg:col-span-8"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-5">
                  <div>
                    <div className="inline-flex items-center gap-1.5 rounded-full border border-[var(--royale-gold)]/40 bg-[var(--tint-amber-bg)] px-3 py-1 text-[11px] font-extrabold tracking-wider text-[var(--accent)] uppercase">
                      <Zap className="h-3.5 w-3.5" aria-hidden="true" />
                      Instant Vault Funding
                    </div>
                    <h3 className="mt-2 font-['Outfit'] text-2xl font-black text-white sm:text-3xl">
                      Deposit to Your Vault
                    </h3>
                    <p className="mt-1 text-sm text-[var(--text-muted)]">
                      Funds are added to your Player Vault first—transfer into any game anytime.
                    </p>
                  </div>
                  <div className="rounded-2xl border border-white/15 bg-[var(--bg-input)] px-4 py-2.5 text-right">
                    <div className="text-[11px] font-bold text-[var(--text-muted)] uppercase">
                      Exchange Rate
                    </div>
                    <div className="font-mono text-sm font-black text-[var(--accent)]">
                      $1.00 = {creditsPerUsd} Credit{creditsPerUsd === 1 ? '' : 's'}
                    </div>
                  </div>
                </div>

                {depositNotice.text && (
                  <div
                    className={`mt-5 flex items-center gap-3 rounded-2xl p-4 text-sm font-bold ${
                      depositNotice.ok
                        ? 'border border-[var(--tint-green-border)] bg-[var(--tint-green-bg)] text-[var(--success)]'
                        : 'border border-red-500/25 bg-red-500/10 text-[var(--danger-text)]'
                    }`}
                  >
                    {depositNotice.ok ? (
                      <CheckCircle2 className="h-5 w-5 shrink-0" />
                    ) : (
                      <AlertCircle className="h-5 w-5 shrink-0" />
                    )}
                    <span>{depositNotice.text}</span>
                  </div>
                )}

                <form onSubmit={handleUapiDeposit} className="mt-6 space-y-6">
                  {/* Amount + Preset Chips */}
                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <label className="text-xs font-bold tracking-wider text-[var(--text-muted)] uppercase">
                        1. Enter Deposit Amount (USD)
                      </label>
                      <span className="font-mono text-xs font-semibold text-[var(--success)]">
                        You receive {(Number(depositAmount || 0) * creditsPerUsd).toFixed(2)} Vault Credits
                      </span>
                    </div>

                    <div className="mb-3 flex flex-wrap gap-2">
                      {[10, 25, 50, 100, 250].map((preset) => {
                        const isSelected = Number(depositAmount) === preset;
                        return (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => setDepositAmount(String(preset))}
                            className={`rounded-xl border px-4 py-2 font-mono text-sm font-extrabold transition-all ${
                              isSelected
                                ? 'border-[var(--accent)] bg-[var(--accent)] text-[#1b0d00] shadow-[0_0_16px_rgba(255,210,63,0.35)]'
                                : 'border-white/15 bg-[var(--bg-input)] text-white hover:border-[var(--border-strong)] hover:bg-white/10'
                            }`}
                          >
                            ${preset}
                          </button>
                        );
                      })}
                    </div>

                    <div className="relative flex items-center rounded-2xl border border-[var(--border-input)] bg-[var(--bg-input)] px-4 py-3 focus-within:ring-2 focus-within:ring-[var(--primary)]">
                      <span className="mr-2 font-mono text-xl font-black text-[var(--accent)]">
                        $
                      </span>
                      <input
                        type="number"
                        min="1"
                        step="1"
                        value={depositAmount}
                        onChange={(e) => setDepositAmount(e.target.value)}
                        placeholder="25"
                        className="w-full bg-transparent font-mono text-xl font-black text-white outline-none placeholder:text-white/30"
                      />
                      <span className="ml-2 rounded-lg bg-white/10 px-2.5 py-1 font-mono text-xs font-bold text-[var(--text-muted)]">
                        USD
                      </span>
                    </div>
                  </div>

                  {/* Payment Method Cards */}
                  <div>
                    <label className="mb-2.5 block text-xs font-bold tracking-wider text-[var(--text-muted)] uppercase">
                      2. Select Payment Method
                    </label>
                    {paymentMethods.length > 0 ? (
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        {paymentMethods.map((m) => {
                          const active = depositMethod === m.code;
                          return (
                            <button
                              key={m.code}
                              type="button"
                              onClick={() => setDepositMethod(m.code)}
                              className={`flex items-center justify-between rounded-2xl border p-4 text-left transition-all ${
                                active
                                  ? 'border-[var(--accent)] bg-[var(--primary)]/20 shadow-[0_0_20px_rgba(123,47,247,0.3)]'
                                  : 'border-white/15 bg-[var(--bg-input)] hover:border-white/30'
                              }`}
                            >
                              <div className="flex items-center gap-3">
                                <span
                                  className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                                    active
                                      ? 'bg-[var(--accent)] text-[#1b0d00]'
                                      : 'bg-white/10 text-white'
                                  }`}
                                >
                                  <CreditCard className="h-4 w-4" aria-hidden="true" />
                                </span>
                                <div>
                                  <div className="font-['Outfit'] text-sm font-extrabold text-white">
                                    {m.label}
                                  </div>
                                  <div className="font-mono text-[11px] text-[var(--text-muted)]">
                                    Min ${m.min_amount ?? 5} • Instant
                                  </div>
                                </div>
                              </div>
                              <span
                                className={`h-4 w-4 rounded-full border-2 ${
                                  active
                                    ? 'border-[var(--accent)] bg-[var(--accent)]'
                                    : 'border-white/30'
                                }`}
                              />
                            </button>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="rounded-2xl border border-white/15 bg-[var(--bg-input)] p-4 text-sm text-[var(--text-muted)]">
                        No payment methods are currently enabled.
                      </div>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={isDepositing || paymentMethods.length === 0}
                    className="royale-btn-gold w-full justify-center py-4 text-base font-black disabled:opacity-50"
                  >
                    {isDepositing
                      ? 'Redirecting to Checkout...'
                      : `Deposit $${Number(depositAmount || 0).toFixed(2)} to Vault`}
                    {!isDepositing && <ArrowRight className="h-5 w-5" aria-hidden="true" />}
                  </button>
                </form>
              </GlassCard>

              {/* Right: Live Vault Summary */}
              <GlassCard
                radius={24}
                className="flex flex-col justify-between border border-[var(--border)] p-6 sm:p-7 lg:col-span-4"
              >
                <div>
                  <h4 className="font-['Outfit'] text-lg font-extrabold text-white">
                    Vault Deposit Summary
                  </h4>
                  <p className="mt-1 text-xs text-[var(--text-muted)]">
                    Review your transaction before proceeding.
                  </p>

                  <div className="mt-5 space-y-3 rounded-2xl border border-white/10 bg-[var(--bg-input)] p-4 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-[var(--text-muted)]">Deposit Amount</span>
                      <span className="font-mono font-bold text-white">
                        ${Number(depositAmount || 0).toFixed(2)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[var(--text-muted)]">Vault Credits</span>
                      <span className="font-mono font-extrabold text-[var(--success)]">
                        +{(Number(depositAmount || 0) * creditsPerUsd).toFixed(2)} SC
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[var(--text-muted)]">Destination</span>
                      <span className="font-semibold text-white">Player Vault</span>
                    </div>
                    <div className="flex items-center justify-between border-t border-white/10 pt-3">
                      <span className="text-[var(--text-muted)]">Processing</span>
                      <span className="font-semibold text-[var(--accent)]">Instant</span>
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex items-start gap-3 rounded-2xl border border-[var(--success)]/25 bg-[var(--success)]/10 p-4 text-xs text-[var(--text-body)]">
                  <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[var(--success)]" />
                  <div>
                    <strong className="text-white">256-Bit Encrypted Checkout</strong>
                    <p className="mt-0.5 text-[var(--text-muted)]">
                      After depositing to your Vault, open any game page to Credit In or Credit Out.
                    </p>
                  </div>
                </div>
              </GlassCard>
            </div>
          </section>
        )}

        {/* Tab 3: Redeem Cash Prizes */}
        {activeTab === 'redeem' && (
          <section className="mt-8">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Left: Redemption Form */}
              <GlassCard
                radius={24}
                className="border border-[var(--border-strong)] p-6 sm:p-8 lg:col-span-8"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-5">
                  <div>
                    <div className="inline-flex items-center gap-1.5 rounded-full border border-[var(--success)]/40 bg-[var(--success)]/15 px-3 py-1 text-[11px] font-extrabold tracking-wider text-[var(--success)] uppercase">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      Under 24h Processing
                    </div>
                    <h3 className="mt-2 font-['Outfit'] text-2xl font-black text-white sm:text-3xl">
                      Redeem Sweeps Coins
                    </h3>
                    <p className="mt-1 text-sm text-[var(--text-muted)]">
                      1.00 SC = $1.00 USD • Minimum 20.00 SC • 1x playthrough required.
                    </p>
                  </div>
                  <div className="rounded-2xl border border-white/15 bg-[var(--bg-input)] px-4 py-2.5 text-right">
                    <div className="text-[11px] font-bold text-[var(--text-muted)] uppercase">
                      Redeemable
                    </div>
                    <div className="font-mono text-sm font-black text-[var(--success)]">
                      {wallet.sweepsCoinsRedeemable.toFixed(2)} SC
                    </div>
                  </div>
                </div>

                {redeemStatus.message && (
                  <div
                    className={`mt-5 flex items-center gap-3 rounded-2xl p-4 text-sm font-bold ${
                      redeemStatus.success
                        ? 'border border-[var(--tint-green-border)] bg-[var(--tint-green-bg)] text-[var(--success)]'
                        : 'border border-red-500/25 bg-red-500/10 text-[var(--danger-text)]'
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

                <form onSubmit={handleRedemptionSubmit} className="mt-6 space-y-6">
                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <label className="text-xs font-bold tracking-wider text-[var(--text-muted)] uppercase">
                        1. Redemption Amount (SC)
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          setRedeemAmount(String(Math.max(20, Math.floor(wallet.sweepsCoinsRedeemable))))
                        }
                        className="font-mono text-xs font-bold text-[var(--accent)] hover:underline"
                      >
                        Use Max ({wallet.sweepsCoinsRedeemable.toFixed(2)} SC)
                      </button>
                    </div>
                    <div className="relative flex items-center rounded-2xl border border-[var(--border-input)] bg-[var(--bg-input)] px-4 py-3 focus-within:ring-2 focus-within:ring-[var(--primary)]">
                      <input
                        type="number"
                        min="20"
                        step="1"
                        value={redeemAmount}
                        onChange={(e) => setRedeemAmount(e.target.value)}
                        className="w-full bg-transparent font-mono text-xl font-black text-white outline-none"
                      />
                      <span className="ml-2 rounded-lg bg-[var(--success)]/20 px-2.5 py-1 font-mono text-xs font-bold text-[var(--success)]">
                        = ${Number(redeemAmount || 0).toFixed(2)} USD
                      </span>
                    </div>
                  </div>

                  <div>
                    <label className="mb-2.5 block text-xs font-bold tracking-wider text-[var(--text-muted)] uppercase">
                      2. Payout Method
                    </label>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {(
                        [
                          { id: 'cash_app', label: 'Cash App', sub: '$Cashtag instant' },
                          { id: 'crypto_usdt', label: 'USDT (TRC-20 / ERC-20)', sub: 'Stablecoin' },
                          { id: 'crypto_btc', label: 'Bitcoin (BTC)', sub: 'On-chain payout' },
                          { id: 'bank_transfer', label: 'ACH Bank Transfer', sub: 'Direct deposit' },
                        ] as const
                      ).map((opt) => {
                        const active = redeemMethod === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setRedeemMethod(opt.id)}
                            className={`flex items-center justify-between rounded-2xl border p-4 text-left transition-all ${
                              active
                                ? 'border-[var(--success)] bg-[var(--success)]/15 shadow-[0_0_20px_rgba(62,240,168,0.2)]'
                                : 'border-white/15 bg-[var(--bg-input)] hover:border-white/30'
                            }`}
                          >
                            <div>
                              <div className="font-['Outfit'] text-sm font-extrabold text-white">
                                {opt.label}
                              </div>
                              <div className="text-[11px] text-[var(--text-muted)]">{opt.sub}</div>
                            </div>
                            <span
                              className={`h-4 w-4 rounded-full border-2 ${
                                active
                                  ? 'border-[var(--success)] bg-[var(--success)]'
                                  : 'border-white/30'
                              }`}
                            />
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-xs font-bold tracking-wider text-[var(--text-muted)] uppercase">
                      3. Destination Account / Address
                    </label>
                    <input
                      type="text"
                      required
                      placeholder={
                        redeemMethod === 'cash_app'
                          ? '$YourCashtag'
                          : redeemMethod.startsWith('crypto')
                            ? 'Paste your wallet address'
                            : 'Routing & Account Number'
                      }
                      value={redeemDestination}
                      onChange={(e) => setRedeemDestination(e.target.value)}
                      className="w-full rounded-2xl border border-[var(--border-input)] bg-[var(--bg-input)] px-4 py-3.5 font-mono text-sm font-semibold text-white placeholder:text-white/40 focus:ring-2 focus:ring-[var(--primary)] focus:outline-none"
                    />
                  </div>

                  <Button
                    type="submit"
                    variant="success-green"
                    size="lg"
                    className="w-full justify-center py-4 text-base font-black"
                  >
                    Submit Redemption Request
                  </Button>
                </form>
              </GlassCard>

              {/* Right: Payout Summary */}
              <GlassCard
                radius={24}
                className="flex flex-col justify-between border border-[var(--border)] p-6 sm:p-7 lg:col-span-4"
              >
                <div>
                  <h4 className="font-['Outfit'] text-lg font-extrabold text-white">
                    Redemption Summary
                  </h4>
                  <p className="mt-1 text-xs text-[var(--text-muted)]">
                    Zero platform fees on verified prize redemptions.
                  </p>

                  <div className="mt-5 space-y-3 rounded-2xl border border-white/10 bg-[var(--bg-input)] p-4 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-[var(--text-muted)]">Redeeming</span>
                      <span className="font-mono font-bold text-white">
                        {Number(redeemAmount || 0).toFixed(2)} SC
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[var(--text-muted)]">Payout Value</span>
                      <span className="font-mono font-extrabold text-[var(--success)]">
                        ${Number(redeemAmount || 0).toFixed(2)} USD
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[var(--text-muted)]">Platform Fee</span>
                      <span className="font-mono font-bold text-white">$0.00</span>
                    </div>
                    <div className="flex items-center justify-between border-t border-white/10 pt-3">
                      <span className="text-[var(--text-muted)]">Estimated Arrival</span>
                      <span className="font-semibold text-[var(--accent)]">Under 24h</span>
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex items-start gap-3 rounded-2xl border border-white/15 bg-white/[0.04] p-4 text-xs text-[var(--text-body)]">
                  <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent)]" />
                  <div>
                    <strong className="text-white">1x Playthrough Policy</strong>
                    <p className="mt-0.5 text-[var(--text-muted)]">
                      Only Sweeps Coins won through gameplay are eligible for prize redemption.
                    </p>
                  </div>
                </div>
              </GlassCard>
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
                                {formatLocalDateTime(tx.created_at)}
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
                              {formatLocalDateTime(entry.createdAt)}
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
