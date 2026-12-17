/**
 * 99sweepstakes.com - Blog articles
 *
 * Editorial rules: facts about how 99Sweepstakes works come only from the site's own
 * pages (/rules, game pages, FAQs, guides). No invented stats or payout claims.
 * Inline links use [text](/path) and are rendered by <GuideText />.
 *
 * Dates: `datePublished` is the day the post actually went live (the blog became
 * indexable on 2026-11-04); `dateModified` is the last real edit. The visible date and
 * the schema both come from these two ISO fields.
 */

import { BlogPostItem } from '@/components/blog/blog-card';
import { featureImage, formatDate } from '@/lib/seo';
import { author } from '@/content/authors';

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
  /** Keep the page out of search results, the sitemap, the blog index and related blocks. */
  noindex?: boolean;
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
  'date' | 'readTime' | 'image' | 'ogImage' | 'datePublished' | 'dateModified' | 'author'
> & {
  imageAlt: string;
  /** ISO date of a later real edit (defaults to LAST_EDIT). datePublished never changes. */
  dateModified?: string;
};

function post(input: PostInput): BlogPost {
  const img = featureImage(input.slug);
  return {
    ...input,
    author: author.name,
    datePublished: WENT_LIVE,
    dateModified: input.dateModified ?? LAST_EDIT,
    date: formatDate(WENT_LIVE),
    readTime: `${input.readMinutes} Min Read`,
    image: img.hero,
    ogImage: img.og,
  };
}

