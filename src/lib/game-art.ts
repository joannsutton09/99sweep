import { gamesCatalogue } from '@/content/games-data';

/**
 * Deterministic per-game placeholder art. Games in the catalogue take the
 * palette matching their position (so neighbouring cards always differ);
 * any other title falls back to a stable hash. Palettes are the `game-art-*`
 * classes in globals.css.
 */
export const GAME_ART_PALETTES = 8;

export function gameArtClass(key: string): string {
  const index = gamesCatalogue.findIndex((g) => g.title === key);
  if (index >= 0) return `game-art-${index % GAME_ART_PALETTES}`;
  let hash = 0;
  for (let i = 0; i < key.length; i += 1) hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  return `game-art-${hash % GAME_ART_PALETTES}`;
}

export function gameInitials(title: string): string {
  return title.slice(0, 2).toUpperCase();
}
