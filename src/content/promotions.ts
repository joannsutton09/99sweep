/**
 * 99sweepstakes.com - Promotions & Free Spin Content
 * Verbatim from Section 8.4 of docs/BUILD_GUIDE.md (Figma 34:1863)
 */

export interface FreeSpinStep {
  number: string;
  title: string;
  description: string;
}

export interface PromoCardData {
  id: string;
  badgeLabel: string;
  badgeTint: 'purple' | 'amber' | 'green';
  title: string;
  description: string;
}

export const freeSpinHero = {
  eyebrow: 'BONUSES & FREE PLAYS',
  title: 'Free Spins & Bonuses',
  subtitle:
    'How free spins, free plays and bonuses work on 99Sweepstakes. Every game follows the same published house rules, so you know your bonus and redemption terms before you play.',
};

export const freeSpinSteps: FreeSpinStep[] = [
  {
    number: '01',
    title: 'Get Your Login',
    description:
      'Tap Play Now on a game page or leave your WhatsApp number, and our team sets up your login.',
  },
  {
    number: '02',
    title: 'Make Your First Deposit',
    description: 'The minimum deposit is $10, and a 100% bonus applies on your first deposit.',
  },
  {
    number: '03',
    title: 'Play and Redeem',
    description:
      'Free plays, jackpots and free spins won inside a game redeem at 10%. Other redemptions follow the game rules.',
  },
];

export const promotionsList: PromoCardData[] = [
  {
    id: 'first-deposit',
    badgeLabel: 'FIRST DEPOSIT',
    badgeTint: 'purple',
    title: 'First Deposit Bonus',
    description: 'Top up and get a 100% bonus on your first deposit. The minimum deposit is $10.',
  },
  {
    id: 'free-plays',
    badgeLabel: 'FREE PLAYS',
    badgeTint: 'amber',
    title: 'Free Plays & Free Spins',
    description:
      'Free plays, jackpots and free spins won inside a game redeem at 10%. If you win $100 using free play, you can cash out $10.',
  },
  {
    id: 'refer-and-earn',
    badgeLabel: 'REFER & EARN',
    badgeTint: 'green',
    title: 'Refer & Earn',
    description:
      'Your friend deposits $10 and you earn $10, and your friend gets a 100% bonus on their first deposit. The referral bonus is 10% redeemable.',
  },
];

export const sweepstakesTermsText =
  '* NO PURCHASE NECESSARY TO ENTER OR WIN. A PURCHASE WILL NOT INCREASE YOUR CHANCES OF WINNING. 18+ only. Void where prohibited by local jurisdictions, and availability varies by state. Redemptions are subject to the published game rules. Please read the Sweepstakes Rules for details on the free route of entry.';

// Placeholder wheel prizes list - marked TODO(PM): pending owner supply
export const WHEEL_PRIZES = [
  { id: '1', label: '500 GC', color: '#7C3AED' },
  { id: '2', label: '1 SC', color: '#F59E0B' },
  { id: '3', label: '2x Multi', color: '#10B981' },
  { id: '4', label: '1,000 GC', color: '#7C3AED' },
  { id: '5', label: '5 SC', color: '#EF4444' },
  { id: '6', label: '250 GC', color: '#3B82F6' },
  { id: '7', label: '2 SC', color: '#F59E0B' },
  { id: '8', label: '50 GC', color: '#6366F1' },
];

/**
 * Expanded explainer on /free-spin (Dec 17, 2026). Absorbs the unpublished plan item
 * W4 "Guide: Free Play and Bonuses" into the existing bonuses page.
 * Every fact comes from the published house rules (rules.ts), the home FAQs or the
 * start post. [label](/path) links render via <GuideText />. The FAQ answers are plain
 * text so the visible FAQ and the FAQPage schema stay identical.
 */
export interface FreeSpinSection {
  id: string;
  heading: string;
  paragraphs: string[];
  list?: { ordered?: boolean; items: string[] };
}

export const freeSpinGuideIntro =
  'The cards above list the offers. Below, each bonus is explained in practice, including how it changes what you can redeem under the [published game rules](/rules).';

