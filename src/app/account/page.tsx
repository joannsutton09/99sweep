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
import {
  purchasePackage,
  requestRedemption,
  COIN_PACKAGES,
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
  const { user, isLoggedIn, isSupabaseEnabled, logout } = useAuth();
  const [dbFavoriteSlugs, setDbFavoriteSlugs] = useState<string[] | null>(null);
  const [dbWallet, setDbWallet] = useState<WalletState | null>(null);
  const [dbLedger, setDbLedger] = useState<LedgerEntry[] | null>(null);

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

  const [activeTab, setActiveTab] = useState<'favorites' | 'store' | 'redeem' | 'history'>(
    'favorites',
  );
  const [historyFilter, setHistoryFilter] = useState<
    'all' | 'deposits' | 'transfers' | 'withdrawals' | 'bonuses'
  >('all');

  // Store modal state
  const [purchaseSuccess, setPurchaseSuccess] = useState<string | null>(null);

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

  const wallet = isSupabaseEnabled && isLoggedIn && dbWallet ? dbWallet : localWallet;
  const ledger = isSupabaseEnabled && isLoggedIn && dbLedger ? dbLedger : localLedger;

  const activeFavoriteSlugs =
    isSupabaseEnabled && isLoggedIn && dbFavoriteSlugs ? dbFavoriteSlugs : favoriteSlugs;
  const favoriteGames = gamesCatalogue.filter((game) => activeFavoriteSlugs.includes(game.slug));

  const handleLogout = async () => {
    await logout();
    router.push('/');
  };

  const handlePurchase = async (pkgId: string) => {
    if (isSupabaseEnabled && isLoggedIn) {
      const res = await fetch('/api/purchase', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ packageId: pkgId }),
      }).then((r) => r.json().catch(() => null));

      if (res?.success && res.package) {
        setPurchaseSuccess(
          `Order created (${res.status}): ${res.package.goldCoins.toLocaleString()} GC + ${res.package.freeSweepsCoins} Free Promotional SC.`,
        );
        setTimeout(() => setPurchaseSuccess(null), 5000);
      }
      return;
    }

    const res = purchasePackage(pkgId);
    if (res.success && res.pkg) {
      setPurchaseSuccess(
        `Successfully acquired ${res.pkg.goldCoins.toLocaleString()} GC + ${res.pkg.freeSweepsCoins} Free Promotional SC!`,
      );
      setTimeout(() => setPurchaseSuccess(null), 5000);
    }
  };

  const handleRedemptionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRedeemStatus({});

    if (isSupabaseEnabled && isLoggedIn) {
      const res = await fetch('/api/redeem', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amountSC: parseFloat(redeemAmount),
          method: redeemMethod,
          destinationAccount: redeemDestination,
        }),
      }).then((r) => r.json().catch(() => null));

      if (res?.success) {
        setRedeemStatus({
          success: true,
          message: `Redemption requested (ID: ${res.redemptionId}). Estimated processing: under 24 hours.`,
        });
        setRedeemDestination('');
      } else {
        setRedeemStatus({
          success: false,
          message: res?.error || 'Failed to submit redemption.',
        });
      }
      return;
    }

    const res = requestRedemption(parseFloat(redeemAmount), redeemMethod, redeemDestination);
    if (res.success) {
      setRedeemStatus({
        success: true,
        message: `Redemption requested (ID: ${res.redemptionId}). Estimated processing: under 24 hours.`,
      });
      setRedeemDestination('');
    } else {
      setRedeemStatus({
        success: false,
        message: res.error || 'Failed to submit redemption.',
      });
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
                <Button href="/games" variant="primary-gradient" size="md">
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
                  Unplayed:{' '}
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
            Coin Store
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

        {/* Tab 2: Coin Store */}
        {activeTab === 'store' && (
          <section className="mt-8">
            {purchaseSuccess && (
              <div className="mb-6 flex items-center gap-3 rounded-2xl border border-[var(--tint-green-border)] bg-[var(--tint-green-bg)] p-4 text-sm font-bold text-[var(--success)]">
                <CheckCircle2 className="h-5 w-5 shrink-0" />
                <span>{purchaseSuccess}</span>
              </div>
            )}

            <div className="mb-6">
              <h3 className="font-['Outfit'] text-2xl font-black text-white">
                Promotional Coin Bundles
              </h3>
              <p className="text-sm text-[var(--text-muted)]">
                Gold Coins are purchased for entertainment. Sweeps Coins are complimentary
                promotional bonuses.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {COIN_PACKAGES.map((pkg) => (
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
                        <span>Gold Coins:</span>
                        <strong className="font-mono text-[var(--accent)]">
                          {pkg.goldCoins.toLocaleString()} GC
                        </strong>
                      </div>
                      <div className="flex items-center justify-between text-white">
                        <span>Free Sweeps Coins:</span>
                        <strong className="font-mono text-[var(--success)]">
                          +{pkg.freeSweepsCoins} Free SC
                        </strong>
                      </div>
                    </div>
                  </div>

                  <Button
                    onClick={() => handlePurchase(pkg.id)}
                    variant="primary-gradient"
                    size="md"
                    className="mt-6 w-full justify-center"
                  >
                    Buy Package
                  </Button>
                </GlassCard>
              ))}
            </div>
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

        {/* Tab 4: Complete Transaction & Ledger History */}
        {activeTab === 'history' && (
          <section className="mt-8">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-['Outfit'] text-2xl font-black text-white">
                Complete Transaction History
              </h3>
              <div className="flex flex-wrap gap-2 text-xs">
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
                    onClick={() => setHistoryFilter(key)}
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
              const filteredLedger = ledger.filter((entry) => {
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
              return filteredLedger.length > 0 ? (
                <div className="overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--bg-input)]">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-[var(--border)] bg-black/40 text-[var(--text-muted)]">
                      <tr>
                        <th className="px-4 py-3 font-semibold">ID</th>
                        <th className="px-4 py-3 font-semibold">Date</th>
                        <th className="px-4 py-3 font-semibold">Type</th>
                        <th className="px-4 py-3 font-semibold">Game / Reference</th>
                        <th className="px-4 py-3 font-semibold">Currency</th>
                        <th className="px-4 py-3 font-semibold">Amount</th>
                        <th className="px-4 py-3 font-semibold">Balance After</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border)] font-mono">
                      {filteredLedger.map((entry) => (
                        <tr key={entry.id} className="hover:bg-white/[0.02]">
                          <td className="px-4 py-3 text-[var(--text-muted)]">{entry.id}</td>
                          <td className="px-4 py-3 text-[var(--text-body)]">
                            {new Date(entry.createdAt).toLocaleDateString()}
                          </td>
                          <td className="px-4 py-3 text-white capitalize">
                            {entry.reason.replace(/_/g, ' ')}
                          </td>
                          <td className="px-4 py-3 text-[var(--text-muted)]">
                            {entry.referenceId || '—'}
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
              ) : (
                <GlassCard radius={20} className="p-8 text-center text-sm text-[var(--text-muted)]">
                  No matching transactions recorded yet.
                </GlassCard>
              );
            })()}
          </section>
        )}
      </div>
    </div>
  );
}
