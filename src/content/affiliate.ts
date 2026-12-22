/**
 * 99sweepstakes.com - Affiliate Program Content
 *
 * Dec 22, 2026 improvement: /affiliates strengthened. The page now sticks to what the site
 * itself says about the program (a 5% lifetime commission on referred player activity, payout
 * terms confirmed by the affiliate team when you apply, applications by the form or
 * affiliates@) and to the Refer & Earn terms in /rules. Unverified marketing claims that were
 * on the page before (earnings figures, a commission calculator, a partner testimonial,
 * dashboard, instant-payout and account-manager claims) were removed.
 * Inline links use [text](/path) and are rendered by <GuideText />.
 */

export const AFFILIATE_IMAGE = '/images/feature/affiliates.webp';
export const AFFILIATE_OG_IMAGE = '/images/feature/affiliates-og.jpg';
export const AFFILIATE_IMAGE_ALT =
  'Sweepstakes Affiliate Program feature image with the official 99Sweepstakes logo, a wrapped gift box, a gold coin and a share icon on a purple background';

export const affiliateHero = {
  eyebrow: 'PARTNER PROGRAM',
  title: 'Sweepstakes Affiliate Program',
  description:
    'For partners who promote 99Sweepstakes to an audience, such as a blog, a channel or a community. The program is a 5% lifetime commission on referred player activity.',
  ctaText: 'Apply Now',
};

/** Short intro under the hero description. */
export const affiliateIntro: string[] = [
  'If you run a blog, a stream, a social channel or a community and want to recommend 99Sweepstakes to the people who follow you, this page explains how the affiliate program works, how it differs from the Refer & Earn offer for players, and how to apply.',
  'Everything here follows what the site itself says about the program. Where a detail is not published, such as payout timing or payment methods, the affiliate team confirms it with you when you apply, so ask them rather than relying on figures from other sites. The published [sweepstakes game rules](/rules) apply to every player you refer.',
];

export const affiliateSteps = [
  {
    number: '01',
    title: 'Apply',
    description:
      'Use the Apply Now button to send your name, email, main channel and channel link, or email the affiliate team at affiliates@99sweepstakes.com.',
  },
  {
    number: '02',
    title: 'Share 99Sweepstakes',
    description:
      'Tell your audience about the site and send them to the official game pages, where they can ask our team for a login.',
  },
  {
    number: '03',
    title: 'Earn Commission',
    description:
      'The program is a 5% lifetime commission on referred player activity. The affiliate team confirms the payout terms when you apply.',
  },
];

export interface AffiliateSection {
  id: string;
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export const affiliateSections: AffiliateSection[] = [
  {
    id: 'who-it-is-for',
    heading: 'Who the affiliate program is for',
    paragraphs: [
      'The affiliate program is for partners who promote 99Sweepstakes to an audience: a blog or review site, a streaming channel, a social media account or an online community. Players who simply want to invite a few friends do not need it; they can use Refer & Earn, which is explained below.',
      'Creators are welcome to join, as the [About 99Sweepstakes page](/about) notes. If you are new to the site yourself, start with [what a sweepstakes casino is](/guides/what-is-a-sweepstakes-casino) so you can describe it accurately to your audience.',
    ],
  },
  {
    id: 'commission',
    heading: 'Commission and payouts',
    paragraphs: [
      'The program is a 5% lifetime commission on referred player activity. What any partner earns depends on their audience and the activity of the players they refer, and nothing is guaranteed.',
      'Payout terms, including any minimum and the payment methods available, are confirmed by the affiliate team when you apply. We do not publish earnings estimates, because results differ from one partner to the next.',
    ],
  },
  {
    id: 'refer-and-earn',
    heading: 'Affiliate program or Refer & Earn?',
    paragraphs: [
      'There are two ways to invite people to 99Sweepstakes, and they suit different situations. Refer & Earn is for players inviting friends, and its terms are part of the [house rules](/rules):',
    ],
    bullets: [
      'When your friend deposits $10, you earn $10.',
      'Your friend gets a 100% bonus on their first deposit.',
      'The referral bonus is 10% redeemable.',
    ],
  },
  {
    id: 'refer-and-earn-more',
    heading: '',
    paragraphs: [
      'The affiliate program is for partners who promote the site to an audience and earn commission on referred player activity. Our article with [referral program tips for affiliates](/blog/referral-program-tips-for-affiliates) compares the two in more detail, and [free spins and bonuses](/free-spin) lists the bonus terms in one place.',
    ],
  },
  {
    id: 'promote-honestly',
    heading: 'How to promote 99Sweepstakes honestly',
    paragraphs: [
      'Good promotion is accurate. These are the points worth passing on to anyone you refer:',
    ],
    bullets: [
      'The games are for players aged 18 and over, and availability varies by state.',
      'The minimum deposit is $10, and the first deposit gets a 100% bonus.',
      'Every game follows the same house rules, including the redemption conditions.',
      'There is no guarantee of winning; the games are entertainment, not income.',
      'Each player gets their own login from our team. Never suggest that people share a login.',
    ],
  },
  {
    id: 'promote-honestly-more',
    heading: '',
    paragraphs: [
      'Say clearly that you are an affiliate, in plain words and close to your link. Do not promise wins, income or free money, do not describe any bonus that needs no deposit, and do not post download files or links from other sites. Point people to the [list of games](/games) instead, and link to [responsible gaming](/responsible-gaming) whenever you talk about play.',
    ],
  },
  {
    id: 'how-to-apply',
    heading: 'How to apply',
    paragraphs: [
      'Click Apply Now and fill in your name, email address, main channel and channel or profile link. You can also email [the affiliate team](/contact) at affiliates@99sweepstakes.com with the same details. The affiliate team will get back to you and confirm the program terms, including payout terms.',
    ],
  },
];

export interface AffiliateFaq {
  id: string;
  question: string;
  answer: string;
}

export const affiliateFaqs: AffiliateFaq[] = [
  {
    id: 'commission-rate',
    question: 'How much commission does the affiliate program pay?',
    answer:
      'The program is a 5% lifetime commission on referred player activity. What you earn depends on your audience and is not guaranteed.',
  },
  {
    id: 'minimum-payout',
    question: 'How are commissions paid?',
    answer:
      'Payout terms, including any minimum and the payment methods available, are confirmed by the affiliate team when you apply.',
  },
  {
    id: 'apply',
    question: 'How do I apply to the affiliate program?',
    answer:
      'Use the Apply Now button on this page and send your name, email, main channel and channel link, or email affiliates@99sweepstakes.com.',
  },
  {
    id: 'vs-refer',
    question: 'Is the affiliate program the same as Refer & Earn?',
    answer:
      'No. Refer & Earn is for players inviting friends: when a friend deposits $10, the player earns $10, the friend gets a 100% first deposit bonus, and the referral bonus is 10% redeemable. The affiliate program is for partners who promote 99Sweepstakes to an audience.',
  },
  {
    id: 'disclosure',
    question: 'Do I need to tell my audience that I am an affiliate?',
    answer:
      'Yes. Say that you are an affiliate, or that you earn something when people sign up through you, in plain words and close to your link, and follow the rules of each platform you post on.',
  },
  {
    id: 'what-to-avoid',
    question: 'What should affiliates avoid saying?',
    answer:
      'Do not promise wins, income or free money, do not describe any bonus that needs no deposit, and do not share download files or links from other sites. Send people to the official game pages on 99Sweepstakes.',
  },
];
