/**
 * 99sweepstakes.com - Affiliate Program Content
 * Verbatim from Section 8.5 of docs/BUILD_GUIDE.md (Figma 34:1976)
 */

export const affiliateHero = {
  eyebrow: 'VIP PARTNER PROGRAM',
  title: 'Sweepstakes Affiliate Program',
  description:
    'Earn while you play with our sweepstakes affiliate program. Invite your friends, community, or followers and earn an industry-leading 5% lifetime commission on all platform activity.',
  ctaText: 'Apply Now to Earn',
};

export const affiliateSteps = [
  {
    number: '01',
    title: 'Sign Up',
    description:
      'Create your dedicated affiliate account in under two minutes with automated link tracking.',
  },
  {
    number: '02',
    title: 'Share Your Link',
    description:
      'Promote your invite code on social networks, stream overlays, blogs, or directly to friends.',
  },
  {
    number: '03',
    title: 'Earn Commission',
    description:
      "Claim 5% lifetime reward commission on all referred players' promotional platform plays.",
  },
];

export const affiliateBenefits = [
  {
    id: 'lifetime',
    title: 'Lifetime Commissions',
    description:
      'Keep receiving payout commissions on referred players forever as long as they play.',
    iconName: 'infinity',
  },
  {
    id: 'dashboard',
    title: 'Real-Time Dashboard',
    description:
      'Monitor views, registrations, active multipliers, and earnings in split second live updates.',
    iconName: 'chart-line',
  },
  {
    id: 'payouts',
    title: 'Instant Payouts',
    description:
      'Withdraw your commissions anytime directly to Cash App, crypto, or local bank transfers.',
    iconName: 'zap',
  },
  {
    id: 'marketing',
    title: 'Marketing Materials',
    description:
      'Get high conversion overlays, banners, and ready-to-publish social assets on demand.',
    iconName: 'folder',
  },
  {
    id: 'support',
    title: 'Dedicated Support',
    description:
      'Enjoy direct personal messaging support with your dedicated growth account manager.',
    iconName: 'headset',
  },
  {
    id: 'no-cap',
    title: 'No Earning Cap',
    description:
      'Refer unlimited players. Scale your payout commission potential with zero upper ceilings.',
    iconName: 'arrow-up',
  },
];

// Commission Calculator Constants
// Assumed average monthly play volume yields $12.50 monthly commission per active referral
// 100 players * $12.50 = $1,250.00 / month (matches Figma 34:2065)
export const AVG_MONTHLY_COMMISSION_PER_PLAYER = 12.5;

export const affiliateTestimonial = {
  quote:
    "Switching my stream overlays to promote 99Sweepstakes was the best decision I made this year. The 5% commission tracks perfectly in real-time, and my community loves the instant crypto payouts. I'm averaging over $4k in commissions every single month!",
  author: 'Dustin "VegasSpins" V.',
  role: 'Verified Top Partner (2,400+ Referrals)',
  rating: 5,
};
