/**
 * 99sweepstakes.com - House rules (apply to ALL games)
 * Source: client rules document. Grammar cleaned up; meaning and numbers unchanged.
 */

export interface RuleSection {
  id: string;
  title: string;
  intro?: string;
  items: string[];
}

export const RULES_PATH = '/rules';

export const rulesSections: RuleSection[] = [
  {
    id: 'first-deposit',
    title: 'First Deposit Bonus',
    items: [
      'Top up and get a 100% bonus on your first deposit.',
      'Once you make a deposit, you can redeem winnings from a minimum of $30 up to a maximum of $300 within 24 hours.',
      'Redemptions are processed instantly, and our support team is available 24/7 to assist you.',
    ],
  },
  {
    id: '100-50-rule',
    title: '100-50 Rule',
    intro:
      'Every deposit receives a 100% bonus. Any winnings are shared 50/50 between the player and the game, and cash-outs are processed automatically.',
    items: [
      'Example: if you deposit $10, the game adds $10 more (total $20). If you win $100, you receive $50 and the game keeps $50.',
      'There is no deposit limit.',
      'The cash-out limit is $300/$150 within 24 hours.',
      'Any points over the maximum limit will be wiped out and paid at 10%.',
      'As you keep playing, your level increases, and so does your redemption limit.',
    ],
  },
  {
    id: 'no-bonus-rule',
    title: 'No Bonus Rule (No Server Required)',
    intro: 'Deposit and win up to 3x your deposit.',
    items: [
      'Deposit $10 and you can cash out up to $30.',
      'Deposit $20 and you can cash out up to $60.',
      'Each cash-out is based on your current deposit amount (3x return).',
      'No bonuses or promotions: just fair and straightforward play.',
      'Points over the maximum limit will be wiped out and paid at 10%.',
      'The minimum deposit is $10.',
    ],
  },
  {
    id: 'system-rules',
    title: 'System Rules',
    items: [
      'A minimum $10 deposit is required for each redemption request.',
      'At least 20–25 minutes of gameplay is required before redemption.',
      'Back-to-back redemptions are not allowed.',
      'Maintaining a good activity record ensures smooth processing.',
      'If an account is flagged as "at risk," an update is mandatory.',
      'If you reach the maximum redemption limit, your next redemption is allowed after 24 hours.',
    ],
  },
  {
    id: 'free-plays',
    title: 'Free Plays, Jackpots & Free Spins',
    intro:
      'Free plays, jackpots and free spins won inside a game are redeemable at a 10% redemption rate.',
    items: [
      'Example: if you win $100 using free play, you can cash out $10.',
      'There is no minimum withdrawal requirement; you may cash out any eligible amount earned from free play.',
    ],
  },
  {
    id: 'refer-and-earn',
    title: 'Refer & Earn',
    intro: 'Invite your friends and get rewarded.',
    items: [
      'Your friend deposits $10 and you earn $10.',
      'Your friend gets a 100% bonus on their first deposit.',
      'The referral bonus is 10% redeemable.',
    ],
  },
];

/** Short summary shown on every game page (links to the full rules page). */
export const rulesSummary: string[] = [
  '100% bonus on every deposit (100-50 Rule: winnings split 50/50; cash-out limit $300/$150 within 24 hours).',
  'No Bonus Rule: deposit and cash out up to 3x (e.g. $10 → up to $30). Minimum deposit $10.',
  'At least 20–25 minutes of gameplay before redemption; no back-to-back redemptions.',
  'Free plays, jackpots and free spins redeem at 10%. Points over the maximum limit are paid at 10%.',
  'Refer a friend: they deposit $10, you earn $10 (referral bonus is 10% redeemable).',
];

/**
 * "These rules in practice" links on /rules (each sentence only restates what the
 * linked guide or post already says). [label](/path) links render via <GuideText />.
 */
export const rulesInPractice: string[] = [
  'Making a first deposit? [How to add money to Fire Kirin](/guides/fire-kirin-how-to-add-money) walks through getting your account, the $10 minimum and the first-deposit bonus.',
  'Ready to redeem? [How to cash out sweepstakes games](/guides/how-to-cash-out-sweepstakes-games) walks through a cash-out request step by step using the rules above, [the redemption limits quick reference](/blog/how-cash-app-withdrawals-work) puts the numbers on one screen, and [five habits for making your balance last](/blog/top-5-strategies-for-maximizing-sweeps-coins) shows how to plan around them.',
  'Choosing between Juwa and Juwa 2.0? [Our Juwa comparison](/guides/juwa-777-vs-juwa-2) shows what is identical on 99Sweepstakes, including these rules.',
  'Planning a first Game Vault session? [The Game Vault 999 guide](/guides/game-vault-999-guide) explains which house rules apply.',
  'Inviting friends? [Referral program tips](/blog/referral-program-tips-for-affiliates) covers Refer & Earn, and the [affiliate program page](/affiliates) has the partner details.',
  'Want the bonus terms in one place? [Free spins and bonuses](/free-spin) lists the first-deposit bonus, the 10% rate on free plays, jackpots and free spins, and Refer & Earn.',
  'Looking for fish tables? [Our guide to sweepstakes fish games](/guides/sweepstakes-fish-games) explains the arcade-style category and lists the game pages that offer fish tables.',
  'New to sweepstakes games? Start with [what a sweepstakes casino is](/guides/what-is-a-sweepstakes-casino), or see [every player guide](/guides).',
];
