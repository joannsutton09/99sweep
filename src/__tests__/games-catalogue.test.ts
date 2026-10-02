import { describe, it, expect } from 'vitest';
import {
  filterAndPaginateGames,
  getGameBySlug,
  getSimilarGames,
  getAllGameSlugs,
} from '@/lib/games';

describe('Games Catalogue Logic', () => {
  it('returns all 12 games by default', () => {
    const result = filterAndPaginateGames();
    expect(result.total).toBe(12);
    expect(result.games.length).toBe(12);
    expect(result.currentPage).toBe(1);
    expect(result.totalPages).toBe(1);
  });

  it('filters games by category (slots)', () => {
    const result = filterAndPaginateGames({ category: 'slots' });
    expect(result.total).toBeGreaterThan(0);
    result.games.forEach((game) => {
      expect((game.genre || '').toLowerCase()).toContain('slot');
    });
  });

  it('filters games by category (table games)', () => {
    const result = filterAndPaginateGames({ category: 'table' });
    expect(result.total).toBeGreaterThan(0);
    result.games.forEach((game) => {
      expect((game.genre || '').toLowerCase()).toContain('table');
    });
  });

  it('filters games by category (jackpot)', () => {
    const result = filterAndPaginateGames({ category: 'jackpot' });
    expect(result.total).toBeGreaterThan(0);
    result.games.forEach((game) => {
      expect((game.genre || '').toLowerCase()).toContain('jackpot');
    });
  });

  it('filters games by search query (case-insensitive)', () => {
    const result = filterAndPaginateGames({ q: 'juwa' });
    expect(result.total).toBe(1);
    expect(result.games[0].slug).toBe('juwa-2-0');
  });

  it('returns empty array when search query does not match', () => {
    const result = filterAndPaginateGames({ q: 'non-existent-game-xyz' });
    expect(result.total).toBe(0);
    expect(result.games.length).toBe(0);
  });

  it('paginates correctly when pageSize is smaller than total', () => {
    const page1 = filterAndPaginateGames({ pageSize: 4, page: 1 });
    expect(page1.games.length).toBe(4);
    expect(page1.totalPages).toBe(3);
    expect(page1.currentPage).toBe(1);

    const page2 = filterAndPaginateGames({ pageSize: 4, page: 2 });
    expect(page2.games.length).toBe(4);
    expect(page2.currentPage).toBe(2);
    expect(page2.games[0].slug).not.toBe(page1.games[0].slug);
  });

  it('retrieves game by slug', () => {
    const juwa = getGameBySlug('juwa-2-0');
    expect(juwa).toBeDefined();
    expect(juwa?.title).toBe('Juwa 2.0');
    expect(juwa?.features.length).toBe(4);
    expect(juwa?.specs.length).toBe(6);
  });

  it('retrieves similar games for a given game', () => {
    const juwa = getGameBySlug('juwa-2-0');
    expect(juwa).toBeDefined();
    if (juwa) {
      const similar = getSimilarGames(juwa, 4);
      expect(similar.length).toBe(4);
      similar.forEach((g) => {
        expect(g.slug).not.toBe(juwa.slug);
      });
    }
  });

  it('lists all 12 game slugs', () => {
    const slugs = getAllGameSlugs();
    expect(slugs.length).toBe(12);
    expect(slugs).toContain('juwa-2-0');
    expect(slugs).toContain('milky-ways');
    expect(slugs).toContain('golden-treasure');
  });
});
