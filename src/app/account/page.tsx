'use client';

import React, { useSyncExternalStore } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Coins, Sparkles, Heart, LogOut, ArrowRight, ShieldCheck } from 'lucide-react';
import { Navbar } from '@/components/layout/navbar';
import { Footer } from '@/components/layout/footer';
import { GlassCard } from '@/components/ui/glass-card';
import { Button } from '@/components/ui/button';
import { Pill } from '@/components/ui/pill';
import { GameCard } from '@/components/game/game-card';
import { useAuth } from '@/lib/auth-client';
import { gamesCatalogue } from '@/content/games-data';

const subscribeFavorites = (callback: () => void) => {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener('storage', callback);
  window.addEventListener('favorites-changed', callback);
  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener('favorites-changed', callback);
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

const getServerSnapshot = () => '[]';

export default function AccountPage() {
  const router = useRouter();
  const { user, isLoggedIn, logout } = useAuth();

  // Read favorites reactively via useSyncExternalStore
  const favoritesRaw = useSyncExternalStore(subscribeFavorites, getFavoritesSnapshot, getServerSnapshot);

  let favoriteSlugs: string[] = [];
  try {
    const list = JSON.parse(favoritesRaw);
    favoriteSlugs = Array.isArray(list) ? list : [];
  } catch {
    favoriteSlugs = [];
  }

  const favoriteGames = gamesCatalogue.filter((game) => favoriteSlugs.includes(game.slug));

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  return (
    <div className="min-h-screen bg-[var(--bg-base)] text-white flex flex-col justify-between selection:bg-[var(--primary)] selection:text-white">
      <Navbar />

      <main className="flex-1 pb-24 pt-28">
        <div className="mx-auto max-w-[1140px] px-6">
          {/* Header Bar */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-[var(--border)] pb-8 pt-4">
            <div>
              <div className="flex items-center gap-2">
                <Pill tint="purple">PLAYER ACCOUNT</Pill>
                <Pill tint="green" hasDot dotColor="green">
                  Active
                </Pill>
              </div>
              <h1 className="mt-2 font-['Outfit'] text-3xl sm:text-4xl font-black text-[var(--text-heading)]">
                {isLoggedIn ? `Welcome, ${user?.fullName}` : 'Guest Player'}
              </h1>
              <p className="mt-1 font-['Inter'] text-sm text-[var(--text-body)]">
                {isLoggedIn ? user?.email : 'Sign in to sync your coin balances and favorites.'}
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

          {/* Virtual Coin Balances (Promotional Demo) */}
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {/* Gold Coins */}
            <GlassCard radius={24} className="p-6 sm:p-7 border border-[var(--border)]">
              <div className="flex items-center justify-between">
                <span className="font-['Inter'] text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  Gold Coins (Free Play)
                </span>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent)]/15 border border-[var(--accent)]/30 text-[var(--accent)]">
                  <Coins className="h-5 w-5" />
                </div>
              </div>
              <div className="mt-4 font-['Outfit'] text-3xl sm:text-4xl font-black text-white">
                {isLoggedIn ? (user?.goldCoins || 500).toLocaleString() : '0'}{' '}
                <span className="text-sm font-semibold text-[var(--accent)]">GC</span>
              </div>
              <p className="mt-2 font-['Inter'] text-xs text-[var(--text-muted)]">
                Recreational fun play tokens. No monetary value.
              </p>
            </GlassCard>

            {/* Sweeps Coins */}
            <GlassCard radius={24} className="p-6 sm:p-7 border border-[var(--border)]">
              <div className="flex items-center justify-between">
                <span className="font-['Inter'] text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  Sweeps Coins (Promotional)
                </span>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--success)]/15 border border-[var(--success)]/30 text-[var(--success)]">
                  <Sparkles className="h-5 w-5" />
                </div>
              </div>
              <div className="mt-4 font-['Outfit'] text-3xl sm:text-4xl font-black text-[var(--success)]">
                {isLoggedIn ? (user?.sweepsCoins || 5).toFixed(2) : '0.00'}{' '}
                <span className="text-sm font-semibold text-white/80">SC</span>
              </div>
              <p className="mt-2 font-['Inter'] text-xs text-[var(--text-muted)]">
                Redeemable for real cash prizes upon 1x play-through.
              </p>
            </GlassCard>

            {/* Daily Spin Streak */}
            <GlassCard radius={24} className="p-6 sm:p-7 border border-[var(--border)] flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-['Inter'] text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    Daily Spin Bonus
                  </span>
                  <Pill tint="amber" size="sm">
                    READY
                  </Pill>
                </div>
                <div className="mt-3 font-['Outfit'] text-xl font-bold text-white">
                  Wheel Available
                </div>
                <p className="mt-1 font-['Inter'] text-xs text-[var(--text-body)]">
                  Claim your free spins and bonus tokens today.
                </p>
              </div>

              <div className="mt-4">
                <Button href="/free-spin" variant="primary-solid" size="sm" className="w-full justify-center">
                  Spin Daily Wheel
                </Button>
              </div>
            </GlassCard>
          </div>

          {/* Compliance & Phase 9 Gating Banner */}
          <div className="mt-6 rounded-2xl border border-[var(--border)] bg-[#12121E] p-4 sm:p-5 flex items-center gap-3 text-xs font-['Inter'] text-[var(--text-body)]">
            <ShieldCheck className="h-5 w-5 shrink-0 text-[var(--primary)]" />
            <span>
              <strong>Phase 9 Notice:</strong> Full wallet coin purchasing, gameplay sessions, and cash redemptions are gated features pending operator licensing and legal review. Balances displayed above represent welcome bonus preview amounts.
            </span>
          </div>

          {/* Favorite Games Section */}
          <section className="mt-14">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <Heart className="h-5 w-5 text-red-500 fill-current" />
                <h2 className="font-['Outfit'] text-2xl font-black text-[var(--text-heading)]">
                  My Favorite Games
                </h2>
              </div>
              <Link
                href="/games"
                className="flex items-center gap-1 font-['Inter'] text-sm font-bold text-[var(--primary)] hover:text-white transition-colors"
              >
                Browse All Games <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {favoriteGames.length > 0 ? (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {favoriteGames.map((game) => (
                  <GameCard key={game.slug} game={game} variant="catalogue" />
                ))}
              </div>
            ) : (
              <GlassCard radius={20} className="p-10 text-center border border-[var(--border)]">
                <Heart className="mx-auto h-10 w-10 text-white/20" />
                <h3 className="mt-3 font-['Outfit'] text-xl font-bold text-white">
                  No Favorites Added Yet
                </h3>
                <p className="mt-1 font-['Inter'] text-sm text-[var(--text-muted)]">
                  Explore our catalogue and click &ldquo;Add to Favorites&rdquo; on any game detail page.
                </p>
                <div className="mt-6 flex justify-center">
                  <Button href="/games" variant="primary-solid" size="md">
                    Explore 60+ Games
                  </Button>
                </div>
              </GlassCard>
            )}
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
