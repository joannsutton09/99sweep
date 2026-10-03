import React from 'react';
import Link from 'next/link';
import { ArrowRight, Heart } from 'lucide-react';
import { GlassCard } from '@/components/ui/glass-card';
import { Badge, BadgeType } from '@/components/ui/badge';
import { StarRating } from '@/components/ui/star-rating';
import { Button } from '@/components/ui/button';

export interface GameItem {
  id?: string;
  slug: string;
  title: string;
  genre?: string;
  badge?: BadgeType | string;
  rtp?: string | number;
  rating?: number;
  coverUrl?: string;
  description?: string;
}

export type GameCardVariant =
  'catalogue' | 'home-grid' | 'mini' | 'similar' | 'spotlight' | 'hero-stack';

export interface GameCardProps {
  game: GameItem;
  variant?: GameCardVariant;
  rotation?: number;
  isCenterHero?: boolean;
  jackpotAmount?: string;
  className?: string;
  onPlay?: (game: GameItem) => void;
  onFavorite?: (game: GameItem) => void;
  isFavorite?: boolean;
}

export const GameCard: React.FC<GameCardProps> = ({
  game,
  variant = 'catalogue',
  rotation = 0,
  isCenterHero = false,
  jackpotAmount,
  className = '',
  onPlay,
  onFavorite,
  isFavorite = false,
}) => {
  const formattedRtp =
    typeof game.rtp === 'number' ? `RTP: ${game.rtp.toFixed(1)}%` : game.rtp || 'RTP: 96.5%';

  // 1. MINI VARIANT (Home Trending Games sidebar)
  if (variant === 'mini') {
    return (
      <Link href={`/games/${game.slug}`} className="group block">
        <GlassCard
          radius={24}
          hoverable
          className={`flex items-center gap-4 p-3.5 transition-all ${className}`}
        >
          <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-[var(--border-strong)]">
            {/* Fallback Artwork pattern */}
            <div className="cover-art flex h-full w-full items-center justify-center font-['Outfit'] text-sm font-black text-white/80">
              {game.title.slice(0, 2).toUpperCase()}
            </div>
          </div>
          <div className="flex flex-col overflow-hidden">
            <h4 className="truncate font-['Outfit'] text-[17px] font-extrabold text-[var(--text-heading)] transition-colors group-hover:text-[var(--accent)]">
              {game.title}
            </h4>
            <p className="mt-1 line-clamp-2 font-['Inter'] text-[14px] leading-snug text-[var(--text-body)]">
              {game.description || 'Experience high volatility rewards and rapid spins.'}
            </p>
          </div>
        </GlassCard>
      </Link>
    );
  }

  // 2. SIMILAR GAMES VARIANT (Detail page sidebar)
  if (variant === 'similar') {
    return (
      <GlassCard
        radius={20}
        hoverable
        className={`flex items-center justify-between p-3.5 ${className}`}
      >
        <div className="flex items-center gap-3.5">
          <div className="cover-art flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[var(--border-strong)] font-['Outfit'] text-xs font-black text-white/80">
            {game.title.slice(0, 2).toUpperCase()}
          </div>
          <div className="flex flex-col">
            <h4 className="font-['Outfit'] text-[15px] font-bold text-[var(--text-heading)]">
              {game.title}
            </h4>
            <StarRating rating={game.rating || 4} size={11} className="mt-1" />
          </div>
        </div>
        <Link
          href={`/games/${game.slug}`}
          className="flex items-center gap-1 font-['Inter'] text-[14px] font-bold text-[var(--primary-text)] transition-colors hover:text-[var(--accent)]"
        >
          Play <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </GlassCard>
    );
  }

  // 3. SPOTLIGHT VARIANT (Home Trending Spotlight)
  if (variant === 'spotlight') {
    return (
      <GlassCard
        radius={24}
        borderStrong
        className={`relative flex flex-col overflow-hidden ${className}`}
      >
        <div className="cover-art relative h-[280px] w-full overflow-hidden border-b border-[var(--border-strong)] sm:h-[340px]">
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-t from-[var(--bg-base)]/80 via-transparent to-transparent">
            <span className="font-['Outfit'] text-4xl font-black text-white/25 select-none">
              {game.title}
            </span>
          </div>
          <div className="absolute top-4 left-4 flex items-center gap-2">
            <Badge type="hot-spotlight" />
            <Badge type="rng-verified" />
          </div>
        </div>

        <div className="flex flex-col p-6 sm:p-8">
          <div className="flex items-center justify-between">
            <h3 className="font-['Outfit'] text-2xl font-black text-[var(--text-strong)] sm:text-3xl">
              {game.title}
            </h3>
            <StarRating rating={game.rating || 5} size={14} />
          </div>
          <p className="mt-3 font-['Inter'] text-[15px] leading-relaxed text-[var(--text-body)]">
            {game.description ||
              'The premier sweepstakes legend. Experience wallet transfers, rapid fire play, and automated password reset support directly in-game.'}
          </p>
          <div className="mt-6 flex items-center gap-4">
            <Button
              href={`/games/${game.slug}`}
              variant="primary-gradient"
              size="md"
              onClick={onPlay ? () => onPlay(game) : undefined}
            >
              Play Now
            </Button>
            <Button href={`/games/${game.slug}`} variant="secondary-outline" size="md">
              Game Details
            </Button>
          </div>
        </div>
      </GlassCard>
    );
  }

  // 4. HERO STACK VARIANT (Hero visual centre or rotated sides)
  if (variant === 'hero-stack') {
    return (
      <div
        className={`relative transition-all duration-300 ${isCenterHero ? 'hero-coin-glow' : ''} ${className}`}
        style={{
          transform: rotation ? `rotate(${rotation}deg)` : undefined,
        }}
      >
        <GlassCard
          radius={24}
          borderStrong={isCenterHero}
          className={`shadow-hero-card flex flex-col overflow-hidden ${
            isCenterHero ? 'z-10 w-[300px] sm:w-[340px]' : 'w-[200px] sm:w-[240px]'
          }`}
        >
          <div
            className={`relative flex w-full items-center justify-center overflow-hidden ${
              isCenterHero ? 'cover-art' : 'cover-art-soft'
            } ${isCenterHero ? 'h-[220px] sm:h-[260px]' : 'h-[160px] sm:h-[180px]'}`}
          >
            <div className="font-['Outfit'] text-3xl font-black text-white/30 select-none">
              {game.title}
            </div>
            {isCenterHero && (
              <div className="absolute top-4 left-4">
                <Badge type="mega-jackpot" label="MEGA JACKPOT" />
              </div>
            )}
          </div>
          <div className="p-4 sm:p-5">
            {isCenterHero ? (
              <>
                <div className="text-gradient-gold font-['Outfit'] text-4xl font-black tracking-tight drop-shadow-[0_0_18px_rgba(255,197,46,0.4)]">
                  {jackpotAmount || '$18,500.00'}
                </div>
                <p className="mt-1 font-['Inter'] text-sm text-[var(--text-body)]">
                  Ready to drop instantly on any game play.
                </p>
              </>
            ) : (
              <>
                <div className="truncate font-['Outfit'] text-base font-bold text-[var(--text-strong)]">
                  {game.title}
                </div>
                <StarRating rating={5} size={11} className="mt-1" />
              </>
            )}
          </div>
        </GlassCard>
      </div>
    );
  }

  // 5. CATALOGUE & HOME-GRID VARIANTS (Standard 4-column game card)
  const isHomeGrid = variant === 'home-grid';
  return (
    <GlassCard
      radius={isHomeGrid ? 24 : 20}
      hoverable
      className={`group flex flex-col justify-between overflow-hidden p-3.5 sm:p-4 ${className}`}
    >
      <div>
        {/* Cover Thumbnail */}
        <div className="relative h-[160px] w-full overflow-hidden rounded-xl border border-[var(--border-strong)]">
          <div className="cover-art flex h-full w-full items-center justify-center font-['Outfit'] text-xl font-black text-white/70 transition-transform duration-300 group-hover:scale-105">
            {game.title}
          </div>
          {game.badge && (
            <div className="absolute top-2.5 left-2.5">
              <Badge
                type={
                  game.badge === 'HOT'
                    ? 'hot'
                    : game.badge === 'NEW'
                      ? 'new'
                      : game.badge === 'FEATURED'
                        ? 'featured'
                        : 'popular'
                }
                label={String(game.badge)}
              />
            </div>
          )}
          {onFavorite && (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                onFavorite(game);
              }}
              className="absolute top-2.5 right-2.5 rounded-full bg-black/40 p-1.5 text-white/70 backdrop-blur-sm hover:text-white"
              aria-label="Add to favorites"
            >
              <Heart
                className={`h-4 w-4 ${isFavorite ? 'fill-[var(--danger)] text-[var(--danger)]' : ''}`}
              />
            </button>
          )}
        </div>

        {/* Title and Genre row */}
        <div className="mt-3.5 flex items-center justify-between gap-2">
          <Link href={`/games/${game.slug}`} className="truncate">
            <h4 className="truncate font-['Outfit'] text-[17px] font-extrabold text-[var(--text-strong)] transition-colors group-hover:text-[var(--accent)]">
              {game.title}
            </h4>
          </Link>
          {game.genre && (
            <span className="shrink-0 rounded-full border border-[var(--tint-purple-border-badge)] bg-[var(--tint-purple-bg)] px-2.5 py-0.5 font-['Inter'] text-[12px] font-bold text-[var(--tint-purple-badge-text)] uppercase">
              {game.genre}
            </span>
          )}
        </div>

        {/* RTP and Stars row */}
        <div className="mt-2 flex items-center justify-between text-sm">
          <span className="font-['Inter'] text-[var(--text-body)]">{formattedRtp}</span>
          <StarRating rating={game.rating || 4} size={12} />
        </div>
      </div>

      {/* Action Button */}
      <div className="mt-4">
        <Button
          href={`/games/${game.slug}`}
          variant="card-play"
          onClick={
            onPlay
              ? (e) => {
                  e.preventDefault();
                  onPlay(game);
                }
              : undefined
          }
        >
          Play Now
        </Button>
      </div>
    </GlassCard>
  );
};
