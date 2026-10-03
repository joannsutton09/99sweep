import React from 'react';
import { gameArtClass } from '@/lib/game-art';

export interface GameArtProps {
  /** Game title; decides the hue so every game keeps its own colour. */
  title: string;
  /** `hero` = purple -> magenta -> gold featured art. */
  tone?: 'palette' | 'hero';
  className?: string;
  children?: React.ReactNode;
}

/** Vivid placeholder cover with CSS-only light rays and sparkles (no images). */
export const GameArt: React.FC<GameArtProps> = ({
  title,
  tone = 'palette',
  className = '',
  children,
}) => {
  const hue = tone === 'hero' ? 'game-art-hero' : gameArtClass(title);
  return (
    <div className={`${hue} game-art-fx flex items-center justify-center ${className}`}>
      {children}
    </div>
  );
};
