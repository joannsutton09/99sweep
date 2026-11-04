/**
 * 99sweepstakes.com - Blog Articles & Guides Content
 * Verbatim from Section 8.7 of docs/BUILD_GUIDE.md (Figma 34:2148)
 */

import { BlogPostItem } from '@/components/blog/blog-card';

export interface BlogPost extends BlogPostItem {
  categoryTint?: 'purple' | 'amber' | 'green';
  readTime: string;
  contentParagraphs: string[];
}

export const featuredBlogPost: BlogPost = {
  slug: 'complete-guide-to-sweepstakes-casinos-2025',
  title: 'The Complete Guide to Sweepstakes Casinos',
  category: 'FEATURED ARTICLE',
  categoryTint: 'amber',
  excerpt:
    'The complete beginner-to-pro breakdown of the legal sweepstakes casino model. Discover how Gold Coins, Sweeps Coins, and real cash redemptions work.',
  author: '99sweepstakes Team',
  date: 'Sep 5, 2025',
  readMinutes: 10,
  readTime: '10 Min Read',
  isFeatured: true,
  contentParagraphs: [
    'Online sweepstakes casinos have revolutionized digital gaming across the United States. Under the established promotional sweepstakes model, players can experience premier casino-style games without traditional gambling restrictions. By operating on a dual-virtual-currency system, platforms like 99sweepstakes offer both recreational free play and genuine prize redemption opportunities.',
    'At the heart of the sweepstakes model are Gold Coins (GC) and Sweeps Coins (SC). Gold Coins are strictly for fun and entertainment, allowing players to spin reels, test strategies, and explore new titles without any monetary stakes. In contrast, Sweeps Coins cannot be bought outright — they are obtained solely through complimentary promotions, daily login streaks, mail-in entries, and bonus allocations.',
    '// TODO(PM): content pending - Remaining detailed guide sections covering KYC verification, play-through requirements, and payment processing.',
  ],
};

export const blogPosts: BlogPost[] = [
  {
    slug: 'top-5-strategies-for-maximizing-sweeps-coins',
    title: 'Top 5 Strategies for Maximizing Your Sweeps Coins',
    category: 'STRATEGY',
    categoryTint: 'purple',
    excerpt:
      'Learn how professional players manage their balances, utilize promotions, and maximize their coin potential.',
    author: 'Marcus T.',
    date: 'Sep 4, 2025',
    readMinutes: 5,
    readTime: '5 Min Read',
    contentParagraphs: [
      'Managing your virtual coin balance is the single most critical discipline in sweepstakes entertainment. Top players never wager their entire reserve on high-volatility slots in a single session.',
      'Always leverage the daily login rewards and free spins. Consistent daily participation guarantees a steady replenishment of both Gold Coins and Sweeps Coins.',
      '// TODO(PM): content pending - Additional strategy points covering RTP selection and multiplier timing.',
    ],
  },
  {
    slug: 'new-game-alert-fire-kirin-now-live',
    title: 'New Game Alert: Fire Kirin Now Live',
    category: 'NEW RELEASE',
    categoryTint: 'green',
    excerpt:
      'Experience the adrenaline of our newest fish game release, packed with high multipliers and intense action.',
    author: 'Jessica L.',
    date: 'Sep 2, 2025',
    readMinutes: 3,
    readTime: '3 Min Read',
    contentParagraphs: [
      'We are thrilled to announce that Fire Kirin has officially landed on 99sweepstakes! Prepare your cannons for deep-sea adventure featuring legendary mythical sea dragons and explosive multiplier chains.',
      'With customizable cannon power and intense arcade physics, Fire Kirin delivers heart-pounding multiplayer competition unlike any standard slot game.',
      '// TODO(PM): content pending - Detailed weapon loadouts and boss multiplier charts.',
    ],
  },
  {
    slug: 'how-cash-app-withdrawals-work',
    title: 'How Cash App Withdrawals Work',
    category: 'GUIDE',
    categoryTint: 'purple',
    excerpt:
      'Our step-by-step guide to setting up Cash App redemptions, following the published game rules.',
    author: '99sweepstakes Team',
    date: 'Aug 29, 2025',
    readMinutes: 4,
    readTime: '4 Min Read',
    contentParagraphs: [
      'Cashing out your verified prize redemptions should be seamless. Redemptions are processed promptly by our 24/7 support team, following the published game rules.',
      'To get started, link your verified Cash App cashtag in your account settings. Ensure your legal identity verification is fully approved prior to requesting prize redemptions.',
      '// TODO(PM): content pending - Detailed walkthrough of minimum thresholds and transaction status tracking.',
    ],
  },
  {
    slug: 'understanding-rtp-what-every-player-should-know',
    title: 'Understanding RTP: What Every Player Should Know',
    category: 'EDUCATION',
    categoryTint: 'purple',
    excerpt:
      'Demystifying Return to Player percentages and how audited RNG guarantees transparency across all games.',
    author: 'David P.',
    date: 'Aug 25, 2025',
    readMinutes: 6,
    readTime: '6 Min Read',
    contentParagraphs: [
      'Return to Player (RTP) is a statistical metric that measures the percentage of all wagered currency a game is mathematically programmed to return to players over millions of spins.',
      'RTP figures are set by each game provider; always check the information screen inside each game for details.',
      '// TODO(PM): content pending - Deep-dive into variance, hit frequencies, and provable fairness mathematics.',
    ],
  },
  {
    slug: 'referral-program-tips-how-top-affiliates-earn-5k-month',
    title: 'Referral Program Tips: How Top Affiliates Earn $5K/Month',
    category: 'AFFILIATE',
    categoryTint: 'green',
    excerpt:
      'Discover the exact promotion systems, social media techniques, and copy blueprints used by our leading affiliates.',
    author: '99sweepstakes Team',
    date: 'Aug 20, 2025',
    readMinutes: 8,
    readTime: '8 Min Read',
    contentParagraphs: [
      'Our VIP Affiliate Program offers an industry-leading 5% lifetime recurring commission on all referred player activity. Leading stream partners and gaming communities are generating substantial monthly revenues.',
      'The key to successful affiliate marketing lies in transparent disclosure, authentic stream overlays, and engaging your audience with daily bonus codes.',
      '// TODO(PM): content pending - Downloadable banner kits and stream overlay placement recommendations.',
    ],
  },
  {
    slug: 'weekend-promotions-double-sweeps-coins-event',
    title: 'Weekend Promotions: Double Sweeps Coins Event',
    category: 'EVENT',
    categoryTint: 'amber',
    excerpt:
      'Unveiling our biggest promotional event of the month. Double your login bonuses and spin to win big this weekend.',
    author: 'Marcus T.',
    date: 'Aug 15, 2025',
    readMinutes: 2,
    readTime: '2 Min Read',
    contentParagraphs: [
      'This Friday through Sunday, 99sweepstakes is launching the Double Sweeps Coins Weekend Special. All daily login rewards will automatically yield 2x standard multipliers!',
      'Jump into any participating slot title to take advantage of amplified bonus rounds and community jackpot seed boosts.',
      '// TODO(PM): content pending - Event schedule and prize pool allocations.',
    ],
  },
];

// Never render internal TODO placeholders on the live site.
for (const post of [featuredBlogPost, ...blogPosts]) {
  post.contentParagraphs = post.contentParagraphs.filter((p) => !p.includes('TODO('));
}

export const allBlogPosts = [featuredBlogPost, ...blogPosts];

export function getBlogPostBySlug(slug: string): BlogPost | undefined {
  return allBlogPosts.find((post) => post.slug === slug);
}
