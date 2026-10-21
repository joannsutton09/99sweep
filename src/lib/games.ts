/**
 * 99sweepstakes.com - Games query helpers (13-game catalogue, search only)
 */

import { gamesCatalogue, GameDetailItem } from '@/content/games-data';

export function searchGames(q: string = ''): GameDetailItem[] {
  const query = q.toLowerCase().trim();
  if (!query) return gamesCatalogue;
  const compact = query.replace(/[^a-z0-9]/g, '');
  return gamesCatalogue.filter((game) => {
    const title = game.title.toLowerCase();
    return title.includes(query) || title.replace(/[^a-z0-9]/g, '').includes(compact);
  });
}

export function getGameBySlug(slug: string): GameDetailItem | undefined {
  return gamesCatalogue.find((game) => game.slug === slug);
}

export function getOtherGames(game: GameDetailItem, limit: number = 4): GameDetailItem[] {
  const idx = gamesCatalogue.findIndex((g) => g.slug === game.slug);
  const out: GameDetailItem[] = [];
  for (let i = 1; out.length < limit && i < gamesCatalogue.length; i += 1) {
    out.push(gamesCatalogue[(idx + i) % gamesCatalogue.length]);
  }
  return out;
}

export function getAllGameSlugs(): string[] {
  return gamesCatalogue.map((game) => game.slug);
}
