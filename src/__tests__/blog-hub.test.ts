/**
 * /blog hub strengthening (Dec 20, 2026): checks the grouped blog hub on the prerendered page:
 * word count, every indexable post linked exactly once, no noindex post, no pagination, topic H2s,
 * FAQ schema matching the visible FAQs, canonical, feature/OG image, items-start grids and banned terms.
 */
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { allBlogPosts, indexableBlogPosts, featuredBlogPost } from '@/content/blog';
import {
  blogHubGroups,
  blogHubFaqs,
  blogHubIntro,
  BLOG_HUB_IMAGE,
  BLOG_HUB_IMAGE_ALT,
} from '@/content/blog-hub';

const APP = path.join(process.cwd(), '.next', 'server', 'app');
const built = fs.existsSync(path.join(APP, 'blog.html'));
const html = built ? fs.readFileSync(path.join(APP, 'blog.html'), 'utf8') : '';
const mainOf = (h: string) => h.match(/<main[\s\S]*?<\/main>/)?.[0] ?? h;
const decode = (s: string) =>
  s
    .replace(/&#x27;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/&[a-z#0-9]+;/g, ' ');
const textOf = (h: string) =>
  decode(
    h
      .replace(/<script[\s\S]*?<\/script>/g, '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/</g, ' '),
  )
    .split(/\s+/)
    .filter(Boolean);

const BANNED =
  /13 games|panda master|panda-master|\/games\/ultra-panda|\/games\/panda|near me|\bnearby\b|fire ?kirin\.xyz|no[- ]deposit bonus|sweeps coins|gold coins|\bguarantee(d)? (win|payout)|you will win|earn \$/i;

const NOINDEX_SLUG = 'weekend-promotions-double-sweeps-coins-event';

describe('/blog hub', () => {
  it('groups every indexable post exactly once and never the noindex post', () => {
    const listed = [featuredBlogPost.slug, ...blogHubGroups.flatMap((g) => g.posts)];
    expect([...listed].sort()).toEqual(indexableBlogPosts.map((p) => p.slug).sort());
    expect(new Set(listed).size).toBe(listed.length);
    expect(listed).not.toContain(NOINDEX_SLUG);
    expect(allBlogPosts.some((p) => p.slug === NOINDEX_SLUG && p.noindex)).toBe(true);
    expect(blogHubGroups.length).toBeGreaterThanOrEqual(2);
    expect(blogHubGroups.length).toBeLessThanOrEqual(3);
  });

  it('has a multi-paragraph intro and 3-4 plain-text FAQs', () => {
    expect(blogHubIntro.length).toBeGreaterThanOrEqual(2);
    expect(blogHubFaqs.length).toBeGreaterThanOrEqual(3);
    expect(blogHubFaqs.length).toBeLessThanOrEqual(4);
    for (const f of blogHubFaqs) expect(f.answer).not.toMatch(/\]\(\/|</);
  });

  it('keeps the hub copy free of banned terms and unofficial links', () => {
    const all = JSON.stringify([blogHubIntro, blogHubGroups, blogHubFaqs]);
    expect(all).not.toMatch(BANNED);
    expect(all).not.toMatch(/https?:\/\//);
    expect(all).not.toContain(NOINDEX_SLUG);
  });

  it.runIf(built)('renders 900-1100 words in <main>', () => {
    const words = textOf(mainOf(html)).length;
    expect(words).toBeGreaterThanOrEqual(900);
    expect(words).toBeLessThanOrEqual(1100);
  });

  it.runIf(built)('keeps the H1, title, meta description, canonical and indexability', () => {
    const title = html.match(/<title>(.*?)<\/title>/)?.[1] ?? '';
    const meta = html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? '';
    expect(decode(title)).toBe('Sweepstakes Blog – News, Guides & Tips | 99Sweepstakes');
    expect(title.length).toBeLessThanOrEqual(60);
    expect(decode(meta).length).toBeGreaterThanOrEqual(120);
    expect(decode(meta).length).toBeLessThanOrEqual(158);
    expect(html).toContain('<link rel="canonical" href="https://99sweepstakes.com/blog"');
    expect(html).not.toMatch(/<meta name="robots" content="[^"]*noindex/);
    const h1 = mainOf(html).match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? '';
    expect(decode(h1).trim()).toBe('Sweepstakes Blog: News & Guides');
  });

  it.runIf(built)('uses the hub feature image as hero and og:image', () => {
    const main = mainOf(html);
    expect(main).toContain(encodeURIComponent(BLOG_HUB_IMAGE));
    expect(main).toContain(`alt="${BLOG_HUB_IMAGE_ALT.replace(/&/g, '&amp;')}"`);
    expect(html).toContain(
      '<meta property="og:image" content="https://99sweepstakes.com/images/feature/blog-og.jpg"',
    );
    for (const f of ['blog.webp', 'blog-og.jpg'])
      expect(fs.existsSync(path.join(process.cwd(), 'public/images/feature', f))).toBe(true);
  });

  it.runIf(built)(
    'links every indexable post exactly once, shows topic H2s, omits noindex post',
    () => {
      const main = mainOf(html);
      for (const p of indexableBlogPosts) {
        const links = [...main.matchAll(new RegExp(`href="/blog/${p.slug}"`, 'g'))];
        expect(links, p.slug).toHaveLength(1);
      }
      expect(main).not.toContain(NOINDEX_SLUG);
      const h2s = [...main.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/g)].map((m) =>
        decode(m[1].replace(/<[^>]+>/g, '')).trim(),
      );
      expect(h2s).toContain('Getting started on 99Sweepstakes');
      for (const g of blogHubGroups) expect(h2s).toContain(g.heading);
      expect(h2s).toContain('Blog FAQ');
      expect(h2s).toContain('Player guides');
      expect(main).toContain('href="/guides"');
    },
  );

  it.runIf(built)('renders no pagination', () => {
    const main = mainOf(html);
    expect(main).not.toContain('Pagination Navigation');
    expect(main).not.toMatch(/aria-label="(Previous|Next) Page"/);
    expect(main).not.toMatch(/href="\/blog\?page=/);
    expect(
      fs.existsSync(path.join(process.cwd(), 'src/components/blog/blog-listing-view.tsx')),
    ).toBe(false);
  });

  it.runIf(built)('uses items-start on card grids so cards hug their content', () => {
    const main = mainOf(html);
    const grids = [...main.matchAll(/class="([^"]*\bgrid\b[^"]*)"/g)]
      .map((m) => m[1])
      .filter((c) => !c.includes('items-center')); // featured banner layout (text + image)
    expect(grids.length).toBeGreaterThan(0);
    for (const c of grids) expect(c).toContain('items-start');
  });

  it.runIf(built)(
    'has BreadcrumbList, CollectionPage/ItemList with the hub image, and FAQPage matching visible FAQs',
    () => {
      const ld = [
        ...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g),
      ].map((m) => JSON.parse(m[1]));
      expect(ld.some((d) => d['@type'] === 'BreadcrumbList')).toBe(true);
      const coll = ld.find((d) => d['@type'] === 'CollectionPage');
      expect(coll).toBeDefined();
      expect(coll.primaryImageOfPage.url).toBe(
        'https://99sweepstakes.com/images/feature/blog.webp',
      );
      expect(coll.mainEntity['@type']).toBe('ItemList');
      expect(coll.mainEntity.itemListElement.map((i: { url: string }) => i.url).sort()).toEqual(
        indexableBlogPosts.map((p) => `https://99sweepstakes.com/blog/${p.slug}`).sort(),
      );
      const faq = ld.find((d) => d['@type'] === 'FAQPage');
      expect(faq).toBeDefined();
      expect(faq.mainEntity.map((q: { name: string }) => q.name)).toEqual(
        blogHubFaqs.map((f) => f.question),
      );
      const visible = decode(textOf(mainOf(html)).join(' '));
      for (const q of faq.mainEntity as Array<{ name: string; acceptedAnswer: { text: string } }>) {
        expect(visible).toContain(q.name);
        expect(visible).toContain(q.acceptedAnswer.text);
      }
    },
  );

  it.runIf(built)('renders no banned terms in <main>', () => {
    expect(decode(textOf(mainOf(html)).join(' '))).not.toMatch(BANNED);
  });
});