export const freeSpinGuideSections: FreeSpinSection[] = [
  {
    id: 'what-are-free-plays',
    heading: 'What free plays, free spins and jackpots are',
    paragraphs: [
      'The house rules group free plays, jackpots and free spins under one rule, "Free Plays, Jackpots & Free Spins", and describe them as won inside a game. They redeem at their own 10% rate, explained below. Every game on the [all games](/games) page follows the same house rules, whether you play slots or [sweepstakes fish games](/guides/sweepstakes-fish-games).',
    ],
  },
  {
    id: 'first-deposit-bonus',
    heading: 'The first-deposit bonus and the $10 minimum',
    paragraphs: [
      'The minimum deposit is $10, and a 100% bonus applies on your first deposit. The rules add that once you make a deposit, you can redeem winnings from a minimum of $30 up to a maximum of $300 within 24 hours.',
      'Before you pay, ask our team which bonus rule applies to your deposit. The rules describe two: the 100-50 Rule and the No Bonus Rule. They count winnings differently. See our [step-by-step start guide](/blog/complete-guide-to-sweepstakes-casinos) or [how to add money to Fire Kirin](/guides/fire-kirin-how-to-add-money).',
    ],
  },
  {
    id: 'bonus-rules',
    heading: 'How the 100-50 Rule and the No Bonus Rule treat bonuses',
    paragraphs: [
      'Under the 100-50 Rule, every deposit receives a 100% bonus, and any winnings are shared 50/50 between the player and the game. In the rules example, a $10 deposit becomes $20 to play with, and a $100 win pays you $50.',
      'The No Bonus Rule ("No Server Required") has no bonuses or promotions: you deposit and can cash out up to 3x your deposit, so a $10 deposit allows a cash-out of up to $30 and a $20 deposit up to $60. Each cash-out is based on your current deposit amount.',
      'So under the 100-50 Rule the bonus comes with a 50/50 split, while the No Bonus Rule has no bonus but caps cash-outs at 3x. Full wording and limits: [game rules](/rules).',
    ],
  },
  {
    id: 'ten-percent-rule',
    heading: 'The 10% redemption rule for free plays, jackpots and free spins',
    paragraphs: [
      'Free plays, jackpots and free spins won inside a game are redeemable at a 10% redemption rate. For example, if you win $100 using free play, you can cash out $10.',
      'There is no minimum withdrawal requirement for eligible amounts earned from free play, but a redemption request still follows the system rules: a minimum $10 deposit for each request, at least 20–25 minutes of gameplay first, and no back-to-back redemptions. When you are ready to redeem, [our cash-out walkthrough](/guides/how-to-cash-out-sweepstakes-games) takes you through a request step by step, and the [redemption limits quick reference](/blog/how-cash-app-withdrawals-work) puts the limits and the 10% rates on one screen.',
    ],
  },
  {
    id: 'refer-and-earn',
    heading: 'Refer & Earn bonus',
    paragraphs: [
      'When your friend deposits $10, you earn $10, and your friend gets a 100% bonus on their first deposit. The referral bonus is 10% redeemable. See [referral program tips](/blog/referral-program-tips-for-affiliates).',
    ],
  },
  {
    id: 'free-route-of-entry',
    heading: 'The free alternate route of entry',
    paragraphs: [
      'The promotional sweepstakes terms below state that no purchase is necessary to enter or win, and that a purchase will not increase your chances of winning. The details of the free route of entry are in the [Official Sweepstakes Rules](/sweepstakes-rules). New to the model? [What a sweepstakes casino is](/guides/what-is-a-sweepstakes-casino) explains "no purchase necessary".',
    ],
  },
  {
    id: 'common-mistakes',
    heading: 'Common bonus mistakes to avoid',
    paragraphs: [],
    list: {
      items: [
        'Expecting a no-deposit bonus: the house rules set a $10 minimum deposit.',
        'Not asking which rule applies. Confirm with support before you pay.',
        'Counting a free-play win in full: at 10%, a $100 free-play win cashes out as $10.',
        'Forgetting the system rules: a $10 minimum deposit per redemption request, 20–25 minutes of gameplay first, and no back-to-back redemptions.',
        'Treating bonuses as income. There is no guarantee of winning; set a spending limit with our [balance tips](/blog/top-5-strategies-for-maximizing-sweeps-coins) and the [responsible gaming](/responsible-gaming) page.',
      ],
    },
  },
];

export interface FreeSpinFaq {
  id: string;
  question: string;
  answer: string;
}

export const freeSpinFaqs: FreeSpinFaq[] = [
  {
    id: 'free-play-redemption',
    question: 'How much can I cash out from free plays, jackpots or free spins?',
    answer:
      'Free plays, jackpots and free spins won inside a game redeem at 10%. For example, if you win $100 using free play, you can cash out $10. There is no minimum withdrawal for eligible amounts earned from free play.',
  },
  {
    id: 'no-deposit-bonus',
    question: 'Is there a no-deposit bonus?',
    answer:
      'The house rules set a $10 minimum deposit, and the 100% bonus applies on your first deposit. The promotional sweepstakes terms state that no purchase is necessary to enter or win; the Official Sweepstakes Rules describe the free route of entry.',
  },
  {
    id: 'bonus-rule-difference',
    question: 'What is the difference between the 100-50 Rule and the No Bonus Rule?',
    answer:
      'Under the 100-50 Rule every deposit receives a 100% bonus and winnings are shared 50/50 between the player and the game. Under the No Bonus Rule there are no bonuses or promotions, and you can cash out up to 3x your deposit. Ask support which rule applies to your deposit before you pay.',
  },
  {
    id: 'redemption-conditions',
    question: 'What do I need before I can redeem?',
    answer:
      'The system rules require a minimum $10 deposit for each redemption request and at least 20–25 minutes of gameplay before redemption. Back-to-back redemptions are not allowed, and if you reach the maximum redemption limit, your next redemption is allowed after 24 hours.',
  },
];
