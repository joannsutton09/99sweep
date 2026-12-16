import { describe, it, expect } from 'vitest';
import { existsSync } from 'node:fs';
import path from 'node:path';
import {
  allBlogPosts,
  indexableBlogPosts,
  getBlogPostBySlug,
  blogPostsForGame,
} from '@/content/blog';
import sitemap from '@/app/sitemap';
import { guides, getGuideBySlug, guidesForGame } from '@/content/guides';
import { gamesCatalogue } from '@/content/games-data';

const pub = (p: string) => path.join(process.cwd(), 'public', p);

const blogText = (p: (typeof allBlogPosts)[number]) => JSON.stringify(p.sections);
const guideText = (g: (typeof guides)[number]) => JSON.stringify([g.sections, g.faqs]);
const linksIn = (text: string) => [...text.matchAll(/\]\((\/[^)]*)\)/g)].map((m) => m[1]);

const gameSlugs = gamesCatalogue.map((g) => g.slug);
const isLiveLink = (l: string) =>
  ['/games', '/rules', '/responsible-gaming', '/affiliates', '/free-spin'].includes(l) ||
  (l.startsWith('/games/') && gameSlugs.includes(l.slice(7))) ||
  (l.startsWith('/guides/') && !!getGuideBySlug(l.slice(8))) ||
  (l.startsWith('/blog/') && !!getBlogPostBySlug(l.slice(6)));

describe('Blog dates', () => {
  it('uses honest dates: published when it went live, modified on the last edit, no 2025', () => {
    for (const p of allBlogPosts) {
      expect(p.datePublished).toBe('2026-11-04');
      expect(p.dateModified >= p.datePublished).toBe(true);
      expect(p.dateModified.startsWith('2026-')).toBe(true);
      expect(p.date).toBe('Nov 4, 2026');
      expect(JSON.stringify(p)).not.toMatch(/2025/);
    }
  });
});

describe('Cannibalization: start-playing post vs what-is guide', () => {
  const post = getBlogPostBySlug('complete-guide-to-sweepstakes-casinos')!;
  it('targets a distinct intent and links to the main explainer', () => {
    expect(post.title).toMatch(/start playing/i);
    expect(post.title).not.toMatch(/what is a sweepstakes casino/i);
    expect(linksIn(blogText(post))).toContain('/guides/what-is-a-sweepstakes-casino');
    expect(`${post.seoTitle ?? post.title} | 99Sweepstakes`.length).toBeLessThanOrEqual(60);
    expect(post.metaDescription!.length).toBeLessThanOrEqual(160);
  });
});

describe('Feature images', () => {
  it('every blog post and guide has hero + OG image files and descriptive alt text', () => {
    const items = [
      ...allBlogPosts.map((p) => ({
        slug: p.slug,
        image: p.image,
        og: p.ogImage,
        alt: p.imageAlt,
      })),
      ...guides.map((g) => ({ slug: g.slug, image: g.image, og: g.ogImage, alt: g.imageAlt })),
    ];
    expect(items.length).toBe(allBlogPosts.length + guides.length);
    for (const it of items) {
      expect(existsSync(pub(it.image)), it.image).toBe(true);
      expect(it.og.startsWith('https://99sweepstakes.com/images/feature/')).toBe(true);
      expect(existsSync(pub(it.og.replace('https://99sweepstakes.com', ''))), it.og).toBe(true);
      expect(it.alt.length).toBeGreaterThan(40);
    }
  });
});

