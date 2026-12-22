/**
 * /affiliates strengthening (Dec 22, 2026): checks the prerendered affiliate page: word count,
 * removal of unverified income claims, breadcrumbs, feature/OG image, contextual links incl. /rules,
 * related-guides block, FAQ schema matching the visible FAQs, canonical, items-start grids and banned terms.
 */
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import {
  affiliateFaqs,
  affiliateSections,
  affiliateIntro,
  AFFILIATE_IMAGE,
  AFFILIATE_IMAGE_ALT,
} from '@/content/affiliate';

const APP = path.join(process.cwd(), '.next', 'server', 'app');
const built = fs.existsSync(path.join(APP, 'affiliates.html'));
const html = built ? fs.readFileSync(path.join(APP, 'affiliates.html'), 'utf8') : '';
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
  /13 games|panda master|panda-master|\/games\/ultra-panda|\/games\/panda|near me|\bnearby\b|fire ?kirin\.xyz|no[- ]deposit bonus|\bguarantee(d)? (win|payout)|you will win|earn \$(?!10\b)/i;
const UNVERIFIED =
  /\$1,250|\$4k|VegasSpins|Commission Calculator|passive income|industry-leading|Instant Payouts|Real-Time Dashboard|growth account manager|VIP/i;

describe('/affiliates page', () => {
  it('has 6 plain-text FAQs and section copy without links to unofficial places', () => {
    expect(affiliateFaqs.length).toBe(6);
    for (const f of affiliateFaqs) expect(f.answer).not.toMatch(/\]\(\/|</);
    const all = JSON.stringify([affiliateIntro, affiliateSections, affiliateFaqs]);
    expect(all).not.toMatch(BANNED);
    expect(all).not.toMatch(/https?:\/\//);
  });

  it.runIf(built)('renders at least 900 words in <main> (was 289)', () => {
    expect(textOf(mainOf(html)).length).toBeGreaterThanOrEqual(900);
  });

  it.runIf(built)('shows no unverified income or benefit claims', () => {
    expect(decode(textOf(mainOf(html)).join(' '))).not.toMatch(UNVERIFIED);
  });

  it.runIf(built)('keeps the H1, title, meta description, canonical and indexability', () => {
    const title = html.match(/<title>(.*?)<\/title>/)?.[1] ?? '';
    const meta = html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? '';
    expect(decode(title)).toBe('Sweepstakes Affiliate Program: 5% Commission | 99Sweepstakes');
    expect(title.length).toBeLessThanOrEqual(60);
    expect(decode(meta).length).toBeLessThanOrEqual(160);
    expect(html).toContain('<link rel="canonical" href="https://99sweepstakes.com/affiliates"');
    expect(html).not.toMatch(/<meta name="robots" content="[^"]*noindex/);
    const h1 = mainOf(html).match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? '';
    expect(decode(h1).trim()).toBe('Sweepstakes Affiliate Program');
  });

  it.runIf(built)('uses the feature image as hero and og:image, with visible breadcrumbs', () => {
    const main = mainOf(html);
    expect(main).toContain(encodeURIComponent(AFFILIATE_IMAGE));
    expect(main).toContain('alt="' + AFFILIATE_IMAGE_ALT.replace(/&/g, '&amp;') + '"');
    expect(html).toContain(
      '<meta property="og:image" content="https://99sweepstakes.com/images/feature/affiliates-og.jpg"',
    );
    expect(main).toContain('aria-label="Breadcrumb"');
    for (const f of ['affiliates.webp', 'affiliates-og.jpg'])
      expect(fs.existsSync(path.join(process.cwd(), 'public/images/feature', f))).toBe(true);
  });

  it.runIf(built)(
    'has contextual in-body links with varied anchors and a related-guides block',
    () => {
      const main = mainOf(html);
      for (const href of [
        '/rules',
        '/about',
        '/guides/what-is-a-sweepstakes-casino',
        '/blog/referral-program-tips-for-affiliates',
        '/free-spin',
        '/games',
        '/responsible-gaming',
        '/contact',
        '/guides',
      ])
        expect(main, href).toContain('href="' + href + '"');
      const rulesAnchors = [...main.matchAll(/<a [^>]*href="\/rules"[^>]*>([\s\S]*?)<\/a>/g)].map(
        (m) => decode(m[1].replace(/<[^>]+>/g, '')).trim(),
      );
      expect(rulesAnchors.length).toBeGreaterThanOrEqual(2);
      expect(new Set(rulesAnchors).size).toBe(rulesAnchors.length);
      const h2s = [...main.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/g)].map((m) =>
        decode(m[1].replace(/<[^>]+>/g, '')).trim(),
      );
      for (const h of [
        'How It Works',
        'Who the affiliate program is for',
        'Commission and payouts',
        'Affiliate program or Refer & Earn?',
        'How to promote 99Sweepstakes honestly',
        'How to apply',
        'Affiliate Program FAQ',
        'Player guides',
      ])
        expect(h2s).toContain(h);
    },
  );

  it.runIf(built)('uses items-start on card grids so cards hug their content', () => {
    const grids = [...mainOf(html).matchAll(/class="([^"]*\bgrid\b[^"]*)"/g)].map((m) => m[1]);
    expect(grids.length).toBeGreaterThan(0);
    for (const c of grids) expect(c).toContain('items-start');
  });

  it.runIf(built)(
    'has BreadcrumbList, WebPage with the feature image, and FAQPage matching visible FAQs',
    () => {
      const ld = [
        ...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g),
      ].map((m) => JSON.parse(m[1]));
      expect(ld.some((d) => d['@type'] === 'BreadcrumbList')).toBe(true);
      const page = ld.find((d) => d['@type'] === 'WebPage');
      expect(page.primaryImageOfPage.url).toBe(
        'https://99sweepstakes.com/images/feature/affiliates.webp',
      );
      const faq = ld.find((d) => d['@type'] === 'FAQPage');
      expect(faq.mainEntity.map((q: { name: string }) => q.name)).toEqual(
        affiliateFaqs.map((f) => f.question),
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
