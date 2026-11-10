/**
 * 99sweepstakes.com - Blog articles
 *
 * Editorial rules: facts about how 99sweepstakes works come only from the site's own
 * pages (/rules, game pages, FAQs, guides). No invented stats or payout claims.
 * Inline links use [text](/path) and are rendered by <GuideText />.
 *
 * Dates: `datePublished` is the day the post actually went live (the blog became
 * indexable on 2026-11-04); `dateModified` is the last real edit. The visible date and
 * the schema both come from these two ISO fields.
 */

import { BlogPostItem } from '@/components/blog/blog-card';
import { featureImage, formatDate } from '@/lib/seo';

export interface BlogSection {
  heading?: string;
  paragraphs: string[];
  list?: { ordered?: boolean; items: string[] };
}

export interface BlogPost extends BlogPostItem {
  /** Optional shorter <title> base when the headline is too long for the brand suffix. */
  seoTitle?: string;
  /** Meta description (falls back to the excerpt). */
  metaDescription?: string;
  categoryTint?: 'purple' | 'amber' | 'green';
  readTime: string;
  /** ISO date the post went live. */
  datePublished: string;
  /** ISO date of the last real edit. */
  dateModified: string;
  /** Responsive WebP hero (public path). */
  image: string;
  /** Absolute 1200x630 Open Graph / Twitter / schema image. */
  ogImage: string;
  imageAlt: string;
  sections: BlogSection[];
  /** Guide slugs shown in the "Related guides & posts" block. */
  relatedGuides: string[];
  /** Other blog slugs shown in the "Related guides & posts" block. */
  relatedPosts: string[];
  /** Game slugs linked from the block; these game pages link back to the post. */
  relatedGames: string[];
}

const WENT_LIVE = '2026-11-04';
const LAST_EDIT = '2026-11-10';

type PostInput = Omit<
  BlogPost,
  'date' | 'readTime' | 'image' | 'ogImage' | 'datePublished' | 'dateModified'
> & { imageAlt: string };

function post(input: PostInput): BlogPost {
  const img = featureImage(input.slug);
  return {
    ...input,
    datePublished: WENT_LIVE,
    dateModified: LAST_EDIT,
    date: formatDate(WENT_LIVE),
    readTime: `${input.readMinutes} Min Read`,
    image: img.hero,
    ogImage: img.og,
  };
}

