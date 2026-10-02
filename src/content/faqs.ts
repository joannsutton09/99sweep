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
      '// TODO(PM): Pending owner answer. Click "Join" or "Create Free Account", enter your email and details, and verify your email to get started.',
    isDraft: true,
  },
  {
    id: 'payment-methods',
    question: 'What payment methods do you accept?',
    answer:
      '// TODO(PM): Pending owner answer. We accept Cash App, major cryptocurrencies, and bank transfers.',
    isDraft: true,
  },
  {
    id: 'withdrawal-time',
    question: 'How long do withdrawals take?',
    answer:
      '// TODO(PM): Pending owner answer. Withdrawals are processed rapidly, often under 60 seconds for verified crypto and Cash App redemptions.',
    isDraft: true,
  },
  {
    id: 'available-games',
    question: 'What games are available?',
    answer:
      '// TODO(PM): Pending owner answer. Over 60 titles including slots, fish games, and table games such as Juwa 2.0, Milky Ways, Orion Stars, and Vegas Sweeps.',
    isDraft: true,
  },
  {
    id: 'security',
    question: 'Is my money safe?',
    answer:
      '// TODO(PM): Pending owner answer. We use bank-grade encryption, secure wallet infrastructure, and provably fair RNG algorithms.',
    isDraft: true,
  },
  {
    id: 'referral-system',
    question: 'How does the referral program work?',
    answer:
      '// TODO(PM): Pending owner answer. Earn 5% lifetime commission on activity from players who join using your unique affiliate link or code.',
    isDraft: true,
  },
];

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
    question: 'Is there a minimum payout threshold?',
    // This one was present in Figma 34:2090
    answer:
      'Commissions are ready to withdraw once you accumulate an equivalent of 20 Sweeps Coins. Processing takes under 24 hours to direct cash transfer apps or crypto wallets.',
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
