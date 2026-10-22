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

/** Client-supplied game logo on a square canvas (artwork is never altered). */
export const GameLogo: React.FC<GameLogoProps> = ({
  src,
  alt,
  className = '',
  sizes = '(max-width: 640px) 100vw, 300px',
  priority = false,
  bg = '#f7f7f7',
}) => (
  <div
    className={`relative aspect-square overflow-hidden ${className}`}
    style={{ backgroundColor: bg }}
  >
    <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className="object-contain" />
  </div>
);
