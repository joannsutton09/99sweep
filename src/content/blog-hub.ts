/**
 * 99sweepstakes.com - /blog hub copy (Dec 20, 2026 hub strengthening).
 *
 * The blog hub introduces and points to the blog posts; it does not repeat their content.
 * Facts about how 99Sweepstakes works come only from the site's own pages and /rules.
 * Inline links use [text](/path) and are rendered by <GuideText />.
 */

export interface BlogHubGroup {
  id: string;
  heading: string;
  /** 1-2 sentences of context (links to related site pages, not to the posts in the cards). */
  context: string[];
  /** Blog post slugs shown as cards in this group, in order. */
  posts: string[];
}

export const BLOG_HUB_IMAGE = '/images/feature/blog.webp';
export const BLOG_HUB_OG_IMAGE = '/images/feature/blog-og.jpg';
export const BLOG_HUB_IMAGE_ALT =
  'Sweepstakes Blog: News & Guides feature image with the official 99Sweepstakes logo, stacked gold coins with stars and dollar signs, and sparkles on a purple background';

export const blogHubIntro: string[] = [
  'Welcome to the 99Sweepstakes sweepstakes blog. Our team publishes short articles about playing on the site: getting a first login, keeping track of your balance, reading redemption limits, understanding RTP and sharing the site with friends. Every article is listed below by topic.',
  'Each article sticks to what the site itself says and points back to the published [house rules](/rules), which are what apply to your account. For longer explainers on game types and individual platforms, the [player guides](/guides) go into more depth, and the [full list of games](/games) shows every platform you can play.',
  'New to the site? The featured article below is our step-by-step walkthrough for first-time players, from choosing a game and getting your login to a first deposit and a first redemption.',
];

export const blogHubFeaturedContext =
  'Start with the featured article. It takes a new player, in order, through picking a game, getting a login from our team, signing in safely, making the $10 minimum first deposit, learning which rules apply and redeeming.';

export const blogHubGroups: BlogHubGroup[] = [
  {
    id: 'balance-and-rtp',
    heading: 'Managing your balance and understanding RTP',
    context: [
      'These two articles are about expectations and habits. One shares habits for making a balance last, such as setting your own limit; the other explains what Return to Player percentages mean and why no RTP figure promises a result in any single session. For help setting a limit, see [responsible gaming](/responsible-gaming).',
    ],
    posts: [
      'top-5-strategies-for-maximizing-sweeps-coins',
      'understanding-rtp-what-every-player-should-know',
    ],
  },
  {
    id: 'games-and-redemptions',
    heading: 'Game spotlights and redemptions',
    context: [
      'One article looks at Fire Kirin and what to know before a first deposit there; the other puts the redemption numbers from the house rules on one screen, including limits and caps. For the full cash-out walkthrough, read [how to cash out sweepstakes games](/guides/how-to-cash-out-sweepstakes-games), and for the platform itself open the [Fire Kirin game page](/games/fire-kirin).',
    ],
    posts: ['new-game-alert-fire-kirin-now-live', 'how-cash-app-withdrawals-work'],
  },
  {
    id: 'referrals',
    heading: 'Referrals and sharing 99Sweepstakes',
    context: [
      'Planning to invite friends or promote the site? This article explains how Refer & Earn and the affiliate program differ, what to tell the people you invite, what never to promise and how to disclose clearly. See the [affiliate program page](/affiliates) for partner details and [free spins and bonuses](/free-spin) for bonus terms.',
    ],
    posts: ['referral-program-tips-for-affiliates'],
  },
];

export interface BlogHubFaq {
  id: string;
  question: string;
  answer: string;
}

export const blogHubFaqs: BlogHubFaq[] = [
  {
    id: 'what-is-on-the-blog',
    question: 'What kind of articles are on the 99Sweepstakes blog?',
    answer:
      'Short articles from our team: a step-by-step start for new players, tips for managing your game balance, an explanation of RTP, a Fire Kirin spotlight, a redemption limits quick reference and referral tips.',
  },
  {
    id: 'blog-or-guides',
    question: 'Should I read the blog or the player guides?',
    answer:
      'Both are useful. Blog articles are short reads on tips, limits and updates, while the player guides explain game types and individual platforms in more depth. The published game rules remain the reference for your account.',
  },
  {
    id: 'how-often-updated',
    question: 'How do I know when a blog article was last updated?',
    answer:
      'Each article shows its date, and the date it was last updated when it has been revised. If an article and the game rules ever seem to differ, follow the rules or ask support.',
  },
  {
    id: 'older-articles',
    question: 'Where can I find older blog articles?',
    answer:
      'Every current article is on this page, grouped by topic. Use the topic headings to jump to the section you need.',
  },
];