export const featuredBlogPost: BlogPost = post({
  slug: 'complete-guide-to-sweepstakes-casinos',
  title: 'How to Start Playing at 99sweepstakes: Step by Step',
  seoTitle: 'How to Start Playing: Step-by-Step Guide',
  metaDescription:
    'A practical walkthrough for first-time players: pick a game, get your login, make a $10 first deposit, learn the house rules and redeem.',
  category: 'FEATURED ARTICLE',
  categoryTint: 'amber',
  excerpt:
    'A practical walkthrough for first-time players: pick a game, get your login, make a $10 first deposit, learn the house rules and redeem.',
  author: '99sweepstakes Team',
  readMinutes: 6,
  isFeatured: true,
  imageAlt:
    'Slot reels showing a 7, a star and a diamond beside gold coins on a purple background, with the title How to Start Playing at 99sweepstakes',
  sections: [
    {
      paragraphs: [
        'This is the practical, step-by-step version of getting started: what you actually do on 99sweepstakes, in order, from choosing a game to your first redemption. If you would rather understand the model behind these games first, our main explainer, [what is a sweepstakes casino](/guides/what-is-a-sweepstakes-casino), covers it in plain English. Come back here when you are ready to play.',
        'You must be 18 or older, and availability varies by state, so check that sweepstakes games are allowed where you live before you start.',
      ],
    },
    {
      heading: 'Step 1: Pick a game',
      paragraphs: [
        'Open the [full list of sweepstakes games](/games) and choose a platform that looks fun. [Fire Kirin](/games/fire-kirin), [Orion Stars](/games/orion-stars) and [Juwa 2.0](/games/juwa2) are good places to look if you like fish games alongside slots. The same house rules apply to every game on the site, so you can choose on look and feel rather than on terms.',
        'If you have never played a fish game, spend five minutes on [how fish table games work](/guides/how-fish-table-games-work) first. It explains aiming, bullets and fish values, and why every shot uses credits from your balance.',
      ],
    },
    {
      heading: 'Step 2: Ask for your login',
      paragraphs: [
        'You do not create the game account yourself. Tap Play Now on the game page, or leave your WhatsApp number there, and our team sets up your login for the game you picked. If anything is unclear, you can also email support@99sweepstakes.com, and support is available 24/7.',
      ],
    },
    {
      heading: 'Step 3: Make your first deposit',
      paragraphs: [
        'The minimum deposit is $10, and a 100% bonus applies on your first deposit. Our team tells you how to add funds, so ask which payment options are available to you and which rule applies to your deposit before you pay. Only pay by a method confirmed through the contact details on 99sweepstakes.',
        'For a full walkthrough on one platform, see [how to add money to Fire Kirin](/guides/fire-kirin-how-to-add-money). The steps are the same idea on the other games: login first, confirm the rule and amount, then deposit.',
      ],
    },
    {
      heading: 'Step 4: Read the rules before you play',
      paragraphs: ['The published [game rules](/rules) are the source to trust. In short:'],
      list: {
        items: [
          '100-50 Rule: every deposit receives a 100% bonus, and winnings are shared 50/50 between the player and the game.',
          'No Bonus Rule: you deposit and can cash out up to 3x your deposit, for example up to $30 on a $10 deposit, with no bonuses or promotions.',
          'System rules: a minimum $10 deposit for each redemption request, at least 20–25 minutes of gameplay before redemption, and no back-to-back redemptions.',
        ],
      },
    },
    {
      heading: 'Step 5: Play, then redeem',
      paragraphs: [
        'After your first deposit you can redeem winnings from a minimum of $30 up to a maximum of $300 within 24 hours. If you reach the maximum redemption limit, your next redemption is allowed after 24 hours. Free plays, jackpots and free spins won inside a game redeem at 10%.',
        'If you plan to cash out through an app, our post on [how Cash App withdrawals work](/blog/how-cash-app-withdrawals-work) walks through the details.',
      ],
    },
    {
      heading: 'Keep it fun and in budget',
      paragraphs: [
        'Treat sweepstakes games as entertainment, not income, and decide on a spending limit before you start. There is no guarantee of winning. Our [responsible gaming](/responsible-gaming) page lists tools and contacts if you want to set limits or take a break.',
        'For ideas on stretching your balance, read [five ways to manage your coins](/blog/top-5-strategies-for-maximizing-sweeps-coins), and for what return-to-player figures do and do not tell you, see [understanding RTP](/blog/understanding-rtp-what-every-player-should-know).',
      ],
    },
  ],
  relatedGuides: [
    'what-is-a-sweepstakes-casino',
    'fire-kirin-how-to-add-money',
    'how-fish-table-games-work',
  ],
  relatedPosts: [
    'top-5-strategies-for-maximizing-sweeps-coins',
    'how-cash-app-withdrawals-work',
    'referral-program-tips-for-affiliates',
  ],
  relatedGames: ['fire-kirin', 'orion-stars', 'juwa2'],
});

