import { describe, it, expect } from 'vitest';
import { getBlogPostBySlug } from '@/content/blog';
import { guides, getGuideBySlug, guideWordCount, guidesForGame } from '@/content/guides';
import { gameFaqs } from '@/content/game-page';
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
      'ultra-panda-now-ultra-thunder',
      'fire-kirin-official-download',
      'how-to-cash-out-sweepstakes-games',
      'sweepstakes-fish-games',
      'vblink-now-dragon-fury',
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
    const fixed = ['/games', '/rules', '/responsible-gaming', '/guides', '/free-spin'];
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

  it('adds only the live guide URLs to the sitemap and the indexable /guides hub', () => {
    const urls = sitemap().map((m) => m.url);
    for (const g of guides) expect(urls).toContain(`https://99sweepstakes.com/guides/${g.slug}`);
    expect(urls).toContain('https://99sweepstakes.com/guides');
  });

  it('gives Fire Kirin dated login-focused page copy that keeps play-online as the H1 focus', () => {
    const words = (x: (typeof gameExtras)[string]) =>
      [
        x.intro,
        ...(x.steps ?? []).flatMap((s) => [s.title, s.text]),
        ...(x.sections ?? []).flatMap((s) => [s.heading, ...s.paragraphs]),
      ]
        .join(' ')
        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
        .split(/\s+/)
        .filter(Boolean).length;
    const fk = gameExtras['fire-kirin'];
    expect(words(fk)).toBeGreaterThanOrEqual(600);
    expect(words(fk)).toBeLessThanOrEqual(1100);
    expect(fk.dateModified).toBe('2026-12-09');
    expect(fk.faqs && fk.faqs.length).toBeGreaterThanOrEqual(5);
    expect(fk.ogImage).toBe('/images/feature/game-fire-kirin-og.jpg');
    const blob = JSON.stringify(fk);
    expect(blob).toContain('Fire Kirin 777 login');
    expect(JSON.stringify(fk.sections)).toContain('(/guides/fire-kirin-how-to-add-money)');
    expect(JSON.stringify(fk.sections)).toContain('(/guides/fire-kirin-official-download)');
    expect(JSON.stringify(fk.sections)).toContain('(/guides/how-fish-table-games-work)');
    expect(JSON.stringify(fk.sections)).toContain('(/rules)');
    expect(fk.faqs!.some((f) => /fire kirin 777 login/i.test(f.question))).toBe(true);
    expect(blob).not.toMatch(
      /panda master|panda-master|13 games|sweeps coins|gold coins|firekirin\.xyz|rtp of|payout rate|\d+% payout/i,
    );
    (fk.guides ?? []).forEach((s) => expect(getGuideBySlug(s)).toBeDefined());
  });
  it('gives Game Vault dated unique copy built around the Game Vault 999 login', () => {
    const words = (x: (typeof gameExtras)[string]) =>
      [
        x.intro,
        ...(x.steps ?? []).flatMap((s) => [s.title, s.text]),
        ...(x.sections ?? []).flatMap((s) => [s.heading, ...s.paragraphs]),
      ]
        .join(' ')
        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
        .split(/\s+/)
        .filter(Boolean).length;
    const gv = gameExtras['game-vault'];
    expect(words(gv)).toBeGreaterThanOrEqual(600);
    expect(words(gv)).toBeLessThanOrEqual(1100);
    expect(gv.dateModified).toBe('2026-12-06');
    expect(gv.faqs && gv.faqs.length).toBeGreaterThanOrEqual(5);
    expect(gv.ogImage).toBe('/images/feature/game-game-vault-og.jpg');
    const blob = JSON.stringify(gv);
    expect(blob).toContain('Game Vault 999 login');
    const secs = JSON.stringify(gv.sections);
    expect(secs).toContain('(/guides/game-vault-999-guide)');
    expect(secs).toContain('(/guides/how-fish-table-games-work)');
    expect(secs).toContain('(/rules)');
    expect(gv.faqs!.some((f) => /game vault 999 login/i.test(f.question))).toBe(true);
    expect(blob).not.toMatch(
      /panda master|panda-master|\/games\/ultra-panda|game ?vault ?999\.|\.com\/|mobi|13 games|sweeps coins|gold coins|no.deposit bonus|backend|admin|rtp of|payout rate|\d+% payout/i,
    );
    // The cash-out link moved from the redemptions post to the cash-out guide on 2026-12-11.
    expect(secs).toContain('(/guides/how-to-cash-out-sweepstakes-games)');
    expect(secs).toContain('(/responsible-gaming)');
    expect((secs.match(/\(\/guides\/game-vault-999-guide\)/g) ?? []).length).toBe(1);
    (gv.guides ?? []).forEach((s) => expect(getGuideBySlug(s)).toBeDefined());
  });
  it('gives Dragon Fury dated unique copy built around the Dragon Fury / VBlink 777 login', () => {
    const words = (x: (typeof gameExtras)[string]) =>
      [
        x.intro,
        ...(x.steps ?? []).flatMap((s) => [s.title, s.text]),
        ...(x.sections ?? []).flatMap((s) => [s.heading, ...s.paragraphs]),
      ]
        .join(' ')
        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
        .split(/\s+/)
        .filter(Boolean).length;
    const df = gameExtras['dragon-fury'];
    expect(words(df)).toBeGreaterThanOrEqual(700);
    expect(words(df)).toBeLessThanOrEqual(1100);
    expect(df.dateModified).toBe('2026-12-23');
    expect(df.faqs && df.faqs.length).toBe(5);
    const dfGame = gamesCatalogue.find((g) => g.slug === 'dragon-fury')!;
    expect(dfGame.seoTitle).toMatch(/^Dragon Fury .*VBlink 777 Login/);
    expect(dfGame.seoTitle.length).toBeLessThanOrEqual(60);
    expect(dfGame.metaDescription.length).toBeGreaterThanOrEqual(120);
    expect(dfGame.metaDescription.length).toBeLessThanOrEqual(160);
    expect(df.ogImage).toBe('/images/feature/game-dragon-fury-og.jpg');
    const blob = JSON.stringify(df);
    expect(blob).toContain('VBlink 777 login');
    expect(blob).toContain('formerly called V-Blink');
    const secs = JSON.stringify(df.sections);
    expect(secs).toContain('(/guides/how-fish-table-games-work)');
    expect(secs).toContain('(/guides/what-is-a-sweepstakes-casino)');
    expect(secs).toContain('(/guides/ultra-panda-now-ultra-thunder)');
    expect(secs).toContain('(/rules)');
    expect(secs).toContain('(/blog/how-cash-app-withdrawals-work)');
    expect(secs).toContain('(/guides/how-to-cash-out-sweepstakes-games)');
    expect(secs).toContain('(/responsible-gaming)');
    expect(secs).toContain('(/games/ultra-thunder)');
    expect(secs).toContain('(/games/game-vault)');
    expect(df.guides).toContain('how-to-cash-out-sweepstakes-games');
    expect(blob).toContain('$10');
    expect(df.faqs!.some((f) => /dragon fury login/i.test(f.question))).toBe(true);
    expect(df.faqs!.some((f) => /vblink 777/i.test(f.question))).toBe(true);
    // "vblink download" / APK intent is reserved for the planned /guides/vblink-now-dragon-fury guide.
    expect(blob).not.toMatch(/download|\bapk\b|\(\/games\/v-blink\)/i);
    expect(blob).not.toMatch(
      /panda master|panda-master|\/games\/ultra-panda|vblink ?777\.|vblink\.[a-z]|\.com\/|\.club|mobi|xyz|13 games|sweeps coins|gold coins|no.deposit|backend|admin|agent|near me|rtp of|payout rate|\d+% payout/i,
    );
    (df.guides ?? []).forEach((s) => expect(getGuideBySlug(s)).toBeDefined());
    const otherFaqs = Object.entries(gameExtras)
      .filter(([k]) => k !== 'dragon-fury')
      .flatMap(([, v]) => (v.faqs ?? []).map((f) => f.question));
    df.faqs!.forEach((f) => expect(otherFaqs).not.toContain(f.question));
  });
  it('gives Estar dated unique copy built around the Estar 777 login', () => {
    const words = (x: (typeof gameExtras)[string]) =>
      [
        x.intro,
        ...(x.steps ?? []).flatMap((s) => [s.title, s.text]),
        ...(x.sections ?? []).flatMap((s) => [s.heading, ...s.paragraphs]),
      ]
        .join(' ')
        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
        .split(/\s+/)
        .filter(Boolean).length;
    const es = gameExtras.estar;
    expect(words(es)).toBeGreaterThanOrEqual(850);
    expect(words(es)).toBeLessThanOrEqual(950);
    expect(es.dateModified).toBe('2026-12-12');
    expect(es.faqs && es.faqs.length).toBe(5);
    expect(es.ogImage).toBe('/images/feature/game-estar-og.jpg');
    expect(es.sections!.length).toBeGreaterThanOrEqual(6);
    expect(es.sections!.length).toBeLessThanOrEqual(8);
    const game = gamesCatalogue.find((g) => g.slug === 'estar')!;
    expect(game.seoTitle.length).toBeLessThanOrEqual(60);
    expect(game.metaDescription.length).toBeGreaterThanOrEqual(120);
    expect(game.metaDescription.length).toBeLessThanOrEqual(160);
    const blob = JSON.stringify(es);
    expect(blob).toContain('Estar 777');
    expect(blob).toContain('Estar online');
    expect(blob).toContain('formerly known as E-Game');
    const secs = JSON.stringify(es.sections);
    for (const href of [
      '/guides/ultra-panda-now-ultra-thunder',
      '/guides/how-fish-table-games-work',
      '/guides/how-to-cash-out-sweepstakes-games',
      '/guides/what-is-a-sweepstakes-casino',
      '/rules',
      '/responsible-gaming',
      '/blog/how-cash-app-withdrawals-work',
      '/blog/top-5-strategies-for-maximizing-sweeps-coins',
      '/games/royal-treasure',
      '/games/dragon-fury',
      '/games/ultra-thunder',
      '/games',
    ]) {
      expect(secs, href).toContain(`(${href})`);
    }
    expect(secs.match(/\(\/rules\)/g)!.length).toBeGreaterThanOrEqual(2);
    expect(es.faqs!.some((f) => /estar 777 login/i.test(f.question))).toBe(true);
    // No volumes (no keyword export for this game), no invented numbers or off-site addresses.
    expect(blob).not.toMatch(/\(\/games\/e-?game\)|\(\/games\/ultra-panda\)|https?:|www\./i);
    expect(blob).not.toMatch(
      /panda master|panda-master|\.com\/|\.club|mobi|xyz|13 games|sweeps coins|gold coins|no.deposit|backend|admin|agent|near me|you will win|earn \$|rtp of|payout rate|\d+% payout|searches|monthly|river sweeps|fire kirin 2/i,
    );
    (es.guides ?? []).forEach((s) => expect(getGuideBySlug(s)).toBeDefined());
    const otherFaqs = [
      ...Object.entries(gameExtras)
        .filter(([k]) => k !== 'estar')
        .flatMap(([, v]) => (v.faqs ?? []).map((f) => f.question)),
      ...gameFaqs('Estar').map((f) => f.question),
    ];
    es.faqs!.forEach((f) => expect(otherFaqs).not.toContain(f.question));
  });
  it('gives Royal Treasure dated unique copy built around the Royal Treasure 777 login', () => {
    const words = (x: (typeof gameExtras)[string]) =>
      [
        x.intro,
        ...(x.steps ?? []).flatMap((s) => [s.title, s.text]),
        ...(x.sections ?? []).flatMap((s) => [s.heading, ...s.paragraphs]),
      ]
        .join(' ')
        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
        .split(/\s+/)
        .filter(Boolean).length;
    const rt = gameExtras['royal-treasure'];
    expect(words(rt)).toBeGreaterThanOrEqual(750);
    expect(words(rt)).toBeLessThanOrEqual(950);
    expect(rt.dateModified).toBe('2026-12-10');
    expect(rt.faqs && rt.faqs.length).toBe(5);
    expect(rt.ogImage).toBe('/images/feature/game-royal-treasure-og.jpg');
    expect(rt.sections!.length).toBeGreaterThanOrEqual(6);
    expect(rt.sections!.length).toBeLessThanOrEqual(8);
    const game = gamesCatalogue.find((g) => g.slug === 'royal-treasure')!;
    expect(game.seoTitle.length).toBeLessThanOrEqual(60);
    expect(game.metaDescription.length).toBeGreaterThanOrEqual(120);
    expect(game.metaDescription.length).toBeLessThanOrEqual(160);
    const blob = JSON.stringify(rt);
    expect(blob).toContain('Royal Treasure 777');
    expect(blob).toContain('Royal Treasure online');
    expect(blob).toContain('formerly known as Golden Treasure');
    const secs = JSON.stringify(rt.sections);
    for (const href of [
      '/guides/ultra-panda-now-ultra-thunder',
      '/guides/how-fish-table-games-work',
      '/guides/what-is-a-sweepstakes-casino',
      '/rules',
      '/responsible-gaming',
      '/blog/how-cash-app-withdrawals-work',
      '/blog/top-5-strategies-for-maximizing-sweeps-coins',
      '/games/dragon-fury',
      '/games/ultra-thunder',
      '/games',
    ]) {
      expect(secs, href).toContain(`(${href})`);
    }
    expect(rt.faqs!.some((f) => /royal treasure 777 login/i.test(f.question))).toBe(true);
    // No volumes (no keyword export for this game), no invented numbers or off-site addresses.
    expect(blob).not.toMatch(
      /\(\/games\/golden-treasure\)|\(\/games\/ultra-panda\)|https?:|www\./i,
    );
    expect(blob).not.toMatch(
      /panda master|panda-master|\.com\/|\.club|mobi|xyz|13 games|sweeps coins|gold coins|no.deposit|backend|admin|agent|near me|you will win|earn \$|rtp of|payout rate|\d+% payout|searches|monthly/i,
    );
    (rt.guides ?? []).forEach((s) => expect(getGuideBySlug(s)).toBeDefined());
    const otherFaqs = [
      ...Object.entries(gameExtras)
        .filter(([k]) => k !== 'royal-treasure')
        .flatMap(([, v]) => (v.faqs ?? []).map((f) => f.question)),
      ...gameFaqs('Royal Treasure').map((f) => f.question),
    ];
    rt.faqs!.forEach((f) => expect(otherFaqs).not.toContain(f.question));
  });
  it('gives Ultra Thunder dated unique copy built around the Ultra Panda login', () => {
    const words = (x: (typeof gameExtras)[string]) =>
      [
        x.intro,
        ...(x.steps ?? []).flatMap((s) => [s.title, s.text]),
        ...(x.sections ?? []).flatMap((s) => [s.heading, ...s.paragraphs]),
      ]
        .join(' ')
        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
        .split(/\s+/)
        .filter(Boolean).length;
    const ut = gameExtras['ultra-thunder'];
    expect(words(ut)).toBeGreaterThanOrEqual(600);
    expect(words(ut)).toBeLessThanOrEqual(1100);
    expect(ut.dateModified).toBe('2026-12-05');
    expect(ut.faqs && ut.faqs.length).toBeGreaterThanOrEqual(5);
    expect(ut.ogImage).toBe('/images/feature/game-ultra-thunder-og.jpg');
    const blob = JSON.stringify(ut);
    expect(blob).toContain('Ultra Panda login');
    const secs = JSON.stringify(ut.sections);
    expect(secs).toContain('(/guides/ultra-panda-now-ultra-thunder)');
    expect(secs).toContain('(/guides/how-fish-table-games-work)');
    expect(secs).toContain('(/rules)');
    expect(ut.faqs!.some((f) => /ultra panda login/i.test(f.question))).toBe(true);
    expect(blob).not.toMatch(
      /panda master|panda-master|\/games\/ultra-panda|ultra ?panda\.|mobi|13 games|sweeps coins|gold coins|rtp of|payout rate|\d+% payout/i,
    );
    (ut.guides ?? []).forEach((s) => expect(getGuideBySlug(s)).toBeDefined());
  });
  it('gives Milky Way dated unique copy built around Milky Way 777', () => {
    const words = (x: (typeof gameExtras)[string]) =>
      [
        x.intro,
        ...(x.steps ?? []).flatMap((s) => [s.title, s.text]),
        ...(x.sections ?? []).flatMap((s) => [s.heading, ...s.paragraphs]),
      ]
        .join(' ')
        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
        .split(/\s+/)
        .filter(Boolean).length;
    const mw = gameExtras['milky-way'];
    expect(words(mw)).toBeGreaterThanOrEqual(600);
    expect(words(mw)).toBeLessThanOrEqual(1100);
    expect(mw.dateModified).toBe('2026-12-04');
    expect(mw.faqs && mw.faqs.length).toBeGreaterThanOrEqual(5);
    expect(mw.ogImage).toBe('/images/feature/game-milky-way-og.jpg');
    const blob = JSON.stringify(mw);
    expect(blob).toContain('Milky Way 777');
    expect(JSON.stringify(mw.sections)).toContain('(/guides/how-fish-table-games-work)');
    expect(JSON.stringify(mw.sections)).toContain('(/guides/what-is-a-sweepstakes-casino)');
    expect(JSON.stringify(mw.sections)).toContain('(/rules)');
    expect(mw.faqs!.some((f) => /milky way 777/i.test(f.question))).toBe(true);
    expect(blob).not.toMatch(
      /panda master|panda-master|13 games|sweeps coins|gold coins|rtp of|payout rate|\d+% payout/i,
    );
    (mw.guides ?? []).forEach((s) => expect(getGuideBySlug(s)).toBeDefined());
  });
  it('gives Juwa and Juwa 2.0 distinct, dated page copy that links to the comparison guide', () => {
    const words = (x: (typeof gameExtras)[string]) =>
      [
        x.intro,
        ...(x.steps ?? []).flatMap((s) => [s.title, s.text]),
        ...(x.sections ?? []).flatMap((s) => [s.heading, ...s.paragraphs]),
      ]
        .join(' ')
        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
        .split(/\s+/)
        .filter(Boolean).length;
    const j1 = gameExtras['juwa'];
    const j2 = gameExtras['juwa2'];
    for (const x of [j1, j2]) {
      expect(words(x)).toBeGreaterThanOrEqual(600);
      expect(words(x)).toBeLessThanOrEqual(1000);
      expect(x.dateModified).toBe('2026-12-03');
      expect(x.faqs && x.faqs.length).toBeGreaterThanOrEqual(5);
      expect(JSON.stringify(x.sections)).toContain('(/guides/juwa-777-vs-juwa-2)');
      expect(JSON.stringify(x.sections)).toContain('(/rules)');
      expect(JSON.stringify(x)).not.toMatch(
        /panda|ultra-panda|13 games|sweeps coins|gold coins|rtp of|payout rate|\d+% payout/i,
      );
      (x.guides ?? []).forEach((s) => expect(getGuideBySlug(s)).toBeDefined());
    }
    expect(JSON.stringify(j1.sections)).toContain('(/games/juwa2)');
    expect(JSON.stringify(j2.sections)).toContain('(/games/juwa)');
    // No shared FAQ questions, section headings or paragraphs between the two pages or with the guide.
    const guideQs = getGuideBySlug('juwa-777-vs-juwa-2')!.faqs.map((f) => f.question);
    const q1 = j1.faqs!.map((f) => f.question);
    const q2 = j2.faqs!.map((f) => f.question);
    expect(q1.filter((q) => q2.includes(q) || guideQs.includes(q))).toEqual([]);
    expect(q2.filter((q) => guideQs.includes(q))).toEqual([]);
    const p1 = j1.sections!.flatMap((s) => [s.heading, ...s.paragraphs]);
    const p2 = j2.sections!.flatMap((s) => [s.heading, ...s.paragraphs]);
    expect(p1.filter((p) => p2.includes(p))).toEqual([]);
  });

  it('explains the Ultra Panda to Ultra Thunder rename from site facts and links in both directions', () => {
    const g = getGuideBySlug('ultra-panda-now-ultra-thunder')!;
    expect(g).toBeDefined();
    expect(g.datePublished).toBe('2026-12-04');
    expect(g.dateModified).toBe('2026-12-04');
    const text = allText(g);
    // Links the live game page (never the old slug), the rules and responsible gaming.
    for (const l of ['/games/ultra-thunder', '/rules', '/responsible-gaming']) {
      expect(text).toContain(`(${l})`);
    }
    expect(text).not.toMatch(
      /panda-master|panda master|ultra-panda|13 games|sweeps coins|gold coins|rtp|payout rate|\d+% payout|limited time|act now|hurry/i,
    );
    // The old slug redirects to the live page.
    const game = gamesCatalogue.find((x) => x.slug === 'ultra-thunder')!;
    expect(game.formerly).toBe('Ultra Panda');
    expect(game.legacySlug).toBe('ultra-panda');
    // Only the Ultra Thunder game page lists it; two other guides link to it in their related block.
    expect(guidesForGame('ultra-thunder').map((x) => x.slug)).toContain(g.slug);
    expect(guidesForGame('dragon-fury').map((x) => x.slug)).not.toContain(g.slug);
    const inbound = guides.filter((x) => x.relatedGuides.includes(g.slug)).map((x) => x.slug);
    expect(inbound.length).toBeGreaterThanOrEqual(2);
    // FAQs are its own, not copies of the game page template or other guides.
    const otherQs = [
      ...gameFaqs('Ultra Thunder').map((f) => f.question),
      ...guides.filter((x) => x.slug !== g.slug).flatMap((x) => x.faqs.map((f) => f.question)),
    ];
    expect(g.faqs.filter((f) => otherQs.includes(f.question))).toEqual([]);
  });

  it('publishes the Fire Kirin official-download safety guide without linking any file or unofficial domain', () => {
    const g = getGuideBySlug('fire-kirin-official-download')!;
    expect(g).toBeDefined();
    expect(g.datePublished).toBe('2026-12-09');
    expect(g.dateModified).toBe('2026-12-09');
    expect(g.ogImage).toBe(
      'https://99sweepstakes.com/images/feature/fire-kirin-official-download-og.jpg',
    );
    expect(g.image).toMatch(/\/images\/feature\/fire-kirin-official-download\.webp$/);
    const text = allText(g);
    expect(g.seoTitle).toMatch(/^Fire Kirin APK/);
    expect(text).toMatch(/play fire kirin online on an android/i);
    expect(text).toMatch(/fire kirin 777 download/i);
    for (const l of [
      '/games/fire-kirin',
      '/guides/fire-kirin-how-to-add-money',
      '/guides/how-fish-table-games-work',
      '/blog/new-game-alert-fire-kirin-now-live',
      '/rules',
      '/responsible-gaming',
    ]) {
      expect(text).toContain(`(${l})`);
    }
    // Internal links only: no external URLs, no file links, no unofficial domains or backend terms.
    expect(text).not.toMatch(/https?:\/\/|\.apk\b|\]\((?!\/)/i);
    expect(text).not.toMatch(
      /xyz|fire kirin 2|backend|admin|agent panel|distributor|panda master|panda-master|ultra-panda|13 games|sweeps coins|gold coins|rtp|payout rate|\d+% payout|limited time|act now|hurry/i,
    );
    // Distinct from the login page and the deposit guide: no shared FAQ questions.
    const otherQs = [
      ...(gameExtras['fire-kirin'].faqs ?? []).map((f) => f.question),
      ...gameFaqs('Fire Kirin').map((f) => f.question),
      ...guides.filter((x) => x.slug !== g.slug).flatMap((x) => x.faqs.map((f) => f.question)),
    ];
    expect(g.faqs.filter((f) => otherQs.includes(f.question))).toEqual([]);
    // Linked from the Fire Kirin page (body + guides block), the deposit guide and the Fire Kirin post.
    expect(guidesForGame('fire-kirin').map((x) => x.slug)).toContain(g.slug);
    expect(guidesForGame('juwa2').map((x) => x.slug)).not.toContain(g.slug);
    expect(gameExtras['fire-kirin'].guides).toContain(g.slug);
    expect(getGuideBySlug('fire-kirin-how-to-add-money')!.relatedGuides).toContain(g.slug);
    expect(getBlogPostBySlug('new-game-alert-fire-kirin-now-live')!.relatedGuides).toContain(
      g.slug,
    );
  });

  it('publishes the cash-out guide from /rules facts only and consolidates the redemptions post into it', () => {
    const g = getGuideBySlug('how-to-cash-out-sweepstakes-games')!;
    expect(g).toBeDefined();
    expect(g.datePublished).toBe('2026-12-11');
    expect(g.dateModified).toBe('2026-12-11');
    expect(g.ogImage).toBe(
      'https://99sweepstakes.com/images/feature/how-to-cash-out-sweepstakes-games-og.jpg',
    );
    expect(g.image).toMatch(/\/images\/feature\/how-to-cash-out-sweepstakes-games\.webp$/);
    expect(g.seoTitle.length).toBeLessThanOrEqual(60);
    expect(g.metaDescription.length).toBeGreaterThanOrEqual(120);
    expect(g.metaDescription.length).toBeLessThanOrEqual(160);
    expect(g.faqs.length).toBeGreaterThanOrEqual(5);
    const text = allText(g);
    expect(text).toMatch(/fish table game online with real money/i);
    expect(text).toMatch(/cash app/i);
    expect(text).toMatch(/fire kirin cash out/i);
    // Every number restates /rules.
    for (const fact of [
      'minimum $10 deposit is required for each redemption request',
      '20–25 minutes of gameplay',
      'Back-to-back redemptions are not allowed',
      'minimum of $30 up to a maximum of $300 within 24 hours',
      '$300/$150 within 24 hours',
      'up to 3x your current deposit',
      'paid at 10%',
    ]) {
      expect(text).toContain(fact);
    }
    // Cash App is never promised: the rules do not list payout methods.
    expect(text).toContain('do not list payout methods');
    expect(text).not.toMatch(
      /cash out (to|via|with) cash app\b(?! \?)|instant cash app|guaranteed/i,
    );
    for (const l of [
      '/rules',
      '/games/fire-kirin',
      '/games/orion-stars',
      '/games/juwa2',
      '/guides/fire-kirin-how-to-add-money',
      '/guides/how-fish-table-games-work',
      '/guides/fire-kirin-official-download',
      '/guides/what-is-a-sweepstakes-casino',
      '/blog/how-cash-app-withdrawals-work',
      '/blog/top-5-strategies-for-maximizing-sweeps-coins',
      '/responsible-gaming',
    ]) {
      expect(text).toContain(`(${l})`);
    }
    expect(text).not.toMatch(/https?:\/\/|\]\((?!\/)/i);
    expect(text).not.toMatch(
      /xyz|fire kirin 2|river sweeps|near me|no.deposit|panda master|panda-master|ultra-panda|13 games|sweeps coins|gold coins|rtp|payout rate|\d+% payout|searches|monthly|limited time|act now|hurry/i,
    );
    const otherQs = [
      ...Object.values(gameExtras).flatMap((x) => (x.faqs ?? []).map((f) => f.question)),
      ...gameFaqs('Fire Kirin').map((f) => f.question),
      ...guides.filter((x) => x.slug !== g.slug).flatMap((x) => x.faqs.map((f) => f.question)),
    ];
    expect(g.faqs.filter((f) => otherQs.includes(f.question))).toEqual([]);
    // Linked from the deposit guide, the fish-table game pages and the narrowed redemptions post.
    expect(getGuideBySlug('fire-kirin-how-to-add-money')!.relatedGuides).toContain(g.slug);
    for (const s of ['fire-kirin', 'orion-stars', 'juwa2']) {
      expect(
        guidesForGame(s).map((x) => x.slug),
        s,
      ).toContain(g.slug);
    }
    const post = getBlogPostBySlug('how-cash-app-withdrawals-work')!;
    expect(post.title).toBe('Redemption Limits at 99Sweepstakes: Quick Reference');
    expect(post.datePublished).toBe('2026-11-04');
    expect(post.dateModified).toBe('2026-12-11');
    expect(post.relatedGuides[0]).toBe(g.slug);
    expect(JSON.stringify(post.sections[0])).toContain(`(/guides/${g.slug})`);
    expect(post.metaDescription!.length).toBeGreaterThanOrEqual(120);
    expect(post.metaDescription!.length).toBeLessThanOrEqual(160);
  });
  it('publishes the sweepstakes fish games category guide that links to the how-it-works guide', () => {
    const g = getGuideBySlug('sweepstakes-fish-games')!;
    expect(g).toBeDefined();
    expect(g.datePublished).toBe('2026-12-16');
    expect(g.dateModified).toBe('2026-12-16');
    expect(g.ogImage).toBe(
      'https://99sweepstakes.com/images/feature/sweepstakes-fish-games-og.jpg',
    );
    expect(g.image).toMatch(/\/images\/feature\/sweepstakes-fish-games\.webp$/);
    expect(g.imageAlt.length).toBeGreaterThan(40);
    expect(g.seoTitle.length).toBeLessThanOrEqual(60);
    expect(g.seoTitle).toMatch(/sweepstakes fish games/i);
    expect(g.metaDescription.length).toBeGreaterThanOrEqual(120);
    expect(g.metaDescription.length).toBeLessThanOrEqual(160);
    expect(g.faqs.length).toBeGreaterThanOrEqual(5);
    const n = guideWordCount(g);
    expect(n).toBeGreaterThanOrEqual(900);
    expect(n).toBeLessThanOrEqual(1400);
    const text = allText(g);
    expect(text).toMatch(/sweepstakes fish game arcade room/i);
    expect(text).toMatch(/online fish games/i);
    expect(text).toMatch(/physical arcade/i);
    // Category overview: links to the how-it-works guide instead of duplicating it.
    expect(g.relatedGuides[0]).toBe('how-fish-table-games-work');
    for (const l of [
      '/guides/how-fish-table-games-work',
      '/guides/what-is-a-sweepstakes-casino',
      '/guides/how-to-cash-out-sweepstakes-games',
      '/rules',
      '/games',
      '/games/fire-kirin',
      '/games/orion-stars',
      '/games/juwa',
      '/games/juwa2',
      '/games/milky-way',
      '/games/game-vault',
      '/games/ultra-thunder',
      '/games/dragon-fury',
      '/games/royal-treasure',
      '/games/estar',
      '/games/vegas-sweeps',
      '/games/game-room',
      '/blog/complete-guide-to-sweepstakes-casinos',
      '/responsible-gaming',
    ]) {
      expect(text, l).toContain(`(${l})`);
    }
    expect(text).not.toMatch(/https?:\/\/|\]\((?!\/)/i);
    expect(text).not.toMatch(
      /xyz|backend|admin|fire kirin 2|river sweeps|near me|sweepstakes game rooms?|no.deposit|panda master|panda-master|ultra-panda|13 games|sweeps coins|gold coins|rtp|payout rate|\d+% payout|searches|monthly|limited time|act now|hurry/i,
    );
    const otherQs = [
      ...Object.values(gameExtras).flatMap((x) => (x.faqs ?? []).map((f) => f.question)),
      ...gameFaqs('Fire Kirin').map((f) => f.question),
      ...guides.filter((x) => x.slug !== g.slug).flatMap((x) => x.faqs.map((f) => f.question)),
    ];
    expect(g.faqs.filter((f) => otherQs.includes(f.question))).toEqual([]);
    // Linked back from the fish-table guide (body + related block), the cash-out guide, fish-table game pages and blog posts.
    const fish = getGuideBySlug('how-fish-table-games-work')!;
    expect(fish.relatedGuides).toContain(g.slug);
    expect(JSON.stringify(fish.sections)).toContain(`(/guides/${g.slug})`);
    expect(fish.dateModified).toBe('2026-12-18');
    expect(JSON.stringify(getGuideBySlug('how-to-cash-out-sweepstakes-games')!.sections)).toContain(
      `(/guides/${g.slug})`,
    );
    for (const s of ['fire-kirin', 'orion-stars', 'juwa2']) {
      expect(
        guidesForGame(s).map((x) => x.slug),
        s,
      ).toContain(g.slug);
    }
    expect(guidesForGame('cash-machine').map((x) => x.slug)).not.toContain(g.slug);
    for (const s of [
      'complete-guide-to-sweepstakes-casinos',
      'new-game-alert-fire-kirin-now-live',
    ]) {
      expect(getBlogPostBySlug(s)!.relatedGuides, s).toContain(g.slug);
    }
  });

  it('expands the fish table guide for "fish table games online" (keyword-plan item 6, Dec 18)', () => {
    const fish = getGuideBySlug('how-fish-table-games-work')!;
    expect(fish.seoTitle).toMatch(/fish table games online/i);
    expect(fish.seoTitle.length).toBeLessThanOrEqual(60);
    expect(fish.metaDescription).toMatch(/fish table games online/i);
    expect(fish.metaDescription.length).toBeGreaterThanOrEqual(120);
    expect(fish.metaDescription.length).toBeLessThanOrEqual(158);
    expect(fish.summary).toMatch(/fish table games online/i);
    const body = fish.sections
      .flatMap((x) => [x.heading, ...x.paragraphs, ...(x.list?.items ?? []), ...(x.after ?? [])])
      .join(' ');
    expect(body).toMatch(/fish table games online/i);
    expect(body).toMatch(/fire kirin online fish game/i);
    expect(
      fish.faqs.some((f) => /fish table games online/i.test(`${f.question} ${f.answer}`)),
    ).toBe(true);
    expect(fish.datePublished).toBe('2026-11-10');
    expect(fish.dateModified).toBe('2026-12-18');
    expect(fish.relatedGuides).toContain('sweepstakes-fish-games');
    expect(JSON.stringify(fish.sections)).toContain('(/guides/sweepstakes-fish-games)');
    const n = guideWordCount(fish);
    expect(n).toBeGreaterThanOrEqual(1300);
    expect(n).toBeLessThanOrEqual(1500);
    for (const f of fish.faqs) expect(f.answer).not.toMatch(/\]\(|</);
    const text = allText(fish);
    expect(text).not.toMatch(/https?:\/\/|\]\((?!\/)/i);
    expect(text).not.toMatch(
      /xyz|backend|admin|fire kirin 2|river sweeps|near me|sweepstakes game rooms?|no-deposit bonus|panda master|panda-master|ultra-panda|13 games|sweeps coins|gold coins|searches|monthly|limited time|act now|hurry|real money|income/i,
    );
    const otherQs = [
      ...Object.values(gameExtras).flatMap((x) => (x.faqs ?? []).map((f) => f.question)),
      ...gamesCatalogue.flatMap((x) => gameFaqs(x.title).map((f) => f.question)),
      ...guides.filter((x) => x.slug !== fish.slug).flatMap((x) => x.faqs.map((f) => f.question)),
    ];
    expect(fish.faqs.filter((f) => otherQs.includes(f.question))).toEqual([]);
    expect(new Set(fish.faqs.map((f) => f.question)).size).toBe(fish.faqs.length);
  });

  it('expands the Fire Kirin add-money guide for "fire kirin agent" (keyword-plan item 7, Dec 21)', () => {
    const g = getGuideBySlug('fire-kirin-how-to-add-money')!;
    expect(g.title).toBe('Fire Kirin: How to Add Money');
    expect(g.seoTitle).toMatch(/fire kirin agent/i);
    expect(g.seoTitle).toMatch(/add money/i);
    expect(g.seoTitle.length).toBeLessThanOrEqual(60);
    expect(g.metaDescription).toMatch(/fire kirin agent/i);
    expect(g.metaDescription).toMatch(/add money/i);
    expect(g.metaDescription.length).toBeGreaterThanOrEqual(140);
    expect(g.metaDescription.length).toBeLessThanOrEqual(160);
    expect(g.summary).toMatch(/fire kirin agent/i);
    expect(g.sections.map((x) => x.id)).toContain('fire-kirin-agent');
    expect(g.sections[0].paragraphs.join(' ')).toMatch(/fire kirin agent/i);
    expect(g.faqs.some((f) => /fire kirin agent/i.test(f.question + ' ' + f.answer))).toBe(true);
    expect(g.faqs.some((f) => /fire kirin: how to add money/i.test(f.question))).toBe(true);
    expect(g.datePublished).toBe('2026-11-10');
    expect(g.dateModified).toBe('2026-12-21');
    expect(g.image).toMatch(/\/images\/feature\/fire-kirin-how-to-add-money\.webp$/);
    expect(g.ogImage).toMatch(/\/images\/feature\/fire-kirin-how-to-add-money-og\.jpg$/);
    const secs = JSON.stringify(g.sections);
    for (const l of [
      '/games/fire-kirin',
      '/rules',
      '/guides/how-fish-table-games-work',
      '/guides/what-is-a-sweepstakes-casino',
      '/blog/new-game-alert-fire-kirin-now-live',
    ]) {
      expect(secs, l).toContain('(' + l + ')');
    }
    const n = guideWordCount(g);
    expect(n).toBeGreaterThanOrEqual(1250);
    expect(n).toBeLessThanOrEqual(1400);
    for (const f of g.faqs) expect(f.answer).not.toMatch(/\]\(|</);
    const text = allText(g);
    expect(text).not.toMatch(/https?:\/\/|\]\((?!\/)/i);
    expect(text).not.toMatch(
      /xyz|backend|admin|agent login|agent panel|become an agent|operator|fire kirin 2|river sweeps|near me|no-deposit bonus|panda master|panda-master|ultra-panda|13 games|sweeps coins|gold coins|searches|monthly|limited time|act now|hurry|income|commission/i,
    );
    const otherQs = [
      ...Object.values(gameExtras).flatMap((x) => (x.faqs ?? []).map((f) => f.question)),
      ...gamesCatalogue.flatMap((x) => gameFaqs(x.title).map((f) => f.question)),
      ...guides.filter((x) => x.slug !== g.slug).flatMap((x) => x.faqs.map((f) => f.question)),
    ];
    expect(g.faqs.filter((f) => otherQs.includes(f.question))).toEqual([]);
    expect(new Set(g.faqs.map((f) => f.question)).size).toBe(g.faqs.length);
  });

  it('publishes the VBlink is now Dragon Fury guide for "vblink download" without banned hosts or the old ultra-panda slug', () => {
    const g = getGuideBySlug('vblink-now-dragon-fury')!;
    expect(g).toBeDefined();
    expect(g.seoTitle).toMatch(/^VBlink Download/);
    expect(g.metaDescription).toMatch(/VBlink APK/);
    expect(g.metaDescription).toMatch(/VBlink online/);
    expect(g.datePublished).toBe('2026-12-23');
    expect(g.dateModified).toBe('2026-12-23');
    expect(g.image).toMatch(/\/images\/feature\/vblink-now-dragon-fury\.webp$/);
    expect(g.ogImage).toMatch(/\/images\/feature\/vblink-now-dragon-fury-og\.jpg$/);
    const n = guideWordCount(g);
    expect(n).toBeGreaterThanOrEqual(900);
    expect(n).toBeLessThanOrEqual(1400);
    const text = allText(g);
    for (const k of [/vblink download/i, /vblink apk/i, /vblink online/i, /vblink 777/i])
      expect(text).toMatch(k);
    const secs = JSON.stringify(g.sections);
    for (const l of [
      '/games/dragon-fury',
      '/rules',
      '/guides/fire-kirin-official-download',
      '/guides/how-fish-table-games-work',
      '/responsible-gaming',
    ]) {
      expect(secs, l).toContain('(' + l + ')');
    }
    expect(text).not.toMatch(/https?:\/\/|\]\((?!\/)/i);
    expect(text).not.toMatch(
      /xyz|\.club|backend|admin|agent|panda master|panda-master|ultra-panda|13 games|sweeps coins|gold coins|no.deposit|play\.google/i,
    );
    expect(JSON.stringify(g)).not.toMatch(/ultra-panda|panda-master/);
    expect(g.onlyGame).toBe('dragon-fury');
    expect(g.faqs.length).toBeGreaterThanOrEqual(4);
    // Dragon Fury game page links back in body copy.
    expect(JSON.stringify(gameExtras['dragon-fury'].sections)).toContain(
      '(/guides/vblink-now-dragon-fury)',
    );
  });
});
