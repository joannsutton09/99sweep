/**
 * 99sweepstakes.com - /guides hub copy (Dec 19, 2026 hub strengthening).
 *
 * The hub summarises and points to the guides; it does not repeat guide content.
 * Facts about how 99Sweepstakes works come only from the site's own pages and /rules.
 * Inline links use [text](/path) and are rendered by <GuideText />.
 */

export interface GuidesHubGroup {
  id: string;
  heading: string;
  /** 1-2 sentences of context, with links to the guides in this group. */
  context: string[];
  /** Guide slugs shown as cards in this group, in order. */
  guides: string[];
}

export const GUIDES_HUB_IMAGE = '/images/feature/guides.webp';
export const GUIDES_HUB_OG_IMAGE = '/images/feature/guides-og.jpg';
export const GUIDES_HUB_IMAGE_ALT =
  'Sweepstakes Game Guides feature image with the official 99Sweepstakes logo, a slot machine showing a 7, a star and a diamond, and gold coins on a purple background';

export const guidesHubIntro: string[] = [
  'This page is the starting point for every player guide on 99Sweepstakes. The guides explain how sweepstakes games work, how fish table games play, how to get a login for a particular platform, and how deposits and cash-outs work under our published [game rules](/rules).',
  'Each guide covers one topic in plain English, so you can jump straight to the question you have instead of reading everything. If you are new, start with the getting started section below. If you already know which game you want, open its page from the game list further down, or follow [our step-by-step walkthrough for new players](/blog/complete-guide-to-sweepstakes-casinos).',
  'The guides summarise and explain; the [house rules](/rules) are what apply to your account. They set the minimum deposit, the bonuses and how redemptions work, and the same rules apply to every game on the site. For free plays, free spins and bonus terms in one place, see [free spins and bonuses](/free-spin).',
];

export const guidesHubGroups: GuidesHubGroup[] = [
  {
    id: 'getting-started',
    heading: 'Getting started with sweepstakes games',
    context: [
      'New to the sweepstakes model? Start with [what a sweepstakes casino is](/guides/what-is-a-sweepstakes-casino), which explains how the model works, how it differs from a regular casino and what to check before you play.',
    ],
    guides: ['what-is-a-sweepstakes-casino'],
  },
  {
    id: 'fish-table-games',
    heading: 'Fish table games',
    context: [
      'Fish games are arcade-style shooters where you aim and fire at fish on the screen. The [sweepstakes fish games overview](/guides/sweepstakes-fish-games) maps the category and lists the game pages with fish tables, while [how fish table games work](/guides/how-fish-table-games-work) explains a round itself: aiming, bullets, fish values and balance.',
    ],
    guides: ['sweepstakes-fish-games', 'how-fish-table-games-work'],
  },
  {
    id: 'platforms-and-logins',
    heading: 'Game platforms and logins',
    context: [
      'These guides cover individual platforms and how to get access to them. [Compare Juwa 777 with Juwa 2.0](/guides/juwa-777-vs-juwa-2) if you are choosing between the two versions, read the [Game Vault 999 guide](/guides/game-vault-999-guide) before a first session, see [what changed when Ultra Panda became Ultra Thunder](/guides/ultra-panda-now-ultra-thunder), or learn [how to get Fire Kirin the official way](/guides/fire-kirin-official-download) instead of from unofficial download sites.',
    ],
    guides: [
      'juwa-777-vs-juwa-2',
      'game-vault-999-guide',
      'ultra-panda-now-ultra-thunder',
      'fire-kirin-official-download',
    ],
  },
  {
    id: 'deposits-and-cash-outs',
    heading: 'Deposits and cashing out',
    context: [
      'Before you top up, [how to add money to Fire Kirin](/guides/fire-kirin-how-to-add-money) walks through getting your account, the $10 minimum and the first-deposit bonus. When you are ready to redeem, the guide to [cashing out sweepstakes games](/guides/how-to-cash-out-sweepstakes-games) takes a request step by step using the house rules.',
    ],
    guides: ['fire-kirin-how-to-add-money', 'how-to-cash-out-sweepstakes-games'],
  },
];

export const guidesHubGamesBlock = {
  id: 'game-pages',
  heading: 'Where to play: game pages',
  paragraphs: [
    'Each game on 99Sweepstakes has its own page with details about the platform and a Play Now form where our team sets up your login. Browse the [full list of games](/games), or go straight to the game you want:',
  ],
};

export interface GuidesHubFaq {
  id: string;
  question: string;
  answer: string;
}

export const guidesHubFaqs: GuidesHubFaq[] = [
  {
    id: 'which-guide-first',
    question: 'Which guide should I read first if I am new to 99Sweepstakes?',
    answer:
      'Start with the guide on what a sweepstakes casino is, then read the game rules page so you know the minimum deposit, the bonus rules and how redemptions work. After that, open the guide for the game or topic you care about.',
  },
  {
    id: 'rules-per-game',
    question: 'Does each game have its own set of guides and rules?',
    answer:
      'The same published house rules apply to every game on 99Sweepstakes. Some guides focus on one platform, such as Game Vault, Juwa and Juwa 2.0, Ultra Thunder or Fire Kirin, but they explain access and what to expect rather than different rules.',
  },
  {
    id: 'login-help',
    question: 'Where do I get a login after I have read a guide?',
    answer:
      'Open the page for the game you want to play and use the Play Now form, or leave your WhatsApp number there. Our team sets up your login and tells you the current way to access that game.',
  },
  {
    id: 'guides-vs-rules',
    question: 'Are the guides a replacement for the game rules?',
    answer:
      'No. The guides explain topics in plain English and point to the relevant rules, but the game rules page is the reference for deposits, bonuses, redemption limits and system rules. If a guide and the rules ever seem to differ, follow the rules or ask support.',
  },
];
