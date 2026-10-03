import React from 'react';
import Link from 'next/link';
import { ArrowRight, Heart } from 'lucide-react';
import { GlassCard } from '@/components/ui/glass-card';
import { Badge, BadgeType } from '@/components/ui/badge';
import { StarRating } from '@/components/ui/star-rating';
import { Button } from '@/components/ui/button';
import { GameArt } from '@/components/game/game-art';
import { gameInitials } from '@/lib/game-art';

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
      <Link href={`/games/${game.slug}`} className="group flex h-full w-full">
        <GlassCard
          radius={24}
          borderStrong
          hoverable
          className={`flex w-full items-center gap-4 p-3.5 lg:gap-5 lg:p-5 ${className}`}
        >
          {/* Per-game gradient thumbnail with bold initials */}
          <GameArt
            title={game.title}
            className="h-[88px] w-[88px] shrink-0 rounded-2xl border border-white/25 shadow-[0_8px_20px_rgba(4,5,14,0.5)] lg:h-[112px] lg:w-[112px]"
          >
            <span className="game-art-text font-['Outfit'] text-[28px] font-black tracking-tight lg:text-[38px]">
              {gameInitials(game.title)}
            </span>
          </GameArt>
          <div className="flex min-w-0 flex-1 flex-col">
            <h4 className="truncate font-['Outfit'] text-[19px] font-extrabold text-white transition-colors group-hover:text-[var(--accent)] lg:text-[22px]">
              {game.title}
            </h4>
            <p className="mt-1 line-clamp-2 font-['Inter'] text-[14px] leading-snug text-[var(--text-body-strong)] lg:line-clamp-3 lg:text-[15px]">
              {game.description || 'Experience high volatility rewards and rapid spins.'}
            </p>
            <div className="mt-2 flex items-center justify-between gap-2">
              {game.rtp ? (
                <span className="rounded-full border border-[var(--tint-amber-border)] bg-[var(--tint-amber-bg)] px-2.5 py-0.5 font-['Inter'] text-[12px] font-bold text-[var(--accent)]">
                  RTP {typeof game.rtp === 'number' ? `${game.rtp.toFixed(1)}%` : game.rtp}
                </span>
              ) : (
                <span />
              )}
              <span className="flex items-center gap-1 font-['Inter'] text-[13px] font-extrabold text-[var(--accent)] transition-transform group-hover:translate-x-0.5">
                Play <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </div>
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
        borderStrong
        hoverable
        className={`flex items-center justify-between p-3.5 ${className}`}
      >
        <div className="flex items-center gap-3.5">
          <GameArt
            title={game.title}
            className="h-16 w-16 shrink-0 rounded-xl border border-white/25 shadow-[0_6px_16px_rgba(4,5,14,0.5)]"
          >
            <span className="game-art-text font-['Outfit'] text-xl font-black">
              {gameInitials(game.title)}
            </span>
          </GameArt>
          <div className="flex flex-col">
            <h4 className="font-['Outfit'] text-[16px] font-bold text-white">{game.title}</h4>
            <StarRating rating={game.rating || 4} size={11} className="mt-1" />
          </div>
        </div>
        <Link
          href={`/games/${game.slug}`}
          className="flex min-h-[40px] items-center gap-1 rounded-full bg-[var(--tint-amber-bg)] px-3.5 font-['Inter'] text-[14px] font-extrabold text-[var(--accent)] ring-1 ring-[var(--tint-amber-border)] transition-all hover:bg-[var(--accent)] hover:text-[var(--on-gold)]"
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
        className={`relative flex flex-col overflow-hidden shadow-[0_18px_50px_rgba(4,5,14,0.6),0_0_60px_rgba(124,61,255,0.32)] ${className}`}
      >
        <GameArt
          title={game.title}
          tone="hero"
          className="relative h-[280px] w-full border-b border-white/20 sm:h-[340px]"
        >
          <span className="game-art-text px-6 text-center font-['Outfit'] text-5xl leading-none font-black tracking-tight select-none sm:text-7xl">
            {game.title}
          </span>
          <div className="absolute top-4 left-4 flex items-center gap-2">
            <Badge type="hot-spotlight" />
            <Badge type="rng-verified" />
          </div>
        </GameArt>

        <div className="flex flex-col p-6 sm:p-8">
          <div className="flex items-center justify-between">
            <h3 className="font-['Outfit'] text-3xl font-black text-white sm:text-4xl">
              {game.title}
            </h3>
            <StarRating rating={game.rating || 5} size={18} />
          </div>
          <p className="mt-3 font-['Inter'] text-[16px] leading-relaxed text-[var(--text-body-strong)] sm:text-[17px]">
            {game.description ||
              'The premier sweepstakes legend. Experience wallet transfers, rapid fire play, and automated password reset support directly in-game.'}
          </p>
          <div className="mt-6 flex items-center gap-4">
            <Button
              href={`/games/${game.slug}`}
              variant="primary-gradient"
              size="lg"
              onClick={onPlay ? () => onPlay(game) : undefined}
            >
              Play Now
            </Button>
            <Button href={`/games/${game.slug}`} variant="secondary-outline" size="lg">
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
          <GameArt
            title={game.title}
            tone={isCenterHero ? 'hero' : 'palette'}
            className={`relative w-full ${
              isCenterHero ? 'h-[220px] sm:h-[260px]' : 'h-[160px] sm:h-[180px]'
            }`}
          >
            <div className="game-art-text px-3 text-center font-['Outfit'] text-3xl font-black select-none">
              {game.title}
            </div>
            {isCenterHero && (
              <div className="absolute top-4 left-4">
                <Badge type="mega-jackpot" label="MEGA JACKPOT" />
              </div>
            )}
          </GameArt>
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
                <div className="truncate font-['Outfit'] text-lg font-bold text-white">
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
        <div className="relative h-[160px] w-full overflow-hidden rounded-xl border border-white/25">
          <GameArt
            title={game.title}
            className="h-full w-full transition-transform duration-300 group-hover:scale-105"
          >
            <span className="game-art-text px-3 text-center font-['Outfit'] text-2xl leading-tight font-black">
              {game.title}
            </span>
          </GameArt>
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
          <span className="font-['Inter'] font-bold text-[var(--accent)]">{formattedRtp}</span>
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
