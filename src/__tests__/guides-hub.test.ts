/**
 * /guides hub strengthening (Dec 19, 2026): checks the grouped hub on the prerendered page:
 * word count, all guides linked exactly once as cards, topic H2s, game-page links, FAQ schema matching
 * the visible FAQs, canonical, feature/OG image and banned terms.
 */
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { guides } from '@/content/guides';
import { gamesCatalogue } from '@/content/games-data';
import {
  guidesHubGroups,
  guidesHubFaqs,
  GUIDES_HUB_IMAGE,
  GUIDES_HUB_IMAGE_ALT,
} from '@/content/guides-hub';

const APP = path.join(process.cwd(), '.next', 'server', 'app');
const built = fs.existsSync(path.join(APP, 'guides.html'));
const html = built ? fs.readFileSync(path.join(APP, 'guides.html'), 'utf8') : '';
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

describe('/guides hub', () => {
  it('groups every guide exactly once', () => {
    const slugs = guides.map((g) => g.slug);
    const grouped = guidesHubGroups.flatMap((g) => g.guides);
    expect(slugs.length).toBeGreaterThanOrEqual(8);
    expect([...grouped].sort()).toEqual([...slugs].sort());
    expect(new Set(grouped).size).toBe(grouped.length);
    expect(guidesHubGroups.length).toBeGreaterThanOrEqual(3);
  });

  it('has 3-4 plain-text FAQs with questions not used on other pages', () => {
    expect(guidesHubFaqs.length).toBeGreaterThanOrEqual(3);
    expect(guidesHubFaqs.length).toBeLessThanOrEqual(4);
    for (const f of guidesHubFaqs) expect(f.answer).not.toMatch(/\]\(\/|</);
    const others = new Set(guides.flatMap((g) => g.faqs.map((f) => f.question.toLowerCase())));
    for (const f of guidesHubFaqs) expect(others.has(f.question.toLowerCase())).toBe(false);
  });

  it('keeps the hub copy free of banned terms and unofficial links', () => {
    const all = JSON.stringify([guidesHubGroups, guidesHubFaqs]);
    expect(all).not.toMatch(BANNED);
    expect(all).not.toMatch(/https?:\/\//);
  });

  it.runIf(built)('renders 700-1000 words in <main>', () => {
    const words = textOf(mainOf(html)).length;
    expect(words).toBeGreaterThanOrEqual(700);
    expect(words).toBeLessThanOrEqual(1000);
  });

  it.runIf(built)('keeps the title, meta description, canonical and indexability', () => {
    const title = html.match(/<title>(.*?)<\/title>/)?.[1] ?? '';
    const meta = html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? '';
    expect(decode(title)).toBe('Sweepstakes Game Guides | 99Sweepstakes');
    expect(title.length).toBeLessThanOrEqual(60);
    expect(meta.length).toBeGreaterThanOrEqual(120);
    expect(meta.length).toBeLessThanOrEqual(160);
    expect(html).toContain('<link rel="canonical" href="https://99sweepstakes.com/guides"');
    expect(html).not.toMatch(/<meta name="robots" content="[^"]*noindex/);
  });

  it.runIf(built)('uses the hub feature image as hero and og:image', () => {
    const main = mainOf(html);
    expect(main).toContain(encodeURIComponent(GUIDES_HUB_IMAGE));
    expect(main).toContain(`alt="${GUIDES_HUB_IMAGE_ALT}"`);
    expect(html).toContain(
      '<meta property="og:image" content="https://99sweepstakes.com/images/feature/guides-og.jpg"',
    );
    for (const f of ['guides.webp', 'guides-og.jpg'])
      expect(fs.existsSync(path.join(process.cwd(), 'public/images/feature', f))).toBe(true);
  });

  it.runIf(built)('shows topic H2s and links each guide exactly once in the cards', () => {
    const main = mainOf(html);
    const h2s = [...main.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/g)].map((m) => decode(m[1]).trim());
    for (const g of guidesHubGroups) expect(h2s).toContain(g.heading);
    expect(h2s).toContain('Where to play: game pages');
    for (const g of guides) {
      const cardLinks = [
        ...main.matchAll(new RegExp(`<a[^>]*href="/guides/${g.slug}"[^>]*>([\\s\\S]*?)</a>`, 'g')),
      ].filter((m) => /<h3/.test(m[1]));
      expect(cardLinks, g.slug).toHaveLength(1);
    }
    // Each group context links to the guides in that group.
    for (const group of guidesHubGroups)
      for (const slug of group.guides) expect(main).toContain(`href="/guides/${slug}"`);
  });

  it.runIf(built)('links every game page plus rules, free spin, games and the start post', () => {
    const main = mainOf(html);
    expect(gamesCatalogue).toHaveLength(13);
    for (const game of gamesCatalogue)
      expect(main, game.slug).toContain(`href="/games/${game.slug}"`);
    for (const href of [
      '/rules',
      '/free-spin',
      '/games',
      '/blog/complete-guide-to-sweepstakes-casinos',
    ])
      expect(main).toContain(`href="${href}"`);
    expect(main).not.toMatch(/href="[^"]*ultra-panda"/);
  });

  it.runIf(built)('uses items-start on grids so cards hug their content', () => {
    const main = mainOf(html);
    const grids = [...main.matchAll(/class="([^"]*\bgrid\b[^"]*)"/g)].map((m) => m[1]);
    expect(grids.length).toBeGreaterThan(0);
    for (const c of grids) expect(c).toContain('items-start');
  });

  it.runIf(built)(
    'has BreadcrumbList, CollectionPage/ItemList and FAQPage matching visible FAQs',
    () => {
      const ld = [
        ...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g),
      ].map((m) => JSON.parse(m[1]));
      expect(ld.some((d) => d['@type'] === 'BreadcrumbList')).toBe(true);
      const coll = ld.find((d) => d['@type'] === 'CollectionPage');
      expect(coll).toBeDefined();
      expect(coll.mainEntity['@type']).toBe('ItemList');
      expect(coll.mainEntity.itemListElement.map((i: { url: string }) => i.url).sort()).toEqual(
        guides.map((g) => `https://99sweepstakes.com/guides/${g.slug}`).sort(),
      );
      const faq = ld.find((d) => d['@type'] === 'FAQPage');
      expect(faq).toBeDefined();
      expect(faq.mainEntity.map((q: { name: string }) => q.name)).toEqual(
        guidesHubFaqs.map((f) => f.question),
      );
      const main = mainOf(html);
      const visible = textOf(main).join(' ');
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