export const blogPosts: BlogPost[] = [
  post({
    slug: 'top-5-strategies-for-maximizing-sweeps-coins',
    title: 'Top 5 Strategies for Maximizing Your Sweeps Coins',
    seoTitle: 'Top 5 Sweeps Coins Strategies',
    category: 'STRATEGY',
    categoryTint: 'purple',
    excerpt:
      'Practical tips for managing your balance, using promotions, and getting more play out of your coins.',
    author: 'Marcus T.',
    readMinutes: 5,
    imageAlt:
      'Stack of shiny gold coins with stars on a purple background, with the title Top 5 Strategies for Maximizing Your Sweeps Coins',
    sections: [
      {
        paragraphs: [
          'Managing your virtual coin balance is the single most critical discipline in sweepstakes entertainment. Experienced players avoid wagering their entire balance on high-volatility slots in a single session.',
          'Always leverage the daily login rewards and free spins. Logging in regularly helps keep your coin balance topped up, subject to the current promotion terms.',
        ],
      },
      {
        heading: 'Know how your game spends your balance',
        paragraphs: [
          'Balance management starts with understanding what each action costs. In a fish game, [every shot uses credits](/guides/how-fish-table-games-work) whether it hits or misses, so smaller shots at the start stretch a session further than raising your bullet power straight away.',
          'Before you rely on any tip, check the [house rules](/rules) that apply to deposits and redemptions, and set a limit you are comfortable with using our [responsible gaming](/responsible-gaming) page. New to the site? Our [step-by-step start guide](/blog/complete-guide-to-sweepstakes-casinos) shows the order of things.',
        ],
      },
    ],
    relatedGuides: ['how-fish-table-games-work', 'what-is-a-sweepstakes-casino'],
    relatedPosts: [
      'complete-guide-to-sweepstakes-casinos',
      'weekend-promotions-double-sweeps-coins-event',
    ],
    relatedGames: [],
  }),
  post({
    slug: 'new-game-alert-fire-kirin-now-live',
    title: 'New Game Alert: Fire Kirin Now Live',
    category: 'NEW RELEASE',
    categoryTint: 'green',
    excerpt: 'Fire Kirin, the popular fish shooting game, is now available on 99sweepstakes.',
    author: 'Jessica L.',
    readMinutes: 3,
    imageAlt:
      'Cartoon-style pink, gold and cyan fish with bubbles and a gold coin on a purple background, with the title New Game Alert: Fire Kirin Now Live',
    sections: [
      {
        paragraphs: [
          'We are thrilled to announce that Fire Kirin has officially landed on 99sweepstakes! Grab your cannon for an underwater adventure with mythical sea creatures and multiplier targets.',
          'With customizable cannon power and intense arcade physics, Fire Kirin offers multiplayer arcade-style action that feels different from a standard slot game.',
        ],
      },
      {
        heading: 'Where to start with Fire Kirin',
        paragraphs: [
          'Everything about the platform is on the [Fire Kirin game page](/games/fire-kirin), where you can tap Play Now to get your login. If fish games are new to you, [how fish table games work](/guides/how-fish-table-games-work) explains aiming, bullets and fish values before you spend anything.',
          'When you are ready for your first deposit, [how to add money to Fire Kirin](/guides/fire-kirin-how-to-add-money) covers the $10 minimum, the first-deposit bonus and what to confirm with support. The [game rules](/rules) apply to Fire Kirin exactly as they do to every other game.',
        ],
      },
    ],
    relatedGuides: ['how-fish-table-games-work', 'fire-kirin-how-to-add-money'],
    relatedPosts: ['complete-guide-to-sweepstakes-casinos'],
    relatedGames: ['fire-kirin'],
  }),
  post({
    slug: 'how-cash-app-withdrawals-work',
    title: 'How Cash App Withdrawals Work',
    category: 'GUIDE',
    categoryTint: 'purple',
    excerpt:
      'Our step-by-step guide to setting up Cash App redemptions, following the published game rules.',
    author: '99sweepstakes Team',
    readMinutes: 4,
    imageAlt:
      'Large gold coin with a star surrounded by smaller dollar coins on a purple background, with the title How Cash App Withdrawals Work',
    sections: [
      {
        paragraphs: [
          'Here is how prize redemptions to Cash App work. Redemption requests are reviewed by our support team and handled according to the published game rules.',
          'To get started, link your verified Cash App cashtag in your account settings. Ensure your legal identity verification is fully approved prior to requesting prize redemptions.',
        ],
      },
      {
        heading: 'What the rules say about redeeming',
        paragraphs: [
          'The [game rules](/rules) set the conditions for every redemption: a minimum $10 deposit for each request, at least 20–25 minutes of gameplay first and no back-to-back redemptions. After a first deposit you can redeem winnings from a minimum of $30 up to a maximum of $300 within 24 hours.',
          'You need a deposit before you can redeem, so if you have not made one yet, see [how deposits work on Fire Kirin](/guides/fire-kirin-how-to-add-money). New players can also follow our [start-to-finish walkthrough](/blog/complete-guide-to-sweepstakes-casinos).',
        ],
      },
    ],
    relatedGuides: ['fire-kirin-how-to-add-money', 'what-is-a-sweepstakes-casino'],
    relatedPosts: ['complete-guide-to-sweepstakes-casinos'],
    relatedGames: [],
  }),
  post({
    slug: 'understanding-rtp-what-every-player-should-know',
    title: 'Understanding RTP: What Every Player Should Know',
    seoTitle: 'Understanding RTP: A Player Guide',
    category: 'EDUCATION',
    categoryTint: 'purple',
    excerpt:
      'What Return to Player (RTP) percentages mean, and why no RTP figure guarantees a win in any single session.',
    author: 'David P.',
    readMinutes: 6,
    imageAlt:
      'Slot reels showing a 7, a star and a diamond with gold coins on a purple background, with the title Understanding RTP: What Every Player Should Know',
    sections: [
      {
        paragraphs: [
          'Return to Player (RTP) is a statistical metric that measures the percentage of all wagered currency a game is mathematically programmed to return to players over a very large number of plays. It is a long-term average, not a promise of what you will win in any session.',
          'RTP figures are set by each game provider; always check the information screen inside each game for details.',
        ],
      },
      {
        heading: 'What this means on 99sweepstakes',
        paragraphs: [
          '99sweepstakes does not publish a payout percentage for any game, so be careful with any site or video that claims to know exact figures. Fish games also work differently from slots: you choose when and where to fire, as explained in [how fish table games work](/guides/how-fish-table-games-work).',
          'If you want the background on the model itself, read [what a sweepstakes casino is](/guides/what-is-a-sweepstakes-casino). To compare platforms, browse the [all games](/games) page, and remember that the same [house rules](/rules) apply to each one.',
        ],
      },
    ],
    relatedGuides: ['how-fish-table-games-work', 'what-is-a-sweepstakes-casino'],
    relatedPosts: [
      'complete-guide-to-sweepstakes-casinos',
      'top-5-strategies-for-maximizing-sweeps-coins',
    ],
    relatedGames: [],
  }),
  post({
    slug: 'referral-program-tips-for-affiliates',
    title: 'Referral Program Tips for Affiliates',
    category: 'AFFILIATE',
    categoryTint: 'green',
    excerpt: 'Practical promotion, social media, and disclosure tips for 99sweepstakes affiliates.',
    author: '99sweepstakes Team',
    readMinutes: 8,
    imageAlt:
      'Pink gift box with a gold ribbon and gold coins on a purple background, with the title Referral Program Tips for Affiliates',
    sections: [
      {
        paragraphs: [
          'Our affiliate program pays a 5% recurring commission on referred player activity, as described on the affiliates page. Earnings depend entirely on your audience and are not guaranteed.',
          'The key to successful affiliate marketing lies in transparent disclosure, authentic stream overlays, and engaging your audience with daily bonus codes.',
        ],
      },
      {
        heading: 'Send your audience to the right pages',
        paragraphs: [
          'Full program details live on the [affiliates page](/affiliates). Players who simply invite a friend can also use Refer & Earn, which the [game rules](/rules) describe: when your friend deposits $10 you earn $10, your friend gets a 100% bonus on their first deposit and the referral bonus is 10% redeemable.',
          'Audiences often ask the same first question, so point them to [what a sweepstakes casino is](/guides/what-is-a-sweepstakes-casino) and to our [step-by-step start guide](/blog/complete-guide-to-sweepstakes-casinos). Be clear that there is no guarantee of winning, and link to [responsible gaming](/responsible-gaming) when you talk about play.',
        ],
      },
    ],
    relatedGuides: ['what-is-a-sweepstakes-casino', 'how-fish-table-games-work'],
    relatedPosts: [
      'complete-guide-to-sweepstakes-casinos',
      'weekend-promotions-double-sweeps-coins-event',
    ],
    relatedGames: [],
  }),
  post({
    slug: 'weekend-promotions-double-sweeps-coins-event',
    title: 'Weekend Promotions: Double Sweeps Coins Event',
    seoTitle: 'Double Sweeps Coins Weekend Events',
    category: 'EVENT',
    categoryTint: 'amber',
    excerpt:
      'How our Double Sweeps Coins weekend events work. Check the promotions page for current dates and terms.',
    author: 'Marcus T.',
    readMinutes: 2,
    imageAlt:
      'Gold coins with stars and dollar signs around a large coin on a purple background, with the title Weekend Promotions: Double Sweeps Coins Event',
    sections: [
      {
        paragraphs: [
          "From time to time, 99sweepstakes runs a Double Sweeps Coins weekend. During an active event, eligible daily login rewards are doubled, as set out in that event's terms.",
          'Event dates, eligible games, and limits are announced on our promotions page, so check there before you play.',
        ],
      },
      {
        heading: 'Before you join an event',
        paragraphs: [
          'Open the [promotions page](/free-spin) for the current dates and terms, and read the [game rules](/rules) so you know how deposits and redemptions work. Free plays, jackpots and free spins won inside a game redeem at 10%, as the rules explain.',
          'New here? [What a sweepstakes casino is](/guides/what-is-a-sweepstakes-casino) explains how promotions fit in, our [step-by-step guide to starting at 99sweepstakes](/blog/complete-guide-to-sweepstakes-casinos) shows how to pick a game and get your login, and [five ways to manage your coins](/blog/top-5-strategies-for-maximizing-sweeps-coins) helps your balance last through the weekend.',
        ],
      },
    ],
    relatedGuides: ['what-is-a-sweepstakes-casino', 'how-fish-table-games-work'],
    relatedPosts: [
      'complete-guide-to-sweepstakes-casinos',
      'top-5-strategies-for-maximizing-sweeps-coins',
      'referral-program-tips-for-affiliates',
    ],
    relatedGames: [],
  }),
];

export const allBlogPosts = [featuredBlogPost, ...blogPosts];

export function getBlogPostBySlug(slug: string): BlogPost | undefined {
  return allBlogPosts.find((post) => post.slug === slug);
}

/** Blog posts that link to a given game page. */
export const blogPostsForGame = (gameSlug: string): BlogPost[] =>
  allBlogPosts.filter((p) => p.relatedGames.includes(gameSlug));
