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
  eyebrow: 'DAILY WIN OPPORTUNITY',
  title: 'Daily Free Spin',
  subtitle:
    'Your daily free spin is waiting. Spin the wheel every day for a guaranteed chance to win Gold Coins, Sweeps Coins, and exclusive multipliers. Keep your streaks alive for mega prize tiers.',
};

export const freeSpinSteps: FreeSpinStep[] = [
  {
    number: '01',
    title: 'Log In Daily',
    description:
      'Access your dashboard every 24 hours to automatically unlock your daily free promotional spin.',
  },
  {
    number: '02',
    title: 'Spin the Wheel',
    description:
      'Tap play and watch the neon sweepstakes segment wheel align to lock in your reward.',
  },
  {
    number: '03',
    title: 'Claim Your Prize',
    description:
      'Instant token credits of Sweeps Coins or premium bonus play automatically top up your balance.',
  },
];

export const promotionsList: PromoCardData[] = [
  {
    id: 'welcome-bonus',
    badgeLabel: 'NEW PLAYERS',
    badgeTint: 'purple',
    title: 'Welcome Bonus',
    description: '500 Free Gold Coins + 5 Sweeps Coins on complete account registration.',
  },
  {
    id: 'daily-reward',
    badgeLabel: 'DAILY RECURRING',
    badgeTint: 'amber',
    title: 'Daily Login Reward',
    description: 'Claim free spins and bonus coins every 24 hours just by showing up.',
  },
  {
    id: 'weekend-special',
    badgeLabel: 'LIMITED EVENT',
    badgeTint: 'green',
    title: 'Weekend Special',
    description: 'Unlock 2x Sweeps Coins multipliers on all slots played between Friday & Sunday.',
  },
];

export const sweepstakesTermsText =
  '* NO PURCHASE NECESSARY TO ENTER OR WIN. A PURCHASE WILL NOT INCREASE YOUR CHANCES OF WINNING. Daily free spins are available to verified account holders aged 18 or older. Void where prohibited by local jurisdictions. Sweeps Coins won through promotion mechanisms are subject to 1x play-through prior to eligible real prize redemption. Prize redemptions are subject to minimum point requirements and standard verification checks. Please read the comprehensive Sweepstakes Rules for details on alternate free routes of entry.';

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
