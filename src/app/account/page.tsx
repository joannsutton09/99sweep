'use client';

import React, { useEffect, useState, useSyncExternalStore, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Coins, Heart, CheckCircle2, AlertCircle, ShieldCheck, X } from 'lucide-react';
import { GlassCard } from '@/components/ui/glass-card';
import { Button } from '@/components/ui/button';
import { Pill } from '@/components/ui/pill';
import { toast } from '@/components/ui/toast';
import { GameCard } from '@/components/game/game-card';
import { useAuth } from '@/lib/auth-client';
import { useSiteSettings } from '@/lib/use-site-settings';
import { gamesCatalogue } from '@/content/games-data';
import {
  requestWithdrawal,
  COIN_PACKAGES,
  type CoinPackage,
  WalletState,
  LedgerEntry,
  getActiveLocalUserId,
  getWalletKey,
  getLedgerKey,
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
    return localStorage.getItem(`99_favorites_${getActiveLocalUserId()}`) || '[]';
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
      localStorage.getItem(getWalletKey()) ||
      '{"goldCoins":500,"sweepsCoins":5,"sweepsCoinsUnplayed":5,"sweepsCoinsRedeemable":0}'
    );
  } catch {
    return '{"goldCoins":500,"sweepsCoins":5,"sweepsCoinsUnplayed":5,"sweepsCoinsRedeemable":0}';
  }
};

const getLedgerSnapshot = () => {
  if (typeof window === 'undefined') return '[]';
  try {
    return localStorage.getItem(getLedgerKey()) || '[]';
  } catch {
    return '[]';
  }
};

const getServerSnapshot = () => '[]';
const getServerWalletSnapshot = () =>
  '{"goldCoins":500,"sweepsCoins":5,"sweepsCoinsUnplayed":5,"sweepsCoinsRedeemable":0}';

