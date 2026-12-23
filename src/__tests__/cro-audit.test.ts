import { describe, it, expect, beforeEach } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { navLinks, navAuthButtons } from '@/content/nav';
import { footerContent } from '@/content/footer';
import { track } from '@/lib/analytics';

const footerHrefs = footerContent.columns.flatMap((c) => c.links.map((l) => l.href));

describe('CRO audit (Dec 14 2026)', () => {
  it('header keeps 3-5 task doors and one CTA that goes to /signup', () => {
    expect(navLinks.length).toBeGreaterThanOrEqual(3);
    expect(navLinks.length).toBeLessThanOrEqual(5);
    expect(navAuthButtons.join.href).toBe('/signup');
  });

  it('pages moved out of the header stay linked in the footer (no orphans)', () => {
    for (const href of [
      '/free-spin',
      '/blog',
      '/about',
      '/affiliates',
      '/guides',
      '/contact',
      '/rules',
      '/games',
    ]) {
      expect(footerHrefs).toContain(href);
    }
  });

  describe('analytics consent', () => {
    beforeEach(() => {
      localStorage.clear();
      (window as unknown as { dataLayer?: unknown[] }).dataLayer = undefined;
    });
    it('reads the key the consent banner actually writes', () => {
      localStorage.setItem('99_cookie_consent', JSON.stringify({ analytics: true }));
      track('lead_form', { step: 'start', game: 'juwa', location: 'Game Page' });
      const dl = (window as unknown as { dataLayer: Array<Record<string, unknown>> }).dataLayer;
      expect(dl).toHaveLength(1);
      expect(dl[0].event).toBe('lead_form');
    });
    it('tracks nothing without consent', () => {
      track('scroll_depth', { percent: 50, path: '/' });
      expect((window as unknown as { dataLayer?: unknown[] }).dataLayer).toBeUndefined();
    });
  });

  it('no component mentions banned coin terms', () => {
    const walk = (dir: string): string[] =>
      readdirSync(dir).flatMap((f) => {
        const p = join(dir, f);
        return statSync(p).isDirectory() ? walk(p) : p.endsWith('.tsx') ? [p] : [];
      });
    for (const file of walk(join(process.cwd(), 'src/components'))) {
      const src = readFileSync(file, 'utf8');
      expect(src, file).not.toMatch(/Gold \(GC\)|Sweeps \(SC\)|Gold Coins|Sweeps Coins/);
    }
  });
});
