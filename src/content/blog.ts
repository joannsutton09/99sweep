/**
 * 99sweepstakes.com - Blog Articles & Guides Content
 * Verbatim from Section 8.7 of docs/BUILD_GUIDE.md (Figma 34:2148)
 */

import { BlogPostItem } from '@/components/blog/blog-card';

export interface BlogPost extends BlogPostItem {
  /** Optional shorter <title> base when the headline is too long for the brand suffix. */
  seoTitle?: string;
  categoryTint?: 'purple' | 'amber' | 'green';
  readTime: string;
  contentParagraphs: string[];
}

export const featuredBlogPost: BlogPost = {
  slug: 'complete-guide-to-sweepstakes-casinos',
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
    'Online sweepstakes casinos have become a popular form of digital entertainment in many parts of the United States. Under the promotional sweepstakes model, players can enjoy casino-style games where local rules allow it. By operating on a dual-virtual-currency system, platforms like 99sweepstakes offer both free play for fun and eligible prize redemptions, subject to the published rules.',
    'At the heart of the sweepstakes model are Gold Coins (GC) and Sweeps Coins (SC). Gold Coins are strictly for fun and entertainment, allowing players to spin reels, test strategies, and explore new titles without any monetary stakes. In contrast, Sweeps Coins cannot be bought outright — they are obtained solely through complimentary promotions, daily login streaks, mail-in entries, and bonus allocations.',
    '// TODO(PM): content pending - Remaining detailed guide sections covering KYC verification, play-through requirements, and payment processing.',
  ],
};

export const blogPosts: BlogPost[] = [
  {
    slug: 'top-5-strategies-for-maximizing-sweeps-coins',
    title: 'Top 5 Strategies for Maximizing Your Sweeps Coins',
    seoTitle: 'Top 5 Sweeps Coins Strategies',
    category: 'STRATEGY',
    categoryTint: 'purple',
    excerpt:
      'Practical tips for managing your balance, using promotions, and getting more play out of your coins.',
    author: 'Marcus T.',
    date: 'Sep 4, 2025',
    readMinutes: 5,
    readTime: '5 Min Read',
    contentParagraphs: [
      'Managing your virtual coin balance is the single most critical discipline in sweepstakes entertainment. Experienced players avoid wagering their entire balance on high-volatility slots in a single session.',
      'Always leverage the daily login rewards and free spins. Logging in regularly helps keep your coin balance topped up, subject to the current promotion terms.',
      '// TODO(PM): content pending - Additional strategy points covering RTP selection and multiplier timing.',
    ],
  },
  {
    slug: 'new-game-alert-fire-kirin-now-live',
    title: 'New Game Alert: Fire Kirin Now Live',
    category: 'NEW RELEASE',
    categoryTint: 'green',
    excerpt: 'Fire Kirin, the popular fish shooting game, is now available on 99sweepstakes.',
    author: 'Jessica L.',
    date: 'Sep 2, 2025',
    readMinutes: 3,
    readTime: '3 Min Read',
    contentParagraphs: [
      'We are thrilled to announce that Fire Kirin has officially landed on 99sweepstakes! Grab your cannon for an underwater adventure with mythical sea creatures and multiplier targets.',
      'With customizable cannon power and intense arcade physics, Fire Kirin offers multiplayer arcade-style action that feels different from a standard slot game.',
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
      'Here is how prize redemptions to Cash App work. Redemption requests are reviewed by our support team and handled according to the published game rules.',
      'To get started, link your verified Cash App cashtag in your account settings. Ensure your legal identity verification is fully approved prior to requesting prize redemptions.',
      '// TODO(PM): content pending - Detailed walkthrough of minimum thresholds and transaction status tracking.',
    ],
  },
  {
    slug: 'understanding-rtp-what-every-player-should-know',
    title: 'Understanding RTP: What Every Player Should Know',
    seoTitle: 'Understanding RTP: A Player Guide',
    category: 'EDUCATION',
    categoryTint: 'purple',
    excerpt:
      'What Return to Player (RTP) percentages mean, and why no RTP figure guarantees a win in any single session.',
    author: 'David P.',
    date: 'Aug 25, 2025',
    readMinutes: 6,
    readTime: '6 Min Read',
    contentParagraphs: [
      'Return to Player (RTP) is a statistical metric that measures the percentage of all wagered currency a game is mathematically programmed to return to players over a very large number of plays. It is a long-term average, not a promise of what you will win in any session.',
      'RTP figures are set by each game provider; always check the information screen inside each game for details.',
      '// TODO(PM): content pending - Deep-dive into variance, hit frequencies, and provable fairness mathematics.',
    ],
  },
  {
    slug: 'referral-program-tips-for-affiliates',
    title: 'Referral Program Tips for Affiliates',
    category: 'AFFILIATE',
    categoryTint: 'green',
    excerpt: 'Practical promotion, social media, and disclosure tips for 99sweepstakes affiliates.',
    author: '99sweepstakes Team',
    date: 'Aug 20, 2025',
    readMinutes: 8,
    readTime: '8 Min Read',
    contentParagraphs: [
      'Our affiliate program pays a 5% recurring commission on referred player activity, as described on the affiliates page. Earnings depend entirely on your audience and are not guaranteed.',
      'The key to successful affiliate marketing lies in transparent disclosure, authentic stream overlays, and engaging your audience with daily bonus codes.',
      '// TODO(PM): content pending - Downloadable banner kits and stream overlay placement recommendations.',
    ],
  },
  {
    slug: 'weekend-promotions-double-sweeps-coins-event',
    title: 'Weekend Promotions: Double Sweeps Coins Event',
    seoTitle: 'Double Sweeps Coins Weekend Events',
    category: 'EVENT',
    categoryTint: 'amber',
    excerpt:
      'How our Double Sweeps Coins weekend events work. Check the promotions page for current dates and terms.',
    author: 'Marcus T.',
    date: 'Aug 15, 2025',
    readMinutes: 2,
    readTime: '2 Min Read',
    contentParagraphs: [
      "From time to time, 99sweepstakes runs a Double Sweeps Coins weekend. During an active event, eligible daily login rewards are doubled, as set out in that event's terms.",
      'Event dates, eligible games, and limits are announced on our promotions page, so check there before you play.',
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
