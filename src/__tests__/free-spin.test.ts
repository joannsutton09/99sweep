/**
 * /free-spin expansion (Dec 17, 2026): absorbs plan item W4 "Guide: Free Play and Bonuses"
 * into the existing bonuses page. Checks length, outbound links, FAQ schema and banned terms
 * on the prerendered page, plus the in-body inbound links added to related pages.
 */
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import {
  freeSpinGuideIntro,
  freeSpinGuideSections,
  freeSpinFaqs,
  sweepstakesTermsText,
} from '@/content/promotions';
import { pageSeo } from '@/content/seo';

const APP = path.join(process.cwd(), '.next', 'server', 'app');
const read = (route: string) => fs.readFileSync(path.join(APP, `${route}.html`), 'utf8');
const mainOf = (html: string) => html.match(/<main[\s\S]*?<\/main>/)?.[0] ?? html;
const textOf = (html: string) =>
  html
    .replace(/<script[\s\S]*?<\/script>/g, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z#0-9]+;/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
const linksIn = (text: string) => [...text.matchAll(/\]\((\/[^)]*)\)/g)].map((m) => m[1]);
const built = fs.existsSync(path.join(APP, 'free-spin.html'));

const contentLinks = [
  ...linksIn(freeSpinGuideIntro),
  ...freeSpinGuideSections.flatMap((s) => [
    ...s.paragraphs.flatMap(linksIn),
    ...(s.list?.items ?? []).flatMap(linksIn),
  ]),
];

describe('/free-spin expanded bonuses page', () => {
  it('keeps the title, meta description and URL', () => {
    expect(pageSeo.freeSpin.path).toBe('/free-spin');
    expect(pageSeo.freeSpin.title.length).toBeLessThanOrEqual(60);
    expect(pageSeo.freeSpin.description.length).toBeGreaterThanOrEqual(120);
    expect(pageSeo.freeSpin.description.length).toBeLessThanOrEqual(160);
  });

  it('has the planned explainer sections and 4-6 FAQs', () => {
    expect(freeSpinGuideSections.map((s) => s.id)).toEqual([
      'what-are-free-plays',
      'first-deposit-bonus',
      'bonus-rules',
      'ten-percent-rule',
      'refer-and-earn',
      'free-route-of-entry',
      'common-mistakes',
    ]);
    expect(freeSpinFaqs.length).toBeGreaterThanOrEqual(4);
    expect(freeSpinFaqs.length).toBeLessThanOrEqual(6);
    expect(new Set(freeSpinFaqs.map((f) => f.question)).size).toBe(freeSpinFaqs.length);
    for (const f of freeSpinFaqs) expect(f.answer).not.toMatch(/\]\(\//);
  });

  it('links out to the related rules, guides and posts', () => {
    for (const href of [
      '/rules',
      '/sweepstakes-rules',
      '/guides/how-to-cash-out-sweepstakes-games',
      '/guides/what-is-a-sweepstakes-casino',
      '/guides/sweepstakes-fish-games',
      '/blog/complete-guide-to-sweepstakes-casinos',
      '/blog/referral-program-tips-for-affiliates',
      '/blog/top-5-strategies-for-maximizing-sweeps-coins',
      '/games',
      '/responsible-gaming',
    ])
      expect(contentLinks, href).toContain(href);
    // The fish-table guide is scheduled for its own expansion; not linked from here.
    expect(contentLinks).not.toContain('/guides/how-fish-table-games-work');
  });

  it('uses only facts from the house rules and never offers a no-deposit bonus', () => {
    const all = JSON.stringify([freeSpinGuideIntro, freeSpinGuideSections, freeSpinFaqs]);
    expect(all).toMatch(/\$10 minimum deposit|minimum deposit is \$10/);
    expect(all).toMatch(/10%/);
    expect(all).not.toMatch(
      /13 games|panda master|ultra-panda(?!-now)|near me|\bagents?\b|backend|admin|sweeps coins|gold coins|no[- ]deposit bonus (is )?(available|offered)|\bRTP\b|\bguarantee(d)? (win|payout)/i,
    );
    expect(all).not.toMatch(/https?:\/\//);
    expect(sweepstakesTermsText).toMatch(/NO PURCHASE NECESSARY TO ENTER OR WIN/);
  });

  it.runIf(built)('renders 700-1150 words in <main> with FAQPage and BreadcrumbList', () => {
    const html = read('free-spin');
    const main = mainOf(html);
    const words = textOf(main).length;
    expect(words).toBeGreaterThanOrEqual(700);
    expect(words).toBeLessThanOrEqual(1150);
    expect(html).toContain('<link rel="canonical" href="https://99sweepstakes.com/free-spin"');
    expect(html).toContain('PROMOTIONAL SWEEPSTAKES TERMS &amp; CONDITIONS');
    const ld = [
      ...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g),
    ].map((m) => JSON.parse(m[1]));
    expect(ld.some((d) => d['@type'] === 'BreadcrumbList')).toBe(true);
    const faq = ld.find((d) => d['@type'] === 'FAQPage');
    expect(faq).toBeDefined();
    expect(faq.mainEntity.map((q: { name: string }) => q.name)).toEqual(
      freeSpinFaqs.map((f) => f.question),
    );
    const visible = textOf(main).join(' ');
    for (const f of freeSpinFaqs) {
      expect(visible).toContain(f.question);
      expect(main).toContain(f.answer.replace(/'/g, '&#x27;'));
    }
    for (const href of contentLinks) expect(main).toContain(`href="${href}"`);
  });

  it.runIf(built)(
    'is linked in body copy from the start post, balance-tips post and what-is guide',
    () => {
      for (const route of [
        'blog/complete-guide-to-sweepstakes-casinos',
        'blog/top-5-strategies-for-maximizing-sweeps-coins',
        'guides/what-is-a-sweepstakes-casino',
        'rules',
        'guides/how-to-cash-out-sweepstakes-games',
        'blog/referral-program-tips-for-affiliates',
      ])
        expect(mainOf(read(route)), route).toContain('href="/free-spin"');
    },
  );
});
