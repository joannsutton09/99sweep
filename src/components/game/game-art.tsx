import React from 'react';
import Image from 'next/image';

export interface GameLogoProps {
  src: string;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
  /** Background colour matching the logo artwork. */
  bg?: string;
}

/** Game tile art (official logo composed onto its colour-gradient tile). Fills the tile, rounded, no frame. */
export const GameLogo: React.FC<GameLogoProps> = ({
  src,
  alt,
  className = '',
  sizes = '(max-width: 640px) 100vw, 300px',
  priority = false,
}) => (
  <div
    className={`game-tile-art relative aspect-square overflow-hidden ${className}`}
    style={{ borderRadius: '12.5%' }}
  >
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      loading={priority ? undefined : 'lazy'}
      quality={90}
      className="object-cover"
    />
  </div>
);
