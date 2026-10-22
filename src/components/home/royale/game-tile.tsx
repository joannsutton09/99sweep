import Image from 'next/image';
import type { HomeGame } from '@/content/home-games';

/** Official logo inside a rounded tile with a soft glow frame. Artwork is never altered. */
export function GameTile({
  game,
  sizes = '160px',
  priority = false,
  className = '',
}: {
  game: HomeGame;
  sizes?: string;
  priority?: boolean;
  className?: string;
}) {
  return (
    <div
      className={`royale-tile relative aspect-square overflow-hidden rounded-2xl ${className}`}
      style={{ backgroundColor: game.tileBg }}
    >
      <Image
        src={game.logo}
        alt={`${game.name}${game.formerly ? ` (formerly ${game.formerly})` : ''} sweepstakes game logo`}
        fill
        sizes={sizes}
        priority={priority}
        className="object-contain"
      />
    </div>
  );
}

export function GameBadge({ kind }: { kind: 'hot' | 'new' }) {
  return kind === 'hot' ? (
    <span className="bg-royale-orange rounded-full px-2 py-0.5 text-[10px] font-extrabold tracking-wider text-[#1a0700] uppercase shadow-[0_0_12px_rgba(255,106,31,0.6)]">
      Hot
    </span>
  ) : (
    <span className="bg-royale-cyan rounded-full px-2 py-0.5 text-[10px] font-extrabold tracking-wider text-[#00222a] uppercase shadow-[0_0_12px_rgba(34,227,255,0.6)]">
      New
    </span>
  );
}
