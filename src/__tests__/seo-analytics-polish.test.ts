import { describe, it, expect, beforeEach, vi } from 'vitest';
import { track, hasAnalyticsConsent } from '@/lib/analytics';
import sitemap from '@/app/sitemap';
import robots from '@/app/robots';
import { gamesCatalogue } from '@/content/games-data';
import { indexableBlogPosts } from '@/content/blog';

describe('Analytics tracking client with consent gating', () => {
  beforeEach(() => {
    localStorage.clear();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (window as any).dataLayer = [];
    vi.restoreAllMocks();
  });

  it('rejects event tracking when cookie consent has not been granted', () => {
    expect(hasAnalyticsConsent()).toBe(false);

    track('cta_click', {
      cta: 'Join',
      location: 'Navbar',
    });

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    expect((window as any).dataLayer).toHaveLength(0);
  });

  it('allows event tracking when analytics consent is explicitly granted', () => {
    localStorage.setItem(
      '99s_cookie_consent',
      JSON.stringify({
        necessary: true,
        analytics: true,
        marketing: false,
        timestamp: new Date().toISOString(),
      }),
    );

    expect(hasAnalyticsConsent()).toBe(true);

    track('cta_click', {
      cta: 'Start Playing Free',
      location: 'Hero Home',
    });

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const dl = (window as any).dataLayer;
    expect(dl).toHaveLength(1);
    expect(dl[0].event).toBe('cta_click');
    expect(dl[0].cta).toBe('Start Playing Free');
    expect(dl[0].location).toBe('Hero Home');
  });

  it('tracks calculator and free spin interactions', () => {
    localStorage.setItem(
      '99s_cookie_consent',
      JSON.stringify({
        necessary: true,
        analytics: true,
        marketing: true,
        timestamp: new Date().toISOString(),
      }),
    );

    track('calculator_interaction', {
      referrals: 100,
      projectedEarnings: 1250,
    });

    track('free_spin_interaction', {
      action: 'spin_start',
    });

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const dl = (window as any).dataLayer;
    expect(dl).toHaveLength(2);
    expect(dl[0].event).toBe('calculator_interaction');
    expect(dl[0].referrals).toBe(100);
    expect(dl[1].event).toBe('free_spin_interaction');
  });
});

describe('Sitemap generation (src/app/sitemap.ts)', () => {
  it('includes all static, dynamic game, and dynamic blog routes', () => {
    const map = sitemap();
    const urls = map.map((m) => m.url);

    // Core static routes
    expect(urls).toContain('https://99sweepstakes.com');
    expect(urls).toContain('https://99sweepstakes.com/games');
    expect(urls).toContain('https://99sweepstakes.com/free-spin');
    expect(urls).toContain('https://99sweepstakes.com/affiliates');
    expect(urls).toContain('https://99sweepstakes.com/about');
    expect(urls).toContain('https://99sweepstakes.com/blog');

    // All 12 games
    for (const game of gamesCatalogue) {
      expect(urls).toContain(`https://99sweepstakes.com/games/${game.slug}`);
    }

    // All indexable blog posts (the noindex bonuses post is excluded)
    for (const post of indexableBlogPosts) {
      expect(urls).toContain(`https://99sweepstakes.com/blog/${post.slug}`);
    }

    // Excludes draft/auth routes
    expect(urls).not.toContain('https://99sweepstakes.com/login');
    expect(urls).not.toContain('https://99sweepstakes.com/signup');
    expect(urls).not.toContain('https://99sweepstakes.com/privacy');
    expect(urls).not.toContain('https://99sweepstakes.com/terms');
  });
});

describe('Robots configuration (src/app/robots.ts)', () => {
  it('correctly sets crawl rules and disallows draft and auth routes', () => {
    const rob = robots();
    expect(rob.sitemap).toEqual([
      'https://99sweepstakes.com/sitemap_index.xml',
      'https://99sweepstakes.com/sitemap.xml',
    ]);
    expect(rob.host).toBe('https://99sweepstakes.com');

    const rules = Array.isArray(rob.rules) ? rob.rules[0] : rob.rules;
    expect(rules.allow).toBe('/');

    const disallowed = rules.disallow as string[];
    expect(disallowed).toContain('/login');
    expect(disallowed).toContain('/signup');
    expect(disallowed).toContain('/account');
    expect(disallowed).toContain('/not-available');
    // Legal drafts stay crawlable so Google can see their noindex meta tag.
    expect(disallowed).not.toContain('/privacy');
    expect(disallowed).not.toContain('/terms');
    expect(disallowed).not.toContain('/responsible-gaming');
  });
});
