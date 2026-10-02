/**
 * 99sweepstakes.com - Games Query & Filter Helper
 * Provides server and client query handling with URL param alignment
 */

import { gamesCatalogue, GameDetailItem } from '@/content/games-data';

export interface GamesQueryParams {
  category?: string;
  q?: string;
  page?: number;
  pageSize?: number;
}

export interface PaginatedGamesResult {
  games: GameDetailItem[];
  total: number;
  totalPages: number;
  currentPage: number;
  pageSize: number;
}

export function filterAndPaginateGames({
  category = 'all',
  q = '',
  page = 1,
  pageSize = 12,
}: GamesQueryParams = {}): PaginatedGamesResult {
  let filtered = [...gamesCatalogue];

  // 1. Category Filter
  const normalizedCategory = category.toLowerCase().trim();
  if (normalizedCategory && normalizedCategory !== 'all') {
    filtered = filtered.filter((game) => {
      const genre = (game.genre || '').toLowerCase();
      const badge = (game.badge || '').toLowerCase();

      if (normalizedCategory === 'slots') return genre.includes('slot');
      if (normalizedCategory === 'table' || normalizedCategory === 'table games')
        return genre.includes('table');
      if (normalizedCategory === 'jackpot' || normalizedCategory === 'jackpots')
        return genre.includes('jackpot');
      if (normalizedCategory === 'new') return badge.includes('new');
      if (normalizedCategory === 'popular') return badge.includes('popular') || game.rating! >= 4.8;

      return genre.includes(normalizedCategory);
    });
  }

  // 2. Search Query (debounced in UI, case-insensitive title search)
  const normalizedQuery = q.toLowerCase().trim();
  if (normalizedQuery) {
    filtered = filtered.filter(
      (game) =>
        game.title.toLowerCase().includes(normalizedQuery) ||
        (game.description && game.description.toLowerCase().includes(normalizedQuery)) ||
        (game.genre && game.genre.toLowerCase().includes(normalizedQuery))
    );
  }

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = Math.max(1, Math.min(page, totalPages));
  const startIndex = (currentPage - 1) * pageSize;
  const paginatedGames = filtered.slice(startIndex, startIndex + pageSize);

  return {
    games: paginatedGames,
    total,
    totalPages,
    currentPage,
    pageSize,
  };
}

export function getGameBySlug(slug: string): GameDetailItem | undefined {
  return gamesCatalogue.find((game) => game.slug === slug);
}

export function getSimilarGames(game: GameDetailItem, limit: number = 4): GameDetailItem[] {
  if (game.similarSlugs && game.similarSlugs.length > 0) {
    const list = game.similarSlugs
      .map((slug) => gamesCatalogue.find((g) => g.slug === slug))
      .filter((g): g is GameDetailItem => Boolean(g));
    if (list.length >= limit) return list.slice(0, limit);
  }

  // Fallback similar games by genre
  return gamesCatalogue
    .filter((g) => g.slug !== game.slug)
    .sort((a, b) => (b.rating || 0) - (a.rating || 0))
    .slice(0, limit);
}

export function getAllGameSlugs(): string[] {
  return gamesCatalogue.map((game) => game.slug);
}