export const featuredBlogPost: BlogPost = post({
  slug: 'complete-guide-to-sweepstakes-casinos',
  title: 'How to Start Playing at 99Sweepstakes: Step by Step',
  seoTitle: 'How to Get a Login and Start Playing',
  metaDescription:
    'How to get your game login from the 99Sweepstakes team, sign in safely, fix a login that will not work, make a $10 first deposit and redeem, step by step.',
  category: 'FEATURED ARTICLE',
  categoryTint: 'amber',
  excerpt:
    'A practical walkthrough for first-time players: pick a game, get your login from our team, sign in safely, make a $10 first deposit, learn the house rules and redeem.',
  readMinutes: 8,
  isFeatured: true,
  dateModified: '2026-12-14',
  imageAlt:
    'Slot reels showing a 7, a star and a diamond beside gold coins on a purple background, with the title How to Start Playing at 99Sweepstakes',
  sections: [
    {
      paragraphs: [
        'This is the practical, step-by-step version of getting started: what you actually do on 99Sweepstakes, in order, from choosing a game and getting your login to your first redemption. If you would rather understand the model behind these games first, our main explainer, [what is a sweepstakes casino](/guides/what-is-a-sweepstakes-casino), covers it in plain English. Come back here when you are ready to play.',
        'You must be 18 or older, and availability varies by state, so check that sweepstakes games are allowed where you live before you start.',
      ],
    },
    {
      heading: 'Step 1: Pick a game',
      paragraphs: [
        'Open the [full list of sweepstakes games](/games) and choose a platform that looks fun. [Fire Kirin](/games/fire-kirin), [Orion Stars](/games/orion-stars) and [Juwa 2.0](/games/juwa2) are good places to look if you like fish games alongside slots. The same house rules apply to every game on the site, so you can choose on look and feel rather than on terms.',
        'If you have never played a fish game, spend five minutes on [how fish table games work](/guides/how-fish-table-games-work) first. It explains aiming, bullets and fish values, and why every shot uses credits from your balance. If you are still choosing a platform, our [guide to sweepstakes fish games](/guides/sweepstakes-fish-games) lists every game page with fish tables.',
      ],
    },
    {
      heading: 'Step 2: Ask our team for your game login',
      paragraphs: [
        'You do not create the game account yourself. Tap Play Now on the game page, or leave your WhatsApp number there, and our team sets up your login for the game you picked. If anything is unclear, you can also email support@99sweepstakes.com, and support is available 24/7.',
        'A person handles the set-up, so the first message is worth getting right. It saves a back-and-forth if you include:',
      ],
      list: {
        items: [
          'The game you want, by its current name (for example Ultra Thunder rather than Ultra Panda).',
          'The device you plan to play on, such as an Android phone, so the team can tell you the current way to open the game on it.',
          'Any questions you already have, for example which bonus rule suits the deposit you have in mind or how redemptions work.',
        ],
      },
    },
    {
      heading: 'Step 3: Sign in and keep your login private',
      paragraphs: [
        'Use the login exactly as the team sends it, and open the game only the way they describe. Keep the details to yourself: do not post them in group chats or hand them to someone who offers to "manage" your account. The [house rules](/rules) note that a good activity record keeps redemptions processing smoothly, and a login only you use is the simplest way to keep that record clean.',
        'Want to try a second platform later? Ask the team for a login for that game too, using the same Play Now form or WhatsApp contact on its page.',
        'If you knew a game by an older name, ask the team rather than assuming an old login still works. Several games here were renamed: Ultra Panda is now [Ultra Thunder](/games/ultra-thunder), E-Game is now [Estar](/games/estar) and Golden Treasure is now [Royal Treasure](/games/royal-treasure). Each of those game pages explains its own name change.',
      ],
    },
    {
      heading: 'Get your login and the game only from official contacts',
      paragraphs: [
        'Search results for game logins and downloads are full of lookalike pages. On 99Sweepstakes, login details and access instructions reach you through three places only: the Play Now form, the WhatsApp contact and the support email listed on the site. Anything else, such as a stranger in a comment thread, a page that asks for your password, or a file from a site you cannot trace back to us, is not an official route.',
        'Our [Fire Kirin APK safety guide](/guides/fire-kirin-official-download) shows the warning signs of unofficial download sites, and the [Game Vault 999 guide](/guides/game-vault-999-guide) applies the same checks to Game Vault. The advice is the same for every platform: if in doubt, ask support before you install or pay anything.',
      ],
    },
    {
      heading: 'If your login does not work',
      paragraphs: ['Most sign-in problems are quick to sort out. Work through these in order:'],
      list: {
        ordered: true,
        items: [
          'Check that you typed the login exactly as the team sent it, and that you are opening the game the way they described for your device.',
          'Check the name of the game. If you are trying an old name, ask the team which game your login belongs to.',
          'Contact support through Play Now, WhatsApp or support@99sweepstakes.com and say which game you are trying to open. Support is available 24/7.',
          'If the team says your account is flagged "at risk", the system rules make an update mandatory before you continue. Follow their instructions to complete it.',
        ],
      },
    },
    {
      heading: 'Step 4: Make your first deposit',
      paragraphs: [
        'The minimum deposit is $10, and a 100% bonus applies on your first deposit. Our team tells you how to add funds, so ask which payment options are available to you and which rule applies to your deposit before you pay. Only pay by a method confirmed through the contact details on 99Sweepstakes.',
        'For a full walkthrough on one platform, see [how to add money to Fire Kirin](/guides/fire-kirin-how-to-add-money). The steps are the same idea on the other games: login first, confirm the rule and amount, then deposit.',
      ],
    },
    {
      heading: 'Step 5: Read the rules before you play',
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
      heading: 'Step 6: Play, then redeem',
      paragraphs: [
        'After your first deposit you can redeem winnings from a minimum of $30 up to a maximum of $300 within 24 hours. If you reach the maximum redemption limit, your next redemption is allowed after 24 hours. Free plays, jackpots and free spins won inside a game redeem at 10%; our [guide to free plays and bonuses](/free-spin) explains how that rate works.',
        'When you are ready, [our cash-out walkthrough](/guides/how-to-cash-out-sweepstakes-games) takes you through a redemption request step by step, and the limits are summarised in [how redemptions work at 99Sweepstakes](/blog/how-cash-app-withdrawals-work).',
      ],
    },
    {
      heading: 'Keep it fun and in budget',
      paragraphs: [
        'Treat sweepstakes games as entertainment, not income, and decide on a spending limit before you start. There is no guarantee of winning. Our [responsible gaming](/responsible-gaming) page lists tools and contacts if you want to set limits or take a break.',
        'For ideas on making your balance last, read [five tips for managing your balance](/blog/top-5-strategies-for-maximizing-sweeps-coins), and for what return-to-player figures do and do not tell you, see [understanding RTP](/blog/understanding-rtp-what-every-player-should-know).',
      ],
    },
  ],
  relatedGuides: [
    'what-is-a-sweepstakes-casino',
    'fire-kirin-how-to-add-money',
    'how-to-cash-out-sweepstakes-games',
    'how-fish-table-games-work',
    'sweepstakes-fish-games',
    'juwa-777-vs-juwa-2',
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
    title: 'Top 5 Tips for Managing Your Game Balance',
    seoTitle: 'Top 5 Tips for Managing Your Balance',
    metaDescription:
      'Five practical habits for making your balance last on 99Sweepstakes: set a limit, start small, know your rule, take breaks and plan your redemptions.',
    category: 'TIPS',
    categoryTint: 'purple',
    excerpt:
      'Five practical habits for making your balance last on 99Sweepstakes: set a limit, start small, know your rule, take breaks and plan your redemptions.',
    readMinutes: 4,
    imageAlt:
      'Stack of shiny gold coins with stars on a purple background, with the title Top 5 Tips for Managing Your Game Balance',
    sections: [
      {
        paragraphs: [
          'No trick guarantees a win, and nobody outside the game publisher controls the results. What you can control is how you manage your balance. These five habits apply to every game on 99Sweepstakes, and they come straight from how the games and the [house rules](/rules) work.',
        ],
      },
      {
        heading: '1. Set a limit before you deposit',
        paragraphs: [
          'Decide how much you are comfortable spending and treat it as a hard stop. The minimum deposit is $10, and the rules state there is no deposit limit under the 100-50 Rule, which is exactly why a limit of your own matters. Our [responsible gaming](/responsible-gaming) page lists tools and contacts if you want help setting one.',
        ],
      },
      {
        heading: '2. Know what every action costs',
        paragraphs: [
          'In a fish game, [every shot uses credits](/guides/how-fish-table-games-work) whether it hits or misses, and stronger shots usually cost more. Start with smaller shots to learn how the game feels before you raise your bullet power, and do not chase losses by firing faster.',
        ],
      },
      {
        heading: '3. Know which rule applies to your deposit',
        paragraphs: [
          'Under the 100-50 Rule every deposit receives a 100% bonus and winnings are shared 50/50. Under the No Bonus Rule you can cash out up to 3x your deposit, with no bonuses or promotions. Ask support which rule applies before you pay, as explained in [how to add money to Fire Kirin](/guides/fire-kirin-how-to-add-money). The [free spins and bonuses page](/free-spin) explains how each bonus affects what you can redeem.',
        ],
      },
      {
        heading: '4. Take breaks',
        paragraphs: [
          'Rounds are quick and it is easy to lose track of time, so step away between sessions. If playing stops being fun, stop.',
        ],
      },
      {
        heading: '5. Plan around the redemption limits',
        paragraphs: [
          'The rules require at least 20–25 minutes of gameplay before a redemption and do not allow back-to-back redemptions. After a first deposit you can redeem from a minimum of $30 up to a maximum of $300 within 24 hours. [How redemptions work](/blog/how-cash-app-withdrawals-work) covers the details.',
          'New to the site? Our [step-by-step start guide](/blog/complete-guide-to-sweepstakes-casinos) shows the order of things.',
        ],
      },
    ],
    relatedGuides: [
      'how-to-cash-out-sweepstakes-games',
      'how-fish-table-games-work',
      'fire-kirin-how-to-add-money',
      'game-vault-999-guide',
    ],
    relatedPosts: ['complete-guide-to-sweepstakes-casinos', 'how-cash-app-withdrawals-work'],
    relatedGames: ['royal-treasure', 'estar'],
  }),
  post({
    slug: 'new-game-alert-fire-kirin-now-live',
    title: 'Fire Kirin on 99Sweepstakes: What to Know',
    seoTitle: 'Fire Kirin: What to Know Before You Play',
    metaDescription:
      'Fire Kirin is available on 99Sweepstakes. See what kind of game it is, how to get your login and what to know before your first deposit.',
    category: 'GAME SPOTLIGHT',
    categoryTint: 'green',
    excerpt:
      'Fire Kirin is available on 99Sweepstakes. See what kind of game it is, how to get your login and what to know before your first deposit.',
    readMinutes: 3,
    imageAlt:
      'Cartoon-style pink, gold and cyan fish with bubbles and a gold coin on a purple background, with the title Fire Kirin on 99Sweepstakes: What to Know',
    sections: [
      {
        paragraphs: [
          'Fire Kirin is available on 99Sweepstakes. It is a fish table game platform: you aim, fire and catch fish on screen, and its lobby also includes slots, so you can switch between a hands-on game and a spin-and-watch one.',
        ],
      },
      {
        heading: 'Where to start with Fire Kirin',
        paragraphs: [
          'Everything about the platform is on the [Fire Kirin game page](/games/fire-kirin), where you can tap Play Now to get your login. If fish games are new to you, [how fish table games work](/guides/how-fish-table-games-work) explains aiming, bullets and fish values before you spend anything.',
          'When you are ready for your first deposit, [how to add money to Fire Kirin](/guides/fire-kirin-how-to-add-money) covers the $10 minimum, the first-deposit bonus and what to confirm with support. Looking for the app itself? [The Fire Kirin APK guide](/guides/fire-kirin-official-download) explains how to get it through our team and avoid unofficial download sites, and [our cash-out guide](/guides/how-to-cash-out-sweepstakes-games) covers redeeming when you are done.',
        ],
      },
      {
        heading: 'Before you play',
        paragraphs: [
          'Fire Kirin is for players aged 18 and over, and availability varies by state. It follows the same published [game rules](/rules) as every other game on the site, so you can compare platforms on look and feel rather than on terms.',
        ],
      },
    ],
    relatedGuides: [
      'how-fish-table-games-work',
      'sweepstakes-fish-games',
      'fire-kirin-how-to-add-money',
      'fire-kirin-official-download',
    ],
    relatedPosts: ['complete-guide-to-sweepstakes-casinos'],
    relatedGames: ['fire-kirin'],
  }),
  post({
    slug: 'how-cash-app-withdrawals-work',
    title: 'Redemption Limits at 99Sweepstakes: Quick Reference',
    seoTitle: 'Redemption Limits: Quick Reference',
    metaDescription:
      'The redemption limits from the house rules on one screen: $30–$300 after a first deposit, the $300/$150 cap, the 3x No Bonus cap and free plays at 10%.',
    category: 'QUICK REFERENCE',
    categoryTint: 'purple',
    excerpt:
      'The redemption numbers from the house rules on one screen: limits, caps, 24-hour windows and the 10% rates, for a quick check before you play.',
    readMinutes: 2,
    dateModified: '2026-12-11',
    imageAlt:
      'Large gold star coin surrounded by smaller dollar and star coins on a purple background, with the title Redemption Limits at 99Sweepstakes',
    sections: [
      {
        paragraphs: [
          'This page is a quick reference: the redemption numbers from the published [game rules](/rules), on one screen. For the full walkthrough, including what to check before you ask, how a request goes and which payout methods to confirm, read our guide on [how to cash out sweepstakes games](/guides/how-to-cash-out-sweepstakes-games).',
        ],
      },
      {
        heading: 'Limits at a glance',
        paragraphs: ['The same numbers apply to every game on 99Sweepstakes:'],
        list: {
          items: [
            'After a first deposit: redeem from a minimum of $30 up to a maximum of $300 within 24 hours.',
            '100-50 Rule: cash-out limit of $300/$150 within 24 hours.',
            'No Bonus Rule: cash out up to 3x your current deposit ($10 → up to $30, $20 → up to $60).',
            'Points over the maximum limit: wiped out and paid at 10%.',
            'Free plays, jackpots and free spins: redeem at 10% ($100 → $10), with no minimum withdrawal.',
            'Refer & Earn: the referral bonus is 10% redeemable.',
            'Your redemption limit rises as your level increases.',
          ],
        },
      },
      {
        heading: 'Conditions at a glance',
        paragraphs: ['Every redemption request also has to meet the system rules:'],
        list: {
          items: [
            'A minimum $10 deposit for each redemption request.',
            'At least 20–25 minutes of gameplay before redemption.',
            'No back-to-back redemptions.',
            'After reaching the maximum redemption limit, the next redemption is allowed after 24 hours.',
          ],
        },
      },
      {
        heading: 'Before you rely on these numbers',
        paragraphs: [
          'If this page and the rules page ever differ, the rules page is the one to trust. Questions about payout methods are answered in the [cash-out guide](/guides/how-to-cash-out-sweepstakes-games): the rules do not list methods, so confirm the options with support first. A deposit comes before any redemption, and [how to add money to Fire Kirin](/guides/fire-kirin-how-to-add-money) shows how that works on one platform.',
        ],
      },
    ],
    relatedGuides: [
      'how-to-cash-out-sweepstakes-games',
      'fire-kirin-how-to-add-money',
      'what-is-a-sweepstakes-casino',
    ],
    relatedPosts: [
      'complete-guide-to-sweepstakes-casinos',
      'top-5-strategies-for-maximizing-sweeps-coins',
    ],
    relatedGames: [],
  }),
  post({
    slug: 'understanding-rtp-what-every-player-should-know',
    title: 'Understanding RTP: What Every Player Should Know',
    seoTitle: 'Understanding RTP: A Player Guide',
    metaDescription:
      'What Return to Player (RTP) percentages mean, why no RTP figure guarantees a win in any single session, and why 99Sweepstakes publishes no payout percentages.',
    category: 'EDUCATION',
    categoryTint: 'purple',
    excerpt:
      'What Return to Player (RTP) percentages mean, how volatility and session length change what you see, and why no RTP figure guarantees a win in any single session.',
    readMinutes: 5,
    dateModified: '2026-12-14',
    imageAlt:
      'Slot reels showing a 7, a star and a diamond with gold coins on a purple background, with the title Understanding RTP: What Every Player Should Know',
    sections: [
      {
        paragraphs: [
          'Return to Player (RTP) is a statistical metric that measures the percentage of all wagered currency a game is mathematically programmed to return to players over a very large number of plays. It is a long-term average, not a promise of what you will win in any session.',
          'No RTP figure can tell you what will happen in a single session, because outcomes in any one session vary widely around the long-term average. This post explains why, what else shapes your results, and what RTP means for you on 99Sweepstakes.',
        ],
      },
      {
        heading: 'Why one session tells you almost nothing',
        paragraphs: [
          'An average built from an enormous number of plays smooths out the swings. Your session does not. A short evening of play is a tiny sample, so it can land well above or well below any long-term figure, and both outcomes are normal.',
          'The same logic means a run of losses does not make a win "due", and a lucky streak does not mean a game is "hot". Each round is decided on its own. If you catch yourself raising your stake because you feel a win is coming, that is the moment to stop and take a break.',
        ],
      },
      {
        heading: 'Volatility: the part RTP leaves out',
        paragraphs: [
          'Two games can be built around a similar long-term average and still feel completely different. Volatility describes how often wins land and how big they tend to be. A lower-volatility game tends to pay smaller amounts more often; a higher-volatility game can go longer between wins, with larger swings when they come. Neither type pays more just because of how it feels to play.',
        ],
      },
      {
        heading: 'Slots and fish games work differently',
        paragraphs: [
          'On a slot, you start a spin and the game decides the outcome. In a fish game, you choose when and where to fire, and [every shot uses credits](/guides/how-fish-table-games-work) whether it hits or misses, with stronger shots usually costing more. That makes your own pace and shot choice part of how fast a balance moves, which is why starting with smaller shots is a sensible habit. Our [overview of sweepstakes fish games](/guides/sweepstakes-fish-games) shows where to find fish tables on this site.',
        ],
      },
      {
        heading: 'What this means on 99Sweepstakes',
        paragraphs: [
          '99Sweepstakes does not publish a payout percentage for any game, so be careful with any site or video that claims to know exact figures. If you want the background on the model itself, read [what a sweepstakes casino is](/guides/what-is-a-sweepstakes-casino). To compare platforms, browse the [all games](/games) page, and remember that the same [house rules](/rules) apply to each one.',
          'What you can redeem is set by those house rules, not by an RTP figure. Under the 100-50 Rule, winnings are shared 50/50 between the player and the game. Under the No Bonus Rule, you can cash out up to 3x your deposit. Points over the maximum limit are paid at 10%, and free plays, jackpots and free spins won inside a game redeem at 10%. [How to cash out sweepstakes games](/guides/how-to-cash-out-sweepstakes-games) puts these rules into a step-by-step request.',
        ],
      },
      {
        heading: 'Red flags to ignore',
        paragraphs: ['Treat any of these as a sales line, not information:'],
        list: {
          items: [
            'A website or video quoting an exact payout percentage for a game on 99Sweepstakes.',
            'Claims that a particular game, time of day or fish "always" pays.',
            'Predictor tools, "hacks" or paid tips that promise to beat a game.',
            'Anyone who asks for your login or a payment in exchange for a winning method.',
          ],
        },
      },
      {
        heading: 'How to use this knowledge',
        paragraphs: [
          'Decide on a budget before you play, treat every session as entertainment rather than income, and remember there is no guarantee of winning. Our [five habits for making your balance last](/blog/top-5-strategies-for-maximizing-sweeps-coins) turn this into a routine, and the [responsible gaming](/responsible-gaming) page lists tools and contacts if you want to set limits or take a break.',
        ],
      },
    ],
    relatedGuides: [
      'how-fish-table-games-work',
      'sweepstakes-fish-games',
      'what-is-a-sweepstakes-casino',
      'how-to-cash-out-sweepstakes-games',
    ],
    relatedPosts: [
      'complete-guide-to-sweepstakes-casinos',
      'top-5-strategies-for-maximizing-sweeps-coins',
    ],
    relatedGames: ['cash-machine', 'vegas-sweeps', 'game-room'],
  }),
  post({
    slug: 'referral-program-tips-for-affiliates',
    title: 'Referral Program Tips for Affiliates',
    metaDescription:
      'Referral program tips for 99Sweepstakes affiliates: honest promotion, clear disclosure, which pages to send your audience to and how Refer & Earn works.',
    category: 'AFFILIATE',
    categoryTint: 'green',
    excerpt:
      'How Refer & Earn and the affiliate program differ, what to tell the people you invite, what never to promise, and how to disclose clearly.',
    readMinutes: 5,
    dateModified: '2026-12-14',
    imageAlt:
      'Pink gift box with a gold ribbon and gold coins on a purple background, with the title Referral Program Tips for Affiliates',
    sections: [
      {
        paragraphs: [
          'The affiliates page describes the program as a 5% lifetime commission on referred player activity. Read that page and the program terms for the details, and remember that what you earn depends on your audience and is not guaranteed.',
          'Good affiliate marketing is honest: say clearly that you are an affiliate, describe what 99Sweepstakes actually offers, and never promise wins or income.',
        ],
      },
      {
        heading: 'Refer & Earn or the affiliate program?',
        paragraphs: [
          'There are two ways to invite people, and they suit different situations. Refer & Earn is for players inviting friends, and its terms sit in the [game rules](/rules). The affiliate program is for partners who promote 99Sweepstakes to an audience, such as a blog, a channel or a community; the [affiliate program page](/affiliates) has the details and the application.',
        ],
      },
      {
        heading: 'How Refer & Earn works',
        paragraphs: ['The rules set out three points:'],
        list: {
          items: [
            'When your friend deposits $10, you earn $10.',
            'Your friend gets a 100% bonus on their first deposit.',
            'The referral bonus is 10% redeemable.',
          ],
        },
      },
      {
        heading: 'Help your friend start the right way',
        paragraphs: [
          'Each friend gets their own login from our team: they tap Play Now on a game page or leave their WhatsApp number there. Never share your own login, even with someone you trust, because a login only you use keeps your activity record clean. Our walkthrough on [how to get a login and start playing](/blog/complete-guide-to-sweepstakes-casinos) is the easiest link to send. If you are unsure how a referral is recorded, ask support before your friend makes a deposit.',
        ],
      },
      {
        heading: 'What to tell the people you invite',
        paragraphs: ['A short, accurate summary builds more trust than hype. Cover these points:'],
        list: {
          items: [
            'The games are for players aged 18 and over, and availability varies by state.',
            'The minimum deposit is $10, and the first deposit gets a 100% bonus.',
            'Every game follows the same house rules, including the redemption conditions.',
            'There is no guarantee of winning; the games are entertainment, not income.',
          ],
        },
      },
      {
        heading: 'What never to say',
        paragraphs: [
          'Do not promise wins, income or "free money", and do not describe a no-deposit bonus: play starts with a $10 minimum deposit. Do not quote payout percentages; 99Sweepstakes publishes none, as our [guide to RTP](/blog/understanding-rtp-what-every-player-should-know) explains. And do not post download files or links from other sites. Send people to the official game pages instead, such as [Fire Kirin](/games/fire-kirin) or [Juwa 2.0](/games/juwa2), where they can ask for a login.',
        ],
      },
      {
        heading: 'Disclose clearly',
        paragraphs: [
          'Say that you are an affiliate, or that you earn something when people sign up through you, in plain words and close to the link, not hidden at the bottom of a page. Follow the rules of each platform you post on as well.',
        ],
      },
      {
        heading: 'Send your audience to the right pages',
        paragraphs: [
          'Audiences often ask the same first question, so point them to [what a sweepstakes casino is](/guides/what-is-a-sweepstakes-casino) and to our [step-by-step start guide](/blog/complete-guide-to-sweepstakes-casinos). For bonus questions, [free spins and bonuses](/free-spin) lists the first-deposit bonus, the 10% rate on free plays and Refer & Earn. Link to [responsible gaming](/responsible-gaming) whenever you talk about play.',
        ],
      },
    ],
    relatedGuides: ['what-is-a-sweepstakes-casino', 'how-fish-table-games-work'],
    relatedPosts: ['complete-guide-to-sweepstakes-casinos', 'how-cash-app-withdrawals-work'],
    relatedGames: [],
  }),
  post({
    slug: 'weekend-promotions-double-sweeps-coins-event',
    title: 'Bonuses at 99Sweepstakes: What the Rules Offer',
    seoTitle: 'Bonuses: What the Rules Offer',
    metaDescription:
      'The bonuses in the published game rules: the first-deposit bonus, the 100-50 Rule, the No Bonus Rule, free plays at 10% and Refer & Earn.',
    noindex: true,
    category: 'BONUSES',
    categoryTint: 'amber',
    excerpt:
      'The bonuses in the published game rules: the first-deposit bonus, the 100-50 Rule, the No Bonus Rule, free plays at 10% and Refer & Earn.',
    readMinutes: 3,
    imageAlt:
      'Gold coins with stars and dollar signs around a large coin on a purple background, with the title Bonuses at 99Sweepstakes: What the Rules Offer',
    sections: [
      {
        paragraphs: [
          'The bonuses that apply to every game on 99Sweepstakes are set out on the [game rules](/rules) page. This is a short summary.',
        ],
        list: {
          items: [
            'First deposit: a 100% bonus on your first deposit, with a $10 minimum deposit.',
            '100-50 Rule: every deposit receives a 100% bonus, and winnings are shared 50/50 between the player and the game.',
            'No Bonus Rule: deposit and cash out up to 3x your deposit, with no bonuses or promotions.',
            'Free plays, jackpots and free spins won inside a game redeem at 10%.',
            'Refer & Earn: your friend deposits $10 and you earn $10, and the referral bonus is 10% redeemable.',
          ],
        },
      },
      {
        heading: 'Where to go next',
        paragraphs: [
          'New here? [What a sweepstakes casino is](/guides/what-is-a-sweepstakes-casino) explains the model, and our [step-by-step guide to starting at 99Sweepstakes](/blog/complete-guide-to-sweepstakes-casinos) shows how to pick a game and get your login. If you want to invite friends, see the [referral tips](/blog/referral-program-tips-for-affiliates).',
        ],
      },
    ],
    relatedGuides: ['what-is-a-sweepstakes-casino', 'fire-kirin-how-to-add-money'],
    relatedPosts: ['complete-guide-to-sweepstakes-casinos', 'referral-program-tips-for-affiliates'],
    relatedGames: [],
  }),
];

export const allBlogPosts = [featuredBlogPost, ...blogPosts];

/** Posts that are indexable, listed on /blog, in the sitemap and in related blocks. */
export const indexableBlogPosts = allBlogPosts.filter((p) => !p.noindex);

export function getBlogPostBySlug(slug: string): BlogPost | undefined {
  return allBlogPosts.find((post) => post.slug === slug);
}

/** Blog posts that link to a given game page. */
export const blogPostsForGame = (gameSlug: string): BlogPost[] =>
  indexableBlogPosts.filter((p) => p.relatedGames.includes(gameSlug));
