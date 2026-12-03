/**
 * 99sweepstakes.com - Legal & Marketing Claims Register
 * All claims requiring legal counsel verification are centralised here.
 * See Section 11 of docs/BUILD_GUIDE.md.
 */

// LEGAL-REVIEW: Restricted states list (configurable).
// States with bans or restrictions on sweepstakes casinos (e.g., CA, CT, ID, IN, LA, ME, MI, MT, NV, NJ, NY, TN, WA).
export const restrictedStates: string[] = [
  'WA',
  'ID',
  'MI',
  'NV',
  'MT',
  'CA',
  'CT',
  'IN',
  'LA',
  'ME',
  'NJ',
  'NY',
  'TN',
];

// LEGAL-REVIEW: Minimum legal age requirement (18 vs 21 depending on state/jurisdiction)
export const MIN_AGE_REQUIREMENT = 18;

// LEGAL-REVIEW: Official Sweepstakes Mandatory Disclaimer
export const SWEEPSTAKES_OFFICIAL_DISCLAIMER =
  '* NO PURCHASE NECESSARY TO ENTER OR WIN. A PURCHASE WILL NOT INCREASE YOUR CHANCES OF WINNING. ' +
  'Daily free spins are available to verified account holders aged 18 or older. Void where prohibited by local jurisdictions. ' +
  'Sweeps Coins won through promotion mechanisms are subject to 1x play-through prior to eligible real prize redemption. ' +
  'Prize redemptions are subject to minimum point requirements and standard verification checks. ' +
  'Please read the comprehensive Sweepstakes Rules for details on alternate free routes of entry.';

export const FOOTER_LEGAL_NOTICE =
  'No purchase necessary. Void where prohibited. 18+ only. Terms and conditions apply. Play responsibly.';

/**
 * Registry of claims in marketing copy requiring substantiation
 */
export const legalClaimsRegistry = [
  {
    claim: 'Legal in 45+ States',
    location: 'Home (34:921), About (85:200)',
    concern:
      'Several US states have explicit restrictions/bans in 2025-2026. Needs counsel verification.',
    status: 'PENDING_LEGAL_REVIEW',
  },
  {
    claim: 'Instant Crypto / Cash App Payouts under 60 seconds',
    location: 'Hero, Features, How to Play',
    concern: 'Must match actual SLA capabilities and AML/KYC requirements.',
    status: 'PENDING_TECHNICAL_AND_LEGAL_REVIEW',
  },
  {
    claim: 'Withdrawals processed within 24 hours',
    location: 'SEO highlight card, Affiliate FAQ',
    concern: 'Inconsistent with under 60 seconds claim. Must align.',
    status: 'PENDING_ALIGNMENT',
  },
  {
    claim: 'Provably fair RNG technology / independently audited',
    location: 'Trust section, Game Detail',
    concern: 'Requires accredited test lab certificate (GLI, iTech Labs, BMM, etc.).',
    status: 'PENDING_AUDIT_VERIFICATION',
  },
  {
    claim: '$2M+ Total Paid Out, 50,000+ players online worldwide',
    location: 'Ticker, Hero',
    concern: 'FTC substantiation required for all quantitative performance metrics.',
    status: 'PENDING_DOCUMENTATION',
  },
  {
    claim: 'Earn 5% lifetime commission on all platform activity',
    location: 'Affiliates (34:1999)',
    concern: 'Requires clear Terms of Service and state-specific promotional legality check.',
    status: 'PENDING_LEGAL_REVIEW',
  },
] as const;
