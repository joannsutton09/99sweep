import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { GlassCard } from '@/components/ui/glass-card';
import { Button } from '@/components/ui/button';
import { GameLogo } from '@/components/game/game-art';
import { FavoriteButton } from '@/components/game/favorite-button';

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
  /** Load the logo eagerly with high priority (first cards in the first screen). */
  priority?: boolean;
}

const logoOf = (game: GameItem) => game.logo || `/games/${game.slug}.webp`;
const altOf = (game: GameItem) => game.logoAlt || `${game.title} logo`;

export const GameCard: React.FC<GameCardProps> = ({
  game,
  variant = 'catalogue',
  className = '',
  onPlay,
  priority = false,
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

  return (
    <GlassCard
      radius={variant === 'home-grid' ? 24 : 20}
      hoverable
      className={`group relative flex flex-col justify-between overflow-hidden p-3.5 sm:p-4 ${className}`}
    >
      <FavoriteButton
        slug={game.slug}
        title={game.title}
        className="absolute top-5 right-5 z-10"
      />
      <Link href={`/games/${game.slug}`} className="block">
        <GameLogo
          bg={game.tileBg}
          src={logoOf(game)}
          alt={altOf(game)}
          priority={priority}
          sizes="(max-width: 768px) 45vw, (max-width: 1024px) 30vw, 260px"
          className="w-full rounded-xl border border-white/20 transition-transform duration-300 group-hover:scale-[1.02]"
        />
        <h3 className="mt-3.5 font-['Outfit'] text-lg font-extrabold text-white group-hover:text-[var(--accent)]">
          {game.title}
        </h3>
      </Link>
      <div
        className="mt-4 flex flex-col gap-2"
        data-track-cta="Play Now"
        data-track-location={`Games Catalogue: ${game.title}`}
      >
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
        <Link
          href={`/games/${game.slug}`}
          className="flex min-h-[44px] items-center justify-center rounded-xl font-['Inter'] text-[14px] font-bold text-[var(--text-body)] underline-offset-4 hover:text-white hover:underline"
          aria-label={`${game.title} details and rules`}
        >
          Details
        </Link>
      </div>
    </GlassCard>
  );
};