export default function AccountPage() {
  const router = useRouter();
  const { user, isLoggedIn, isLoading, isSupabaseEnabled } = useAuth();
  const siteSettings = useSiteSettings();

  useEffect(() => {
    if (!isLoading && !isLoggedIn) {
      router.replace('/login?next=/account');
    } else if (!isLoading && (user?.role === 'admin' || user?.role === 'staff')) {
      router.replace('/admin');
    }
  }, [isLoading, isLoggedIn, user, router]);
  const [dbFavoriteSlugs, setDbFavoriteSlugs] = useState<string[] | null>(null);
  const [dbWallet, setDbWallet] = useState<WalletState | null>(null);
  const [dbLedger, setDbLedger] = useState<LedgerEntry[] | null>(null);
  const [dbRedemptions, setDbRedemptions] = useState<
    Array<{
      id: string;
      amount_sc: number;
      method: string;
      destination_account: string;
      status: string;
      created_at: string;
    }>
  >([]);
  const [dailyLimitUsd, setDailyLimitUsd] = useState('');
  const [sessionLimitMin, setSessionLimitMin] = useState('');
  const [limitsMsg, setLimitsMsg] = useState<string | null>(null);
  const [depositModalOpen, setDepositModalOpen] = useState(false);
  const [customDepositAmount, setCustomDepositAmount] = useState('10');
  const [depositError, setDepositError] = useState<string | null>(null);
  const [redeemModalOpen, setRedeemModalOpen] = useState(false);

  useEffect(() => {
    if (!isSupabaseEnabled || !isLoggedIn) return;
    let cancelled = false;
    fetch('/api/favorites')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { configured?: boolean; slugs?: string[] } | null) => {
        if (!cancelled && data?.configured && Array.isArray(data.slugs)) {
          setDbFavoriteSlugs(data.slugs);
        }
      })
      .catch(() => {});

    fetch('/api/wallet')
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            configured?: boolean;
            goldCoins?: number;
            sweepsCoins?: number;
            sweepsCoinsUnplayed?: number;
            sweepsCoinsRedeemable?: number;
            ledger?: LedgerEntry[];
          } | null,
        ) => {
          if (!cancelled && data?.configured) {
            setDbWallet({
              goldCoins: data.goldCoins ?? 500,
              sweepsCoins: data.sweepsCoins ?? 5,
              sweepsCoinsUnplayed: data.sweepsCoinsUnplayed ?? 5,
              sweepsCoinsRedeemable: data.sweepsCoinsRedeemable ?? 0,
            });
            if (Array.isArray(data.ledger)) {
              setDbLedger(data.ledger);
            }
          }
        },
      )
      .catch(() => {});

    fetch('/api/redeem')
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            redemptions?: Array<{
              id: string;
              amount_sc: number;
              method: string;
              destination_account: string;
              status: string;
              created_at: string;
            }>;
          } | null,
        ) => {
          if (!cancelled && Array.isArray(data?.redemptions)) {
            setDbRedemptions(data.redemptions);
          }
        },
      )
      .catch(() => {});

    fetch('/api/responsible-gaming')
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            limits?: { daily_purchase_limit_usd?: number | null; session_time_limit_minutes?: number | null } | null;
          } | null,
        ) => {
          if (!cancelled && data?.limits) {
            if (data.limits.daily_purchase_limit_usd != null) {
              setDailyLimitUsd(String(data.limits.daily_purchase_limit_usd));
            }
            if (data.limits.session_time_limit_minutes != null) {
              setSessionLimitMin(String(data.limits.session_time_limit_minutes));
            }
          }
        },
      )
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [isSupabaseEnabled, isLoggedIn]);

  const walletRaw = useSyncExternalStore(
    subscribeStore,
    getWalletSnapshot,
    getServerWalletSnapshot,
  );
  const localWallet: WalletState = useMemo(() => {
    try {
      return JSON.parse(walletRaw);
    } catch {
      return { goldCoins: 500, sweepsCoins: 5, sweepsCoinsUnplayed: 5, sweepsCoinsRedeemable: 0 };
    }
  }, [walletRaw]);

  const ledgerRaw = useSyncExternalStore(subscribeStore, getLedgerSnapshot, getServerSnapshot);
  const localLedger: LedgerEntry[] = useMemo(() => {
    try {
      return JSON.parse(ledgerRaw);
    } catch {
      return [];
    }
  }, [ledgerRaw]);

  const [activeTab, setActiveTab] = useState<'favorites' | 'store' | 'history' | 'limits'>(
    'favorites',
  );
  const [historyFilter, setHistoryFilter] = useState<
    'all' | 'deposits' | 'transfers' | 'withdrawals' | 'bonuses'
  >('all');

  const [plans, setPlans] = useState<CoinPackage[]>(COIN_PACKAGES);
  const [tableSearch, setTableSearch] = useState('');
  const [tablePage, setTablePage] = useState(1);
  const [tablePerPage, setTablePerPage] = useState(10);

  useEffect(() => {
    fetch('/api/purchase')
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { packages?: CoinPackage[] } | null) => {
        if (d?.packages?.length) setPlans(d.packages);
      })
      .catch(() => {});
  }, []);

  // Redemption form state (Min 10, Max 300)
  const [redeemAmount, setRedeemAmount] = useState('10');
  const [redeemMethod, setRedeemMethod] = useState<
    'cash_app' | 'chime' | 'paypal' | 'zelle' | 'venmo' | 'crypto_usdt' | 'crypto_btc' | 'bank_transfer'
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

  const wallet = isSupabaseEnabled && isLoggedIn && dbWallet ? dbWallet : localWallet;
  const ledger = isSupabaseEnabled && isLoggedIn && dbLedger ? dbLedger : localLedger;

  const activeFavoriteSlugs =
    isSupabaseEnabled && isLoggedIn && dbFavoriteSlugs ? dbFavoriteSlugs : favoriteSlugs;
  const favoriteGames = gamesCatalogue.filter((game) => activeFavoriteSlugs.includes(game.slug));

  const handleRedemptionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRedeemStatus({});

    const amt = parseFloat(redeemAmount);
    if (
      !Number.isFinite(amt) ||
      amt < siteSettings.minWithdrawCredits ||
      amt > siteSettings.maxWithdrawCredits
    ) {
      const msg = `Withdrawal amount must be between ${siteSettings.minWithdrawCredits} and ${siteSettings.maxWithdrawCredits} Credits.`;
      setRedeemStatus({ success: false, message: msg });
      toast.error(msg);
      return;
    }

    if (isSupabaseEnabled && isLoggedIn) {
      const res = await fetch('/api/redeem', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amountSC: amt,
          method: redeemMethod,
          destinationAccount: redeemDestination,
        }),
      }).then((r) => r.json().catch(() => null));

      if (res?.success) {
        setDbWallet((prev) =>
          prev
            ? {
                ...prev,
                sweepsCoins: Math.max(0, prev.sweepsCoins - amt),
                sweepsCoinsRedeemable: Math.max(0, prev.sweepsCoinsRedeemable - amt),
              }
            : prev,
        );
        setRedeemStatus({
          success: true,
          message: `Withdrawal requested (ID: ${res.redemptionId}). Amount reserved for payout.`,
        });
        toast.success('Withdrawal request submitted! Amount reserved for payout.');
        setRedeemDestination('');
      } else {
        const errMsg = res?.error || 'Failed to submit withdrawal.';
        setRedeemStatus({
          success: false,
          message: errMsg,
        });
        toast.error(errMsg);
      }
      return;
    }

    const res = requestWithdrawal(amt, redeemMethod, redeemDestination);
    if (res.success) {
      setRedeemStatus({
        success: true,
        message: `Withdrawal requested (ID: ${res.redemptionId}). Amount reserved for payout.`,
      });
      toast.success('Withdrawal request submitted! Amount reserved for payout.');
      setRedeemDestination('');
    } else {
      const errMsg = res.error || 'Failed to submit withdrawal.';
      setRedeemStatus({
        success: false,
        message: errMsg,
      });
      toast.error(errMsg);
    }
  };

  if (isLoading || !isLoggedIn || !user) {
    return (
      <div className="mx-auto max-w-md px-6 py-24 text-center">
        <GlassCard className="p-8">
          <h1 className="font-['Outfit'] text-2xl font-black text-white">
            {isLoading ? 'Loading Account...' : 'Sign In Required'}
          </h1>
          <p className="mt-2 text-sm text-[var(--text-body)]">
            {isLoading
              ? 'Verifying your player session.'
              : 'Please sign in to access your wallet, game accounts, and transactions.'}
          </p>
          {!isLoading && (
            <Button href="/login?next=/account" variant="primary-gradient" size="md" className="mt-5">
              Sign In
            </Button>
          )}
        </GlassCard>
      </div>
    );
  }

  return (
    <div className="pb-24">
      <div className="mx-auto max-w-[1140px] px-6">
        {/* Header Bar */}
        <div className="flex flex-col items-start justify-between gap-4 border-b border-[var(--border)] pt-4 pb-8 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <Pill tint="purple">PLAYER ACCOUNT</Pill>
              <Pill tint="green" hasDot dotColor="green">
                Active Session
              </Pill>
            </div>
            <h1 className="mt-2 font-['Outfit'] text-3xl font-black text-[var(--text-heading)] sm:text-4xl">
              Welcome, {user.fullName}
            </h1>
            <p className="mt-1 font-['Inter'] text-sm text-[var(--text-body)]">
              {user.email} • Member since {new Date(user.createdAt).toLocaleString()}
            </p>
          </div>
        </div>

        {/* Unified Credits Wallet + Freeplay + Affiliate */}
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <GlassCard
            radius={24}
            className="flex flex-col justify-between border border-[var(--border)] p-6 sm:p-7"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="font-['Inter'] text-xs font-bold tracking-wider text-[var(--text-muted)] uppercase">
                  Credits Wallet
                </span>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--gold)]/30 bg-[var(--gold)]/15 text-[var(--gold)]">
                  <Coins className="h-5 w-5" />
                </div>
              </div>
              <div className="mt-4 font-['Outfit'] text-3xl font-black text-white sm:text-4xl">
                {wallet.sweepsCoins.toFixed(2)}{' '}
                <span className="text-sm font-semibold text-[var(--gold)]">Credits</span>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-[var(--text-muted)]">
                <span>
                  Playable Credits:{' '}
                  <strong className="text-white">{wallet.sweepsCoins.toFixed(2)}</strong>
                </span>
                <span>
                  Redeemable Credits:{' '}
                  <strong className="text-[var(--success)]">
                    {wallet.sweepsCoinsRedeemable.toFixed(2)}
                  </strong>
                </span>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2">
              <Button
                onClick={() => {
                  setDepositError(null);
                  setDepositModalOpen(true);
                }}
                variant="primary-solid"
                size="sm"
                className="w-full justify-center"
              >
                Add Credits
              </Button>
              <Button
                onClick={() => {
                  setRedeemStatus({});
                  setRedeemModalOpen(true);
                }}
                variant="success-green"
                size="sm"
                className="w-full justify-center"
              >
                Redeem Credits
              </Button>
            </div>
          </GlassCard>

          {/* Daily Freeplay Spin */}
          <GlassCard
            radius={24}
            className="flex flex-col justify-between border border-[var(--border)] p-6 sm:p-7"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="font-['Inter'] text-xs font-bold tracking-wider text-[var(--text-muted)] uppercase">
                  Daily Freeplay Spin
                </span>
                <Pill tint="amber" size="sm">
                  ACTIVE
                </Pill>
              </div>
              <div className="mt-3 font-['Outfit'] text-xl font-bold text-white">
                {siteSettings.spinCardTitle}
              </div>
              <p className="mt-1 font-['Inter'] text-xs text-[var(--text-body)]">
                {siteSettings.spinCardSubtitle}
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

          {/* Affiliate Program Card */}
          <GlassCard
            radius={24}
            className="flex flex-col justify-between border border-[var(--border)] p-6 sm:p-7"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="font-['Inter'] text-xs font-bold tracking-wider text-[var(--text-muted)] uppercase">
                  Affiliate Program
                </span>
                <Pill tint="green" size="sm">
                  ${siteSettings.referrerBonus.toFixed(0)} BONUS
                </Pill>
              </div>
              <div className="mt-3 font-['Outfit'] text-xl font-bold text-white">
                {siteSettings.affiliateCardTitle}
              </div>
              <p className="mt-1 font-['Inter'] text-xs text-[var(--text-body)]">
                {siteSettings.affiliateCardSubtitle}
              </p>
            </div>

            <Button
              href="/affiliates"
              variant="secondary-outline"
              size="sm"
              className="mt-4 w-full justify-center"
            >
              {user.isAffiliate ? 'Open Affiliate Dashboard' : 'Join Affiliate Program'}
            </Button>
          </GlassCard>
        </div>

        {/* Navigation Tabs */}
        <div className="mt-10 flex flex-wrap gap-6 border-b border-[var(--border)]">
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
            Add Credits Plans
          </button>
          <button
            onClick={() => setActiveTab('limits')}
            className={`pb-3 font-['Inter'] text-sm font-semibold transition-all ${
              activeTab === 'limits'
                ? 'border-b-2 border-[var(--primary)] text-white'
                : 'text-[var(--text-muted)] hover:text-white'
            }`}
          >
            Responsible Gaming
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

        {/* Tab 1c: Responsible Gaming Limits */}
        {activeTab === 'limits' && (
          <section className="mt-8 max-w-xl">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-[var(--success)]" />
              <h3 className="font-['Outfit'] text-2xl font-black text-white">
                Responsible Gaming Limits
              </h3>
            </div>
            <p className="mt-1 text-sm text-[var(--text-muted)]">
              Set optional daily purchase and session time limits for your account.
            </p>
            {limitsMsg && (
              <div className="mt-4 rounded-xl border border-[var(--success)]/30 bg-[var(--success)]/10 px-4 py-3 text-xs font-bold text-[var(--success)]">
                {limitsMsg}
              </div>
            )}
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setLimitsMsg(null);
                const res = await fetch('/api/responsible-gaming', {
                  method: 'PUT',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    dailyPurchaseLimitUsd: dailyLimitUsd ? Number(dailyLimitUsd) : null,
                    sessionTimeLimitMinutes: sessionLimitMin ? Number(sessionLimitMin) : null,
                  }),
                });
                if (res.ok) {
                  setLimitsMsg('Responsible gaming limits saved.');
                }
              }}
              className="mt-5 space-y-4"
            >
              <div>
                <label className="mb-1 block text-xs font-bold text-[var(--text-muted)] uppercase">
                  Daily Purchase Limit (USD)
                </label>
                <input
                  type="number"
                  min={0}
                  step="1"
                  placeholder="e.g. 50"
                  value={dailyLimitUsd}
                  onChange={(e) => setDailyLimitUsd(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-input)] px-4 py-3 text-sm text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[var(--text-muted)] uppercase">
                  Session Time Limit (Minutes)
                </label>
                <input
                  type="number"
                  min={5}
                  max={1440}
                  step="5"
                  placeholder="e.g. 60"
                  value={sessionLimitMin}
                  onChange={(e) => setSessionLimitMin(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-input)] px-4 py-3 text-sm text-white"
                />
              </div>
              <Button type="submit" variant="primary-gradient" size="md">
                Save Limits
              </Button>
            </form>
          </section>
        )}

        {/* Tab 2: Add Credits (Dynamic Deposit Plans -> Checkout) */}
        {activeTab === 'store' && (
          <section className="mt-8">
            <div className="mb-6">
              <h3 className="font-['Outfit'] text-2xl font-black text-white">
                Add Credits Plans
              </h3>
              <p className="text-sm text-[var(--text-muted)]">
                Select a plan to proceed to the Payment Gateway checkout and receive your deposit
                credits plus bonus credits.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {plans.map((pkg) => {
                const depCredits = pkg.depositCredits ?? Math.ceil(pkg.priceUsd);
                const bonCredits = pkg.bonusCredits ?? pkg.freeSweepsCoins;
                return (
                  <GlassCard
                    key={pkg.id}
                    radius={20}
                    className={`flex flex-col justify-between border p-6 ${
                      pkg.isPopular
                        ? 'border-[var(--primary)] bg-[var(--primary)]/5'
                        : 'border-[var(--border)]'
                    }`}
                  >
                    <div>
                      {pkg.badge && (
                        <span className="mb-3 inline-block rounded-full bg-[var(--accent)] px-3 py-1 font-['Outfit'] text-xs font-black text-black uppercase">
                          {pkg.badge}
                        </span>
                      )}
                      <h4 className="font-['Outfit'] text-xl font-bold text-white">{pkg.name}</h4>
                      <div className="mt-3 font-['Outfit'] text-3xl font-black text-white">
                        ${pkg.priceUsd.toFixed(2)}
                      </div>
                      <div className="mt-4 space-y-2 text-sm">
                        <div className="flex items-center justify-between text-white">
                          <span>Deposit Credits:</span>
                          <strong className="font-mono text-[var(--accent)]">
                            {depCredits} Credits
                          </strong>
                        </div>
                        <div className="flex items-center justify-between text-white">
                          <span>Bonus Credits:</span>
                          <strong className="font-mono text-[var(--success)]">
                            +{bonCredits} Bonus Credits
                          </strong>
                        </div>
                      </div>
                    </div>

                    <Button
                      href={`/checkout?packageId=${encodeURIComponent(pkg.id)}`}
                      variant="primary-gradient"
                      size="md"
                      className="mt-6 w-full justify-center"
                    >
                      Buy Plan (${pkg.priceUsd.toFixed(2)})
                    </Button>
                  </GlassCard>
                );
              })}
            </div>
          </section>
        )}

        {/* Tab 4: Complete Transaction & Ledger History */}
        {activeTab === 'history' && (
          <section className="mt-8">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-['Outfit'] text-2xl font-black text-white">
                Complete Transaction History
              </h3>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <input
                  type="text"
                  placeholder="Search ID, type, reference..."
                  value={tableSearch}
                  onChange={(e) => {
                    setTableSearch(e.target.value);
                    setTablePage(1);
                  }}
                  className="rounded-xl border border-[var(--border)] bg-[var(--bg-input)] px-3 py-1.5 text-white"
                />
                <select
                  value={tablePerPage}
                  onChange={(e) => {
                    setTablePerPage(Number(e.target.value));
                    setTablePage(1);
                  }}
                  className="rounded-xl border border-[var(--border)] bg-[var(--bg-input)] px-2 py-1.5 text-white"
                >
                  <option value={5}>5 / page</option>
                  <option value={10}>10 / page</option>
                  <option value={20}>20 / page</option>
                  <option value={50}>50 / page</option>
                </select>
                {(
                  [
                    ['all', 'All'],
                    ['deposits', 'Deposits'],
                    ['transfers', 'Wallet ↔ Game'],
                    ['withdrawals', 'Withdrawals'],
                    ['bonuses', 'Bonuses & Spins'],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setHistoryFilter(key);
                      setTablePage(1);
                    }}
                    className={`rounded-full border px-3 py-1 font-bold ${
                      historyFilter === key
                        ? 'border-[var(--primary)] bg-[var(--primary)]/20 text-white'
                        : 'border-[var(--border)] bg-[var(--bg-input)] text-[var(--text-muted)]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
            {(() => {
              const q = tableSearch.trim().toLowerCase();
              const filteredLedger = ledger.filter((entry) => {
                if (q && !`${entry.id} ${entry.reason} ${entry.referenceId || ''}`.toLowerCase().includes(q)) {
                  return false;
                }
                if (historyFilter === 'all') return true;
                if (historyFilter === 'deposits') {
                  return entry.reason === 'payment_deposit' || entry.reason === 'coin_purchase';
                }
                if (historyFilter === 'transfers') {
                  return entry.reason === 'wallet_to_game' || entry.reason === 'game_to_wallet';
                }
                if (historyFilter === 'withdrawals') {
                  return (
                    entry.reason === 'redemption_request' || entry.reason === 'redemption_refund'
                  );
                }
                return (
                  entry.reason === 'welcome_bonus' ||
                  entry.reason === 'daily_spin' ||
                  entry.reason === 'free_sc_bonus' ||
                  entry.reason === 'referral_bonus'
                );
              });
              const totalPages = Math.max(1, Math.ceil(filteredLedger.length / tablePerPage));
              const safePage = Math.min(tablePage, totalPages);
              const slicedLedger = filteredLedger.slice(
                (safePage - 1) * tablePerPage,
                safePage * tablePerPage,
              );
              return slicedLedger.length > 0 ? (
                <>
                  <div className="overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--bg-input)]">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-[var(--border)] bg-black/40 text-[var(--text-muted)]">
                        <tr>
                          <th className="px-4 py-3 font-semibold">ID</th>
                          <th className="px-4 py-3 font-semibold">Date</th>
                          <th className="px-4 py-3 font-semibold">Type</th>
                          <th className="px-4 py-3 font-semibold">Game / Reference</th>
                          <th className="px-4 py-3 font-semibold">Amount</th>
                          <th className="px-4 py-3 font-semibold">Balance After</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--border)] font-mono">
                        {slicedLedger.map((entry) => (
                          <tr key={entry.id} className="hover:bg-white/[0.02]">
                            <td className="px-4 py-3 text-[var(--text-muted)]">{entry.id}</td>
                            <td className="px-4 py-3 text-[var(--text-body)]">
                              {new Date(entry.createdAt).toLocaleString()}
                            </td>
                            <td className="px-4 py-3 text-white capitalize">
                              {entry.reason.replace(/_/g, ' ')}
                            </td>
                            <td className="px-4 py-3 text-[var(--text-muted)]">
                              {entry.referenceId || '—'}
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
                  {totalPages > 1 && (
                    <div className="mt-4 flex items-center justify-between text-xs text-[var(--text-body)]">
                      <span>
                        Showing {slicedLedger.length} of {filteredLedger.length} records
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={safePage <= 1}
                          onClick={() => setTablePage((p) => Math.max(1, p - 1))}
                          className="rounded-lg border border-[var(--border)] px-3 py-1 font-bold text-white disabled:opacity-40"
                        >
                          Prev
                        </button>
                        <span>
                          {safePage} / {totalPages}
                        </span>
                        <button
                          type="button"
                          disabled={safePage >= totalPages}
                          onClick={() => setTablePage((p) => Math.min(totalPages, p + 1))}
                          className="rounded-lg border border-[var(--border)] px-3 py-1 font-bold text-white disabled:opacity-40"
                        >
                          Next
                        </button>
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <GlassCard radius={20} className="p-8 text-center text-sm text-[var(--text-muted)]">
                  No matching transactions recorded yet.
                </GlassCard>
              );
            })()}

            {dbRedemptions.length > 0 && (
              <div className="mt-8">
                <h4 className="mb-3 font-['Outfit'] text-lg font-bold text-white">
                  Withdrawal Requests Status
                </h4>
                <div className="overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--bg-input)]">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-[var(--border)] bg-black/40 text-[var(--text-muted)]">
                      <tr>
                        <th className="px-4 py-3">Date &amp; Time</th>
                        <th className="px-4 py-3">Method &amp; Account</th>
                        <th className="px-4 py-3">Amount</th>
                        <th className="px-4 py-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border)] font-mono">
                      {dbRedemptions.map((r) => (
                        <tr key={r.id}>
                          <td className="px-4 py-3 text-[var(--text-body)]">
                            {new Date(r.created_at).toLocaleString()}
                          </td>
                          <td className="px-4 py-3 text-white">
                            {r.method} • {r.destination_account}
                          </td>
                          <td className="px-4 py-3 font-bold text-[var(--accent)]">
                            {Number(r.amount_sc).toFixed(2)} Credits
                          </td>
                          <td className="px-4 py-3 font-bold uppercase text-[var(--success)]">
                            {r.status}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </section>
        )}
      </div>

      {/* Smooth Animated Add Credit Modal (Min 5) */}
      {depositModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Add Credits"
          className="animate-in fade-in fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 duration-200"
        >
          <GlassCard
            radius={24}
            borderStrong
            className="animate-in zoom-in-95 relative w-full max-w-md bg-[var(--surface-overlay)] p-6 shadow-2xl duration-200"
          >
            <button
              type="button"
              aria-label="Close deposit modal"
              onClick={() => setDepositModalOpen(false)}
              className="absolute top-4 right-4 rounded-full p-2 text-[var(--text-muted)] hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
            <h3 className="font-['Outfit'] text-2xl font-black text-white">Add Credits</h3>
            <p className="mt-1 text-xs text-[var(--text-body)]">
              Current Balance:{' '}
              <strong className="text-[var(--gold)]">
                {wallet.sweepsCoins.toFixed(2)} Credits
              </strong>{' '}
              • Minimum Deposit: <strong className="text-white">${siteSettings.minDepositUsd.toFixed(2)}</strong>
            </p>
            {depositError && (
              <p className="mt-3 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs font-semibold text-red-400">
                {depositError}
              </p>
            )}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const num = Number(customDepositAmount);
                if (!Number.isFinite(num) || num < siteSettings.minDepositUsd) {
                  const msg = `Minimum deposit amount is $${siteSettings.minDepositUsd.toFixed(2)} (${siteSettings.minDepositUsd} Credits).`;
                  setDepositError(msg);
                  toast.error(msg);
                  return;
                }
                setDepositModalOpen(false);
                router.push(`/checkout?amount=${encodeURIComponent(num.toFixed(2))}`);
              }}
              className="mt-5 space-y-4"
            >
              <div>
                <label className="mb-1 block text-xs font-bold text-[var(--text-muted)] uppercase">
                  Deposit Amount (USD / Credits)
                </label>
                <input
                  type="number"
                  min={siteSettings.minDepositUsd}
                  step="1"
                  value={customDepositAmount}
                  onChange={(e) => {
                    setCustomDepositAmount(e.target.value);
                    setDepositError('');
                  }}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-input)] px-4 py-3 font-mono text-white"
                />
                {customDepositAmount.trim() !== '' &&
                  (!Number.isFinite(Number(customDepositAmount)) ||
                    Number(customDepositAmount) < siteSettings.minDepositUsd) && (
                    <p className="mt-1.5 text-xs font-semibold text-red-400">
                      Minimum deposit amount is ${siteSettings.minDepositUsd.toFixed(2)} ({siteSettings.minDepositUsd} Credits).
                    </p>
                  )}
              </div>
              <Button type="submit" variant="primary-gradient" size="lg" className="w-full justify-center">
                Deposit &amp; Continue to Gateway
              </Button>
            </form>
          </GlassCard>
        </div>
      )}

      {/* Smooth Animated Redeem / Withdrawal Modal (Min 10, Max 300) */}
      {redeemModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Redeem Credits"
          className="animate-in fade-in fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 duration-200"
        >
          <GlassCard
            radius={24}
            borderStrong
            className="animate-in zoom-in-95 relative w-full max-w-md bg-[var(--surface-overlay)] p-6 shadow-2xl duration-200"
          >
            <button
              type="button"
              aria-label="Close redeem modal"
              onClick={() => setRedeemModalOpen(false)}
              className="absolute top-4 right-4 rounded-full p-2 text-[var(--text-muted)] hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
            <h3 className="font-['Outfit'] text-2xl font-black text-white">Redeem Credits</h3>
            <p className="mt-1 text-xs text-[var(--text-body)]">
              Redeemable Balance:{' '}
              <strong className="text-[var(--success)]">
                {wallet.sweepsCoinsRedeemable.toFixed(2)} Credits
              </strong>{' '}
              • Min: <strong className="text-white">{siteSettings.minWithdrawCredits}</strong> • Max:{' '}
              <strong className="text-white">{siteSettings.maxWithdrawCredits}</strong>
            </p>
            {redeemStatus.message && (
              <div
                className={`mt-3 flex items-center gap-2 rounded-xl p-3 text-xs font-bold ${
                  redeemStatus.success
                    ? 'border border-[var(--tint-green-border)] bg-[var(--tint-green-bg)] text-[var(--success)]'
                    : 'border border-red-500/30 bg-red-500/10 text-red-400'
                }`}
              >
                {redeemStatus.success ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                ) : (
                  <AlertCircle className="h-4 w-4 shrink-0" />
                )}
                <span>{redeemStatus.message}</span>
              </div>
            )}
            <form onSubmit={handleRedemptionSubmit} className="mt-4 space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-bold text-[var(--text-muted)] uppercase">
                  Amount to Withdraw ({siteSettings.minWithdrawCredits} – {siteSettings.maxWithdrawCredits})
                </label>
                <input
                  type="number"
                  min={siteSettings.minWithdrawCredits}
                  max={siteSettings.maxWithdrawCredits}
                  step="1"
                  value={redeemAmount}
                  onChange={(e) => setRedeemAmount(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-input)] px-4 py-2.5 font-mono text-white"
                />
                {redeemAmount.trim() !== '' &&
                  (!Number.isFinite(Number(redeemAmount)) ||
                    Number(redeemAmount) < siteSettings.minWithdrawCredits) && (
                    <p className="mt-1.5 text-xs font-semibold text-red-400">
                      Minimum withdrawal amount is {siteSettings.minWithdrawCredits} Credits.
                    </p>
                  )}
                {redeemAmount.trim() !== '' &&
                  Number.isFinite(Number(redeemAmount)) &&
                  Number(redeemAmount) > siteSettings.maxWithdrawCredits && (
                    <p className="mt-1.5 text-xs font-semibold text-red-400">
                      Maximum withdrawal amount is {siteSettings.maxWithdrawCredits} Credits per request.
                    </p>
                  )}
                {redeemAmount.trim() !== '' &&
                  Number.isFinite(Number(redeemAmount)) &&
                  Number(redeemAmount) >= siteSettings.minWithdrawCredits &&
                  Number(redeemAmount) <= siteSettings.maxWithdrawCredits &&
                  Number(redeemAmount) > wallet.sweepsCoinsRedeemable && (
                    <p className="mt-1.5 text-xs font-semibold text-red-400">
                      Exceeds your redeemable balance ({wallet.sweepsCoinsRedeemable.toFixed(2)} Credits).
                    </p>
                  )}
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[var(--text-muted)] uppercase">
                  Bank / Payout Method
                </label>
                <select
                  value={redeemMethod}
                  onChange={(e) =>
                    setRedeemMethod(e.target.value as typeof redeemMethod)
                  }
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-input)] px-4 py-2.5 text-sm text-white"
                >
                  <option value="cash_app">Cash App</option>
                  <option value="chime">Chime</option>
                  <option value="paypal">PayPal</option>
                  <option value="zelle">Zelle</option>
                  <option value="venmo">Venmo</option>
                  <option value="crypto_usdt">Crypto (USDT)</option>
                  <option value="crypto_btc">Crypto (BTC)</option>
                  <option value="bank_transfer">Bank Transfer</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[var(--text-muted)] uppercase">
                  Account Username / Tag / Email / Phone
                </label>
                <input
                  type="text"
                  required
                  placeholder="$Cashtag, email, phone, or account #"
                  value={redeemDestination}
                  onChange={(e) => setRedeemDestination(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-input)] px-4 py-2.5 text-sm text-white"
                />
              </div>
              <Button type="submit" variant="success-green" size="lg" className="w-full justify-center">
                Submit Withdrawal Request
              </Button>
            </form>
          </GlassCard>
        </div>
      )}
    </div>
  );
}
