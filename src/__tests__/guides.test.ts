import { describe, it, expect } from 'vitest';
import { getBlogPostBySlug } from '@/content/blog';
import { guides, getGuideBySlug, guideWordCount } from '@/content/guides';
import { gamesCatalogue } from '@/content/games-data';
import { gameExtras } from '@/content/game-extras';
import sitemap from '@/app/sitemap';

const allText = (g: (typeof guides)[number]) =>
  JSON.stringify([g.sections, g.faqs, g.summary, g.title, g.metaDescription]);

describe('Guides content', () => {
  it('publishes the week-1 guides and the W3 guides with the planned slugs', () => {
    expect(guides.map((g) => g.slug)).toEqual([
      'how-fish-table-games-work',
      'what-is-a-sweepstakes-casino',
      'fire-kirin-how-to-add-money',
      'juwa-777-vs-juwa-2',
      'game-vault-999-guide',
    ]);
  });

  it('has unique titles and meta descriptions within length limits', () => {
    expect(new Set(guides.map((g) => g.seoTitle)).size).toBe(guides.length);
    for (const g of guides) {
      expect(g.seoTitle.length).toBeLessThanOrEqual(62);
      expect(g.metaDescription.length).toBeLessThanOrEqual(160);
      expect(g.faqs.length).toBeGreaterThanOrEqual(4);
    }
  });

  it('is long enough to be useful (900+ words) and not padded (under 1500)', () => {
    for (const g of guides) {
      const n = guideWordCount(g);
      expect(n).toBeGreaterThanOrEqual(900);
      expect(n).toBeLessThanOrEqual(1500);
    }
  });

  it('only links to live internal pages and never to retired slugs', () => {
    const gameSlugs = gamesCatalogue.map((g) => g.slug);
    const guideSlugs = guides.map((g) => g.slug);
    const fixed = ['/games', '/rules', '/responsible-gaming', '/guides'];
    for (const g of guides) {
      const links = [...allText(g).matchAll(/\]\((\/[^)]*)\)/g)].map((m) => m[1]);
      for (const l of links) {
        const ok =
          fixed.includes(l) ||
          (l.startsWith('/games/') && gameSlugs.includes(l.slice(7))) ||
          (l.startsWith('/guides/') && guideSlugs.includes(l.slice(8))) ||
          (l.startsWith('/blog/') && !!getBlogPostBySlug(l.slice(6)));
        expect(ok, `${g.slug} links to ${l}`).toBe(true);
      }
      expect(allText(g)).not.toMatch(/panda-master|ultra-panda|13 games/i);
      g.relatedGuides.forEach((s) => expect(getGuideBySlug(s)).toBeDefined());
      g.relatedGames.forEach((s) => expect(gameSlugs).toContain(s));
    }
  });

  it('makes no payout, income or percentage-return claims', () => {
    for (const g of guides) {
      expect(allText(g)).not.toMatch(
        /you will win|earn \$|make money fast|rtp of|payout rate of|\d+% payout/i,
      );
    }
  });

  it('adds only the live guide URLs to the sitemap (not the noindex /guides index)', () => {
    const urls = sitemap().map((m) => m.url);
    for (const g of guides) expect(urls).toContain(`https://99sweepstakes.com/guides/${g.slug}`);
    expect(urls).not.toContain('https://99sweepstakes.com/guides');
  });

  it('gives Fire Kirin its own page copy', () => {
    const fk = gameExtras['fire-kirin'];
    expect(fk.sections && fk.sections.length).toBeGreaterThanOrEqual(4);
    expect(fk.faqs && fk.faqs.length).toBeGreaterThanOrEqual(4);
    (fk.guides ?? []).forEach((s) => expect(getGuideBySlug(s)).toBeDefined());
  });
});
