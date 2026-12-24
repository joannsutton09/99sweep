import { describe, it, expect } from 'vitest';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { gameFaqs } from '@/content/game-page';
import { gamesCatalogue } from '@/content/games-data';
import { gameExtras } from '@/content/game-extras';

// Dec 24, 2026: keyword-plan item 10 "play orion stars online" (4400, KD 9) - expand /games/orion-stars.
describe('/games/orion-stars expansion (play orion stars online)', () => {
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

  const os = gameExtras['orion-stars'];
  const game = gamesCatalogue.find((g) => g.slug === 'orion-stars')!;

  it('has 900-1400 words of unique copy in 8-10 sections', () => {
    expect(words(os)).toBeGreaterThanOrEqual(900);
    expect(words(os)).toBeLessThanOrEqual(1400);
    expect(os.sections!.length).toBeGreaterThanOrEqual(8);
    expect(os.sections!.length).toBeLessThanOrEqual(10);
  });

  it('targets the primary and secondary cluster in H1, title, meta and copy', () => {
    expect(game.h1).toBe('Play Orion Stars Online');
    expect(game.seoTitle.toLowerCase()).toContain('play orion stars online');
    expect(game.seoTitle.length).toBeLessThanOrEqual(60);
    expect(game.metaDescription.length).toBeGreaterThanOrEqual(120);
    expect(game.metaDescription.length).toBeLessThanOrEqual(160);
    const blob = JSON.stringify(os).toLowerCase();
    expect(os.intro!.toLowerCase()).toContain('play orion stars online');
    expect(blob).toContain('orion stars 777');
    expect(blob).toContain('no download');
    // "orion stars game" belongs to the Jan 4 how-to guide: short mention only.
    expect(blob.match(/orion stars game/g)!.length).toBeLessThanOrEqual(1);
  });

  it('leaves APK/download intent to the Dec 28 official-download guide', () => {
    const blob = JSON.stringify([os, game.seoTitle, game.metaDescription, game.h1]);
    expect(blob).not.toMatch(/apk/i);
    expect(blob).not.toMatch(/orion stars (777 )?download|download orion stars/i);
    expect(blob).not.toContain('orion-stars-official-download');
    expect(blob).not.toContain('orion-stars-how-to-play');
  });

  it('is dated 2026-12-24 with a WebP feature image and 1200x630 OG card that exist', () => {
    expect(os.dateModified).toBe('2026-12-24');
    expect(os.heroImage).toBe('/images/feature/game-orion-stars.webp');
    expect(os.ogImage).toBe('/images/feature/game-orion-stars-og.jpg');
    expect(os.heroImageAlt).toMatch(/Official Orion Stars logo/);
    expect(os.ogImageAlt).toMatch(/Official Orion Stars logo/);
    for (const p of [os.heroImage!, os.ogImage!]) {
      expect(existsSync(path.join(process.cwd(), 'public', p)), p).toBe(true);
    }
    // Only this game page opts into the visible feature image.
    const others = Object.entries(gameExtras).filter(([k]) => k !== 'orion-stars');
    others.forEach(([k, v]) => expect(v.heroImage, k).toBeUndefined());
  });

  it('links contextually to guides, game pages, blog and rules', () => {
    const secs = JSON.stringify(os.sections);
    for (const href of [
      '/guides/how-fish-table-games-work',
      '/guides/sweepstakes-fish-games',
      '/guides/how-to-cash-out-sweepstakes-games',
      '/guides/what-is-a-sweepstakes-casino',
      '/rules',
      '/responsible-gaming',
      '/blog/how-cash-app-withdrawals-work',
      '/blog/top-5-strategies-for-maximizing-sweeps-coins',
      '/games/fire-kirin',
      '/games/juwa2',
      '/games/milky-way',
      '/games/game-vault',
      '/games',
    ]) {
      expect(secs, href).toContain('(' + href + ')');
    }
    expect(secs.match(/\(\/rules\)/g)!.length).toBeGreaterThanOrEqual(2);
    // Varied anchors: no anchor text repeated for in-body links.
    const anchors = [...secs.matchAll(/\[([^\]]+)\]\((\/[^)]+)\)/g)].map((m) => m[1].toLowerCase());
    expect(new Set(anchors).size).toBe(anchors.length);
  });

  it('shows a related-guides block of existing guides only', () => {
    expect(os.guides!.length).toBeGreaterThanOrEqual(3);
    os.guides!.forEach((s) =>
      expect(
        [
          'how-fish-table-games-work',
          'sweepstakes-fish-games',
          'how-to-cash-out-sweepstakes-games',
          'what-is-a-sweepstakes-casino',
          'fire-kirin-how-to-add-money',
          'juwa-777-vs-juwa-2',
          'game-vault-999-guide',
          'ultra-panda-now-ultra-thunder',
          'fire-kirin-official-download',
          'vblink-now-dragon-fury',
        ],
        s,
      ).toContain(s),
    );
  });

  it('has unique FAQs and no unverified claims or banned links', () => {
    expect(os.faqs!.length).toBeGreaterThanOrEqual(5);
    const otherFaqs = [
      ...Object.entries(gameExtras)
        .filter(([k]) => k !== 'orion-stars')
        .flatMap(([, v]) => (v.faqs ?? []).map((f) => f.question)),
      ...gameFaqs('Orion Stars').map((f) => f.question),
    ];
    os.faqs!.forEach((f) => expect(otherFaqs).not.toContain(f.question));
    const blob = JSON.stringify([os, game.seoTitle, game.metaDescription]);
    expect(blob).not.toMatch(/\(\/games\/ultra-panda\)|https?:|www\./i);
    expect(blob).not.toMatch(
      /panda master|panda-master|\.com\/|\.club|mobi|xyz|13 games|sweeps coins|gold coins|no.deposit|backend|admin|agent|near me|you will win|earn \$|rtp of|payout rate|\d+% payout|monthly|guaranteed/i,
    );
  });
});
