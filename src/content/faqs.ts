/**
 * 99sweepstakes.com - FAQ Content
 * Questions verbatim from Sections 8.1 and 8.5.
 * Answers flagged as TODO(PM): pending owner supply.
 */

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  isDraft?: boolean;
}

export const homeFaqs: FaqItem[] = [
  {
    id: 'create-account',
    question: 'How do I create an account?',
    answer:
      'You do not create the game account yourself. Open a game page, tap Play Now or leave your WhatsApp number there, and the 99Sweepstakes team sets up your login for the game you picked. If anything is unclear, you can also email support@99sweepstakes.com, and support is available 24/7.',
  },
  {
    id: 'available-games',
    question: 'What games are available?',
    answer:
      'You can play these sweepstakes games online: Fire Kirin, Juwa, Juwa 2.0, Orion Stars, Milky Way, Game Vault, Game Room, Vegas Sweeps, Cash Machine, Dragon Fury (formerly VBlink), Ultra Thunder (formerly Ultra Panda), Royal Treasure (formerly Golden Treasure) and Estar (formerly EGame). See the full list on our all games page.',
  },
  {
    id: 'first-deposit',
    question: 'What bonus do I get on my first deposit?',
    answer:
      'You get a 100% bonus on your first deposit. The minimum deposit is $10. After depositing, you can redeem winnings from a minimum of $30 up to a maximum of $300 within 24 hours.',
  },
  {
    id: 'redemption-rules',
    question: 'What do I need before I can redeem?',
    answer:
      'Each redemption request requires a minimum $10 deposit and at least 20–25 minutes of gameplay. Back-to-back redemptions are not allowed. If you reach the maximum redemption limit, your next redemption is allowed after 24 hours.',
  },
  {
    id: 'free-play',
    question: 'How are free plays, jackpots and free spins redeemed?',
    answer:
      'Winnings from free plays, jackpots and free spins inside a game are redeemable at a 10% rate. For example, if you win $100 using free play, you can cash out $10. There is no minimum withdrawal.',
  },
  {
    id: 'referral-system',
    question: 'How does Refer & Earn work?',
    answer:
      'When a friend you invite deposits $10, you earn $10, and your friend gets a 100% bonus on their first deposit. The referral bonus is 10% redeemable.',
  },
];

/** Only answers the owner has confirmed are rendered or put in FAQ schema. */
export const publishedAffiliateFaqs = (): FaqItem[] => affiliateFaqs.filter((f) => !f.isDraft);

export const affiliateFaqs: FaqItem[] = [
  {
    id: 'tracking',
    question: 'How are my referrals tracked?',
    answer:
      '// TODO(PM): Pending owner answer. Referrals are tracked via your unique affiliate link with lifetime cookie support.',
    isDraft: true,
  },
  {
    id: 'minimum-payout',
    question: 'How are commissions paid?',
    // This one was present in Figma 34:2090
    answer:
      'Payout terms, including any minimum and the payment methods available, are confirmed by the affiliate team when you apply.',
    isDraft: false,
  },
  {
    id: 'international-referrals',
    question: 'Can I refer players outside the United States?',
    answer:
      '// TODO(PM): Pending owner answer. Our promotional sweepstakes platform currently focuses on eligible US jurisdictions.',
    isDraft: true,
  },
  {
    id: 'marketing-guidelines',
    question: 'Are there marketing guidelines I must follow?',
    answer:
      '// TODO(PM): Pending owner answer. All promotional material must adhere to FTC endorsement guidelines and official program terms.',
    isDraft: true,
  },
];
