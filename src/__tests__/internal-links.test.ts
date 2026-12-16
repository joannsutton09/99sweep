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
import { allSitemapEntries, SITE_URL } from '@/lib/sitemap-data';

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

  it('links the sweepstakes fish games guide from /rules, the fish-table guide and fish-table game pages', () => {
    const slug = 'sweepstakes-fish-games';
    expect(rulesLinks).toContain(`/guides/${slug}`);
    expect(linksIn(JSON.stringify(getGuideBySlug('how-fish-table-games-work')!.sections))).toContain(
      `/guides/${slug}`,
    );
    for (const s of [
      'fire-kirin',
      'orion-stars',
      'juwa',
      'juwa2',
      'milky-way',
      'game-vault',
      'ultra-thunder',
      'dragon-fury',
      'royal-treasure',
      'estar',
      'vegas-sweeps',
      'game-room',
    ])
      expect(gamePageGuides(s), s).toContain(slug);
    // Cash Machine lists slots and arcade games, not fish games.
    expect(gamePageGuides('cash-machine')).not.toContain(slug);
  });

  it('rules-in-practice and about links point at live pages, each linked once', () => {
    for (const href of rulesLinks) {
      if (href.startsWith('/guides/')) expect(getGuideBySlug(href.slice(8)), href).toBeDefined();
      else if (href.startsWith('/blog/'))
        expect(getBlogPostBySlug(href.slice(6)), href).toBeDefined();
      else expect(['/guides', '/free-spin', '/affiliates'], href).toContain(href);
    }
    expect(new Set(rulesLinks).size).toBe(rulesLinks.length);
    expect(aboutOffers.map((o) => o.href)).toEqual(expect.arrayContaining(['/guides', '/blog']));
    expect(rulesInPractice.join(' ')).not.toMatch(
      /ultra-panda\b(?!-now)|panda master|13 games|sweeps coins|gold coins/i,
    );
  });

  // 2026-12-13 sitewide QA: every inline link in content data must point at a final 200 URL
  // (no redirect sources, retired slugs or unknown paths), and the newest pages need
  // in-body links from several other pages, not only cards and strips.
  const indexable = allSitemapEntries().map((e) => e.url.replace(SITE_URL, '') || '/');
  const liveNoindex = [
    '/responsible-gaming',
    '/terms',
    '/privacy',
    '/sweepstakes-rules',
    '/game-fairness',
    '/rng-certification',
  ];
  const bodySources: Record<string, string> = {
    ...Object.fromEntries(guides.map((g) => [`/guides/${g.slug}`, JSON.stringify(g.sections)])),
    ...Object.fromEntries(
      indexableBlogPosts.map((p) => [`/blog/${p.slug}`, JSON.stringify(p.sections)]),
    ),
    ...Object.fromEntries(
      Object.entries(gameExtras).map(([s, x]) => [`/games/${s}`, JSON.stringify(x.sections)]),
    ),
    '/rules': rulesInPractice.join(' '),
  };
  const bodyInbound = (path: string) =>
    Object.entries(bodySources)
      .filter(([src, text]) => src !== path && linksIn(text).includes(path))
      .map(([src]) => src);

  it('inline content links only point at final live URLs (no redirects or unknown paths)', () => {
    for (const [src, text] of Object.entries(bodySources)) {
      for (const href of linksIn(text)) {
        const path = href.split('#')[0];
        expect(indexable.includes(path) || liveNoindex.includes(path), `${src} -> ${href}`).toBe(
          true,
        );
        expect(path, `${src} -> ${href}`).not.toMatch(
          /\/$|\/games\/(ultra-panda|panda-master|e-game|egame|golden-treasure|v-blink|vblink)$/,
        );
      }
    }
  });

  it('newest pages have in-body links from at least 4 other pages', () => {
    for (const path of [
      '/guides/sweepstakes-fish-games',
      '/guides/how-to-cash-out-sweepstakes-games',
      '/guides/fire-kirin-official-download',
      '/games/estar',
      '/games/royal-treasure',
    ]) {
      expect(
        bodyInbound(path).length,
        `${path}: ${bodyInbound(path).join(', ')}`,
      ).toBeGreaterThanOrEqual(4);
    }
  });

  it('/free-spin and /affiliates are linked in body copy, not only from nav, footer and /about', () => {
    expect(bodyInbound('/free-spin')).toEqual(
      expect.arrayContaining(['/rules', '/guides/how-to-cash-out-sweepstakes-games']),
    );
    expect(bodyInbound('/affiliates')).toEqual(
      expect.arrayContaining(['/rules', '/blog/referral-program-tips-for-affiliates']),
    );
  });
});
