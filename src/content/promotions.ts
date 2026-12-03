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
