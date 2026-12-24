export interface SiteSettings {
  siteName: string;
  supportEmail: string;
  heroTitle: string;
  heroSubtitle: string;
  footerTagline: string;
  minDepositUsd: number;
  minWithdrawCredits: number;
  maxWithdrawCredits: number;
  minGameTransferCredits: number;
  dailySpinCooldownHours: number;
  referrerBonus: number;
  referredBonus: number;
  affiliateMinDeposit: number;
  affiliateMaxDeposit: number;
  affiliateValidDays: number;
  affiliateHeroTitle: string;
  affiliateHeroDescription: string;
  spinCardTitle: string;
  spinCardSubtitle: string;
  affiliateCardTitle: string;
  affiliateCardSubtitle: string;
}

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  siteName: '99Sweepstakes',
  supportEmail: 'support@99sweepstakes.com',
  heroTitle: 'Sweepstakes Games, Real Prizes',
  heroSubtitle:
    'Play 24+ verified sweepstakes fish games, slots, and tables with instant credits and fast cash redemptions.',
  footerTagline: 'No purchase necessary. Play responsibly 21+.',
  minDepositUsd: 5,
  minWithdrawCredits: 10,
  maxWithdrawCredits: 300,
  minGameTransferCredits: 5,
  dailySpinCooldownHours: 24,
  referrerBonus: 10,
  referredBonus: 10,
  affiliateMinDeposit: 10,
  affiliateMaxDeposit: 500,
  affiliateValidDays: 14,
  affiliateHeroTitle: 'Earn With the 99Sweepstakes Affiliate Program',
  affiliateHeroDescription:
    'Invite players with your unique 7-character referral code and earn bonus credits on every qualifying deposit.',
  spinCardTitle: 'Daily Freeplay Wheel',
  spinCardSubtitle: 'Spin once every 24 hours to win 2 to 5 Freeplay Credits.',
  affiliateCardTitle: 'Refer & Earn Credits',
  affiliateCardSubtitle: 'Share your referral code and earn bonus credits when friends deposit.',
};