describe('Internal linking', () => {
  it('every blog post links in the body to a guide, a game or rules, and only to live pages', () => {
    for (const p of allBlogPosts) {
      const links = linksIn(blogText(p));
      expect(links.length, `${p.slug} body links`).toBeGreaterThanOrEqual(3);
      expect(
        links.some((l) => l.startsWith('/guides/')),
        `${p.slug} guide link`,
      ).toBe(true);
      expect(links.includes('/rules'), `${p.slug} rules link`).toBe(true);
      links.forEach((l) => expect(isLiveLink(l), `${p.slug} -> ${l}`).toBe(true));
      expect(blogText(p)).not.toMatch(/panda-master|ultra-panda|13 games/i);
      p.relatedGuides.forEach((s) => expect(getGuideBySlug(s)).toBeDefined());
      p.relatedPosts.forEach((s) => expect(getBlogPostBySlug(s)).toBeDefined());
      p.relatedGames.forEach((s) => expect(gameSlugs).toContain(s));
      expect(p.relatedGuides.length + p.relatedPosts.length).toBeGreaterThanOrEqual(2);
    }
  });

  it('every guide links to related blog posts in the body and in the related block', () => {
    for (const g of guides) {
      const links = linksIn(guideText(g));
      expect(
        links.some((l) => l.startsWith('/blog/')),
        `${g.slug} blog link`,
      ).toBe(true);
      links.forEach((l) => expect(isLiveLink(l), `${g.slug} -> ${l}`).toBe(true));
      expect(g.relatedPosts.length).toBeGreaterThanOrEqual(2);
      g.relatedPosts.forEach((s) => expect(getBlogPostBySlug(s)).toBeDefined());
    }
  });

  it('leaves no orphan blog posts or guides (each is linked from another page)', () => {
    const inbound = new Map<string, Set<string>>();
    const add = (to: string, from: string) => {
      if (!inbound.has(to)) inbound.set(to, new Set());
      inbound.get(to)!.add(from);
    };
    for (const p of indexableBlogPosts) {
      [...linksIn(blogText(p))].forEach((l) => add(l, `/blog/${p.slug}`));
      p.relatedGuides.forEach((s) => add(`/guides/${s}`, `/blog/${p.slug}`));
      p.relatedPosts.forEach((s) => add(`/blog/${s}`, `/blog/${p.slug}`));
    }
    for (const g of guides) {
      linksIn(guideText(g)).forEach((l) => add(l, `/guides/${g.slug}`));
      g.relatedGuides.forEach((s) => add(`/guides/${s}`, `/guides/${g.slug}`));
      g.relatedPosts.forEach((s) => add(`/blog/${s}`, `/guides/${g.slug}`));
    }
    const targets = [
      ...indexableBlogPosts.map((p) => `/blog/${p.slug}`),
      ...guides.map((g) => `/guides/${g.slug}`),
    ];
    for (const t of targets) {
      const from = [...(inbound.get(t) ?? [])].filter((f) => f !== t);
      expect(from.length, `${t} inbound content links`).toBeGreaterThanOrEqual(2);
    }
  });

  it('game pages link to every guide and post that lists them', () => {
    for (const g of guides) {
      for (const slug of g.relatedGames) {
        if (g.onlyGame && g.onlyGame !== slug) continue;
        expect(guidesForGame(slug).map((x) => x.slug)).toContain(g.slug);
      }
    }
    for (const p of allBlogPosts) {
      for (const slug of p.relatedGames) {
        expect(blogPostsForGame(slug).map((x) => x.slug)).toContain(p.slug);
      }
    }
    expect(guidesForGame('fire-kirin').length).toBe(6);
    expect(guidesForGame('juwa2').map((x) => x.slug)).not.toContain('fire-kirin-how-to-add-money');
    expect(guidesForGame('juwa').map((x) => x.slug)).toContain('juwa-777-vs-juwa-2');
    expect(guidesForGame('juwa2').map((x) => x.slug)).toContain('juwa-777-vs-juwa-2');
    expect(guidesForGame('game-vault').map((x) => x.slug)).toContain('game-vault-999-guide');
    expect(guidesForGame('orion-stars').map((x) => x.slug)).not.toContain('game-vault-999-guide');
    expect(blogPostsForGame('fire-kirin').length).toBeGreaterThanOrEqual(2);
  });
});

describe('Accuracy: nothing contradicts the site rules', () => {
  it('uses one author, Olivia Jane Parker', () => {
    for (const p of allBlogPosts) expect(p.author).toBe('Olivia Jane Parker');
  });

  it('makes no claims about coin currencies, Cash App, weekend multiplier events or launch dates', () => {
    for (const p of allBlogPosts) {
      const text = JSON.stringify([p.title, p.excerpt, p.metaDescription, p.sections]);
      expect(text, p.slug).not.toMatch(
        /gold coin|sweeps coin|cash ?app|cashtag|double|2x|multiplier|now live|thrilled|officially landed/i,
      );
    }
  });

  it('keeps the noindex bonuses post out of the sitemap, blog index data and related blocks', () => {
    const noindex = allBlogPosts.filter((p) => p.noindex).map((p) => p.slug);
    expect(noindex).toEqual(['weekend-promotions-double-sweeps-coins-event']);
    const urls = sitemap().map((m) => m.url);
    for (const slug of noindex) {
      expect(urls).not.toContain(`https://99sweepstakes.com/blog/${slug}`);
      for (const p of indexableBlogPosts) expect(p.relatedPosts).not.toContain(slug);
      for (const g of guides) expect(g.relatedPosts).not.toContain(slug);
      expect(JSON.stringify(indexableBlogPosts.map((p) => p.sections))).not.toContain(slug);
    }
  });
});

