/**
 * Internal linking (plan item W2): every guide and every indexable blog post must be
 * reachable from the strong, already-indexed pages (/, /games, /blog, /rules, /about and
 * the game pages). Mirrors what those pages render from content data.
 */
import { describe, it, expect } from 'vitest';
import { guides, guidesForGame, getGuideBySlug } from '@/content/guides';
import { indexableBlogPosts, blogPostsForGame, getBlogPostBySlug } from '@/content/blog';
import { gamesCatalogue } from '@/content/games-data';
import { gameExtras } from '@/content/game-extras';
import { templateGameGuides } from '@/content/game-page';
import { rulesInPractice } from '@/content/rules';
import { aboutOffers } from '@/content/about';

const MIN_GUIDE_INBOUND = 4;
const MIN_POST_INBOUND = 2;
const linksIn = (text: string) => [...text.matchAll(/\]\((\/[^)]*)\)/g)].map((m) => m[1]);
const rulesLinks = rulesInPractice.flatMap(linksIn);

/** Guide slugs shown on a game page (same logic as app/games/[slug]/page.tsx). */
const gamePageGuides = (slug: string) => [
  ...new Set([
    ...(gameExtras[slug]?.guides ?? templateGameGuides[slug] ?? []),
    ...guidesForGame(slug).map((g) => g.slug),
  ]),
];

describe('internal links to guides and posts', () => {
  it('every game page shows at least one guide', () => {
    for (const g of gamesCatalogue) {
      const list = gamePageGuides(g.slug);
      expect(list.length, g.slug).toBeGreaterThan(0);
      for (const s of list) expect(getGuideBySlug(s), `${g.slug} -> ${s}`).toBeDefined();
    }
  });

  it(`every guide has >= ${MIN_GUIDE_INBOUND} inbound links from indexed pages`, () => {
    for (const guide of guides) {
      const path = `/guides/${guide.slug}`;
      // /, /games and /blog render every guide (home guides section + GuidesStrip).
      const sources = new Set(['/', '/games', '/blog']);
      for (const g of gamesCatalogue) {
        if (gamePageGuides(g.slug).includes(guide.slug)) sources.add(`/games/${g.slug}`);
      }
      if (rulesLinks.includes(path)) sources.add('/rules');
      expect(sources.size, guide.slug).toBeGreaterThanOrEqual(MIN_GUIDE_INBOUND);
    }
  });

  it(`every indexable post has >= ${MIN_POST_INBOUND} inbound links from indexed pages`, () => {
    for (const post of indexableBlogPosts) {
      const sources = new Set(['/blog']);
      for (const g of gamesCatalogue) {
        if (blogPostsForGame(g.slug).some((p) => p.slug === post.slug)) sources.add(g.slug);
      }
      if (rulesLinks.includes(`/blog/${post.slug}`)) sources.add('/rules');
      expect(sources.size, post.slug).toBeGreaterThanOrEqual(MIN_POST_INBOUND);
    }
  });

  it('links the Fire Kirin official-download guide from the Fire Kirin page, deposit guide and Fire Kirin post', () => {
    const slug = 'fire-kirin-official-download';
    expect(gamePageGuides('fire-kirin')).toContain(slug);
    expect(linksIn(JSON.stringify(gameExtras['fire-kirin'].sections))).toContain(`/guides/${slug}`);
    expect(getGuideBySlug('fire-kirin-how-to-add-money')!.relatedGuides).toContain(slug);
    expect(getBlogPostBySlug('new-game-alert-fire-kirin-now-live')!.relatedGuides).toContain(slug);
    for (const g of gamesCatalogue.filter((x) => x.slug !== 'fire-kirin')) {
      expect(gamePageGuides(g.slug), g.slug).not.toContain(slug);
    }
  });

  it('links the cash-out guide from /rules, the deposit guide, the redemptions post and fish-table game pages', () => {
    const slug = 'how-to-cash-out-sweepstakes-games';
    expect(rulesLinks).toContain(`/guides/${slug}`);
    expect(getGuideBySlug('fire-kirin-how-to-add-money')!.relatedGuides).toContain(slug);
    expect(getBlogPostBySlug('how-cash-app-withdrawals-work')!.relatedGuides).toContain(slug);
    for (const s of ['fire-kirin', 'orion-stars', 'juwa2'])
      expect(gamePageGuides(s), s).toContain(slug);
    expect(linksIn(JSON.stringify(gameExtras['ultra-thunder'].sections))).toContain(
      `/guides/${slug}`,
    );
  });

  it('rules-in-practice and about links point at live pages, each linked once', () => {
    for (const href of rulesLinks) {
      if (href.startsWith('/guides/')) expect(getGuideBySlug(href.slice(8)), href).toBeDefined();
      else if (href.startsWith('/blog/'))
        expect(getBlogPostBySlug(href.slice(6)), href).toBeDefined();
      else expect(href).toBe('/guides');
    }
    expect(new Set(rulesLinks).size).toBe(rulesLinks.length);
    expect(aboutOffers.map((o) => o.href)).toEqual(expect.arrayContaining(['/guides', '/blog']));
    expect(rulesInPractice.join(' ')).not.toMatch(
      /ultra-panda\b(?!-now)|panda master|13 games|sweeps coins|gold coins/i,
    );
  });
});
