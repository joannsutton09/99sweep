import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { searchGames, getGameBySlug, getOtherGames, getAllGameSlugs } from '@/lib/games';
import { gamesCatalogue } from '@/content/games-data';

describe('Games catalogue', () => {
  it('has exactly 13 games with unique slugs', () => {
    expect(gamesCatalogue).toHaveLength(13);
    expect(new Set(getAllGameSlugs()).size).toBe(13);
  });

  it('every game has a logo file and alt text', () => {
    for (const g of gamesCatalogue) {
      expect(fs.existsSync(path.join(process.cwd(), 'public', g.logo))).toBe(true);
      expect(g.logoAlt).toContain(g.title);
      expect(g.seoTitle.length).toBeLessThanOrEqual(60);
      expect(g.metaDescription.length).toBeLessThanOrEqual(155);
    }
  });

  it('includes Fire Kirin and the live slugs', () => {
    for (const slug of [
      'ultra-thunder',
      'vegas-sweeps',
      'orion-stars',
      'milky-way',
      'game-vault',
      'game-room',
      'juwa',
      'juwa2',
      'dragon-fury',
      'royal-treasure',
      'estar',
      'cash-machine',
      'fire-kirin',
    ]) {
      expect(getGameBySlug(slug)).toBeDefined();
    }
  });

  it('searches by title, ignoring punctuation', () => {
    expect(searchGames('dragonfury').map((g) => g.slug)).toEqual(['dragon-fury']);
    expect(searchGames('juwa')).toHaveLength(2);
    expect(searchGames('')).toHaveLength(13);
  });

  it('returns other games excluding the current one', () => {
    const g = getGameBySlug('juwa')!;
    const others = getOtherGames(g, 4);
    expect(others).toHaveLength(4);
    expect(others.find((o) => o.slug === 'juwa')).toBeUndefined();
  });
});