describe('Dec 14 refresh: start post (login), RTP post, referral post', () => {
  const words = (p: (typeof allBlogPosts)[number]) =>
    [
      p.title,
      ...p.sections.flatMap((s) => [s.heading ?? '', ...s.paragraphs, ...(s.list?.items ?? [])]),
    ]
      .join(' ')
      .split(/\s+/)
      .filter(Boolean).length;
  const start = getBlogPostBySlug('complete-guide-to-sweepstakes-casinos')!;
  const rtp = getBlogPostBySlug('understanding-rtp-what-every-player-should-know')!;
  const ref = getBlogPostBySlug('referral-program-tips-for-affiliates')!;
  const anchorsTo = (target: string) => {
    const texts = [...allBlogPosts.map(blogText), ...guides.map(guideText)].join(' ');
    return [...texts.matchAll(/\[([^\[\]]+)\]\((\/[^)]*)\)/g)]
      .filter((m) => m[2] === target)
      .map((m) => m[1]);
  };

  it('dates the three edited posts honestly (2026-12-14) and keeps datePublished', () => {
    for (const p of [start, rtp, ref]) {
      expect(p.dateModified).toBe('2026-12-14');
      expect(p.datePublished).toBe('2026-11-04');
    }
  });

  it('start post absorbs the sign-up / login intent instead of a new guide', () => {
    expect(words(start)).toBeGreaterThanOrEqual(1000);
    expect(`${start.seoTitle} | 99Sweepstakes`).toMatch(/login/i);
    const headings = start.sections.map((s) => s.heading ?? '');
    expect(headings).toEqual(
      expect.arrayContaining([
        'Step 2: Ask our team for your game login',
        'Step 3: Sign in and keep your login private',
        'If your login does not work',
      ]),
    );
    expect(linksIn(blogText(start))).toEqual(
      expect.arrayContaining([
        '/games/ultra-thunder',
        '/guides/fire-kirin-official-download',
        '/guides/game-vault-999-guide',
        '/guides/how-to-cash-out-sweepstakes-games',
        '/rules',
      ]),
    );
    expect(getGuideBySlug('how-to-sign-up-for-sweepstakes-games')).toBeUndefined();
  });

  it('start post gets varied in-body anchors from guides and posts', () => {
    const anchors = anchorsTo('/blog/complete-guide-to-sweepstakes-casinos');
    expect(new Set(anchors).size).toBeGreaterThanOrEqual(6);
    expect(anchors).toEqual(
      expect.arrayContaining([
        'what to do if your login does not work',
        'how to get a game login from our team',
        'getting your login and making a first deposit',
        'how to get a login and start playing',
      ]),
    );
  });

  it('RTP and referral posts are substantive and stay within site facts', () => {
    expect(words(rtp)).toBeGreaterThanOrEqual(550);
    expect(words(ref)).toBeGreaterThanOrEqual(450);
    for (const p of [start, rtp, ref]) {
      const text = JSON.stringify([p.title, p.excerpt, p.metaDescription, p.sections]);
      const pct = [...text.matchAll(/\d+(?:\.\d+)?%/g)].map((m) => m[0]);
      for (const x of pct) expect(['10%', '100%', '5%'], `${p.slug}: ${x}`).toContain(x);
      const dollars = [...text.matchAll(/\$\d+(?:,\d{3})*/g)].map((m) => m[0]);
      for (const d of dollars)
        expect(['$10', '$20', '$30', '$300'], `${p.slug}: ${d}`).toContain(d);
      expect(text, p.slug).not.toMatch(/https?:\/\/|panda master|\b13 games|guaranteed win|4k/i);
    }
    for (const p of [start, rtp]) {
      expect(JSON.stringify(p.sections)).not.toMatch(/no[- ]deposit/i);
    }
    expect(linksIn(blogText(ref))).toEqual(
      expect.arrayContaining([
        '/affiliates',
        '/rules',
        '/free-spin',
        '/blog/complete-guide-to-sweepstakes-casinos',
        '/blog/understanding-rtp-what-every-player-should-know',
      ]),
    );
    expect(linksIn(blogText(rtp))).toContain('/guides/how-to-cash-out-sweepstakes-games');
  });
});
