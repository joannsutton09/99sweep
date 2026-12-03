import { describe, it, expect } from 'vitest';
import { allBlogPosts, getBlogPostBySlug } from '@/content/blog';
import { AVG_MONTHLY_COMMISSION_PER_PLAYER } from '@/content/affiliate';
import { promotionsList, freeSpinSteps } from '@/content/promotions';

describe('Content Pages Models & Utilities', () => {
  it('loads all 7 blog posts (1 featured + 6 grid articles)', () => {
    expect(allBlogPosts.length).toBe(7);
  });

  it('retrieves a blog post by slug', () => {
    const post = getBlogPostBySlug('complete-guide-to-sweepstakes-casinos');
    expect(post).toBeDefined();
    expect(post?.title).toBe('How to Start Playing at 99Sweepstakes: Step by Step');
    expect(post?.author).toBe('Olivia Jane Parker');
  });

  it('calculates affiliate commission correctly matching Figma 34:2065 ($1,250 for 100 players)', () => {
    const players = 100;
    const monthlyCommission = players * AVG_MONTHLY_COMMISSION_PER_PLAYER;
    expect(monthlyCommission).toBe(1250);
  });

  it('provides all 3 Free Spin onboarding steps', () => {
    expect(freeSpinSteps.length).toBe(3);
    expect(freeSpinSteps[0].number).toBe('01');
    expect(freeSpinSteps[1].number).toBe('02');
    expect(freeSpinSteps[2].number).toBe('03');
  });

  it('provides all 3 active promotions with valid badge tints', () => {
    expect(promotionsList.length).toBe(3);
    promotionsList.forEach((promo) => {
      expect(['purple', 'amber', 'green']).toContain(promo.badgeTint);
    });
  });
});

describe('Blog SEO titles', () => {
  it('every post title fits with the "| 99Sweepstakes" suffix', () => {
    for (const post of allBlogPosts) {
      const t = `${post.seoTitle ?? post.title} | 99Sweepstakes`;
      expect(t.length).toBeLessThanOrEqual(60);
    }
  });
  it('old dated slugs are gone', () => {
    expect(allBlogPosts.some((p) => /2025|5k/.test(p.slug))).toBe(false);
  });
});
