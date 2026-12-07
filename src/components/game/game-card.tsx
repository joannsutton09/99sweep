'use client';

import React, { useSyncExternalStore } from 'react';
import Link from 'next/link';
import { ArrowRight, Heart, Play } from 'lucide-react';
import { GlassCard } from '@/components/ui/glass-card';
import { GameLogo } from '@/components/game/game-art';
import { toast } from '@/components/ui/toast-provider';

const subscribeFavs = (cb: () => void) => {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener('storage', cb);
  window.addEventListener('favorites-changed', cb);
  return () => {
    window.removeEventListener('storage', cb);
    window.removeEventListener('favorites-changed', cb);
  };
};
const getFavsSnap = () =>
  typeof window === 'undefined' ? '[]' : localStorage.getItem('99_favorites') || '[]';
const getFavsServerSnap = () => '[]';

export interface GameItem {
  slug: string;
  title: string;
  description?: string;
  logo?: string;
  logoAlt?: string;
  /** Background colour of the official logo artwork. */
  tileBg?: string;
}

export type GameCardVariant = 'catalogue' | 'home-grid' | 'mini' | 'similar';

export interface GameCardProps {
  game: GameItem;
  variant?: GameCardVariant;
  className?: string;
  onPlay?: (game: GameItem) => void;
}

const logoOf = (game: GameItem) => game.logo || `/games/${game.slug}.webp`;
const altOf = (game: GameItem) => game.logoAlt || `${game.title} logo`;

export const GameCard: React.FC<GameCardProps> = ({
  game,
  variant = 'catalogue',
  className = '',
  onPlay,
}) => {
  if (variant === 'mini' || variant === 'similar') {
    const small = variant === 'similar';
    return (
      <Link href={`/games/${game.slug}`} className="group flex w-full">
        <GlassCard
          radius={20}
          borderStrong
          hoverable
          className={`flex w-full items-center gap-4 p-3 ${className}`}
        >
          <GameLogo
            bg={game.tileBg}
            src={logoOf(game)}
            alt={altOf(game)}
            sizes="96px"
            className={`${small ? 'w-16' : 'w-20 lg:w-24'} shrink-0 rounded-xl border border-white/20`}
          />
          <div className="flex min-w-0 flex-1 flex-col">
            <h3 className="truncate font-['Outfit'] text-[17px] font-extrabold text-white transition-colors group-hover:text-[var(--accent)]">
              {game.title}
            </h3>
            {!small && game.description && (
              <p className="mt-1 line-clamp-2 font-['Inter'] text-[14px] leading-snug text-[var(--text-body-strong)]">
                {game.description}
              </p>
            )}
          </div>
          <span
            className={`hidden items-center gap-1 font-['Inter'] text-[14px] font-extrabold text-[var(--accent)] sm:flex`}
          >
            {!small && 'View'} <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
        </GlassCard>
      </Link>
    );
  }

  const favsRaw = useSyncExternalStore(subscribeFavs, getFavsSnap, getFavsServerSnap);
  let isFavorite = false;
  try {
    const arr = JSON.parse(favsRaw);
    isFavorite = Array.isArray(arr) && arr.includes(game.slug);
  } catch {
    isFavorite = false;
  }

  const toggleFav = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    let prev: string[] = [];
    try {
      const stored = localStorage.getItem('99_favorites');
      prev = stored ? JSON.parse(stored) : [];
      const adding = !prev.includes(game.slug);
      const next = adding ? [...prev, game.slug] : prev.filter((s) => s !== game.slug);
      localStorage.setItem('99_favorites', JSON.stringify(next));
      window.dispatchEvent(new Event('favorites-changed'));

      const res = await fetch('/api/favorites', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug: game.slug }),
      });
      if (!res.ok && res.status !== 401) throw new Error('sync failed');
      toast.success(adding ? `Added ${game.title} to Favorites` : `Removed ${game.title} from Favorites`);
    } catch {
      try {
        localStorage.setItem('99_favorites', JSON.stringify(prev));
        window.dispatchEvent(new Event('favorites-changed'));
      } catch {
        // ignore
      }
      toast.error('Could not update favorites.');
    }
  };

  return (
    <div
      className={`royale-card group relative flex flex-col justify-between rounded-2xl p-3 ${className}`}
    >
      <button
        type="button"
        onClick={toggleFav}
        aria-label={isFavorite ? `Remove ${game.title} from favorites` : `Add ${game.title} to favorites`}
        className={`absolute top-4 right-4 z-10 flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur-md transition-colors ${
          isFavorite
            ? 'border-red-400/60 bg-red-500/25 text-red-400'
            : 'border-white/20 bg-black/45 text-white/75 hover:text-white'
        }`}
      >
        <Heart className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} />
      </button>
      <Link href={`/games/${game.slug}`} className="block">
        <GameLogo
          bg={game.tileBg}
          src={logoOf(game)}
          alt={altOf(game)}
          className="w-full rounded-xl border border-white/20 transition-transform duration-300 group-hover:scale-[1.02]"
        />
        <h3 className="mt-3 font-['Outfit'] text-lg leading-tight font-extrabold text-white transition-colors group-hover:text-[var(--accent)]">
          {game.title}
        </h3>
      </Link>
      <div className="mt-3 flex flex-col gap-2">
        <Link
          href={`/games/${game.slug}`}
          onClick={
            onPlay
              ? (e) => {
                  e.preventDefault();
                  onPlay(game);
                }
              : undefined
          }
          className="royale-btn-gold justify-center py-2.5"
        >
          <Play className="h-4 w-4 fill-current" aria-hidden /> Play Now
        </Link>
        <Link
          href={`/games/${game.slug}`}
          className="royale-btn-ghost justify-center py-2 text-sm"
          aria-label={`${game.title} details and rules`}
        >
          Details
        </Link>
      </div>
    </div>
  );
};
