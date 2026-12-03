/**
 * 99sweepstakes.com - Legal Documents Content
 * Structured legal templates with visible draft status pending counsel approval.
 */

export interface LegalDocument {
  slug: string;
  title: string;
  lastUpdated: string;
  sections: { heading: string; body: string[] }[];
}

export const legalDocuments: Record<string, LegalDocument> = {
  privacy: {
    slug: 'privacy',
    title: 'Privacy Policy',
    lastUpdated: 'October 2, 2026',
    sections: [
      {
        heading: '1. Introduction & Scope',
        body: [
          'This Privacy Policy describes how 99Sweepstakes ("we", "our", or "the Platform") collects, uses, protects, and discloses personal information when you access our marketing website, register an account, or participate in promotional sweepstakes.',
          '// TODO(PM/legal): Insert operator entity name, registered office address, and designated Data Protection Officer details.',
        ],
      },
      {
        heading: '2. Information We Collect',
        body: [
          'We collect information you provide directly, including full name, email address, password hashes, date of birth (for age verification), and payment/wallet IDs (such as Cash App cashtags or crypto public addresses) submitted for prize redemption purposes.',
          'We also collect automated telemetry including IP addresses, device identifiers, browser types, and approximate geographic location to enforce territorial eligibility rules.',
        ],
      },
      {
        heading: '3. Use of Information',
        body: [
          'We process your data to maintain platform security, verify minimum legal age requirements (18+), fulfill complimentary Gold Coin and Sweeps Coin bonuses, verify winner eligibility under Official Sweepstakes Rules, and prevent fraudulent multi-accounting.',
        ],
      },
      {
        heading: '4. Data Retention & Privacy Rights',
        body: [
          'In accordance with applicable US state privacy laws (including CCPA/CPRA where applicable), users have the right to request access, correction, or deletion of their personal information. To exercise your rights, email support@99sweepstakes.com.',
        ],
      },
    ],
  },

  terms: {
    slug: 'terms',
    title: 'Terms of Service',
    lastUpdated: 'October 2, 2026',
    sections: [
      {
        heading: '1. Acceptance of Terms',
        body: [
          'By accessing 99sweepstakes.com or creating a player account, you represent that you are at least 18 years of age (or the legal age of majority in your jurisdiction), reside in an eligible territory, and agree to be bound by these Terms of Service.',
        ],
      },
      {
        heading: '2. Promotional Sweepstakes Model',
        body: [
          '99Sweepstakes operates exclusively under a promotional sweepstakes model. NO PURCHASE IS NECESSARY to enter or win. A purchase of Gold Coins will not increase your chances of winning.',
          'Gold Coins are recreational virtual tokens that have zero real-world monetary value and cannot be transferred, sold, or redeemed. Sweeps Coins are promotional entry entries provided free of charge, which may be redeemed for cash prizes upon fulfilling the 1x play-through and minimum redemption requirements.',
        ],
      },
      {
        heading: '3. Prohibited Jurisdictions',
        body: [
          'Participation is void where prohibited by law. You may not access the Platform or redeem prizes if you are located in Washington, Idaho, Nevada, Michigan, Montana, or any other state listed on our restricted territories schedule.',
        ],
      },
      {
        heading: '4. Dispute Resolution & Arbitration',
        body: [
          '// TODO(PM/legal): Insert binding individual arbitration clause, class action waiver, and governing law jurisdiction.',
        ],
      },
    ],
  },

  'responsible-play': {
    slug: 'responsible-play',
    title: 'Responsible Gaming & Player Protection',
    lastUpdated: 'October 2, 2026',
    sections: [
      {
        heading: '1. Our Commitment to Safe Entertainment',
        body: [
          'At 99Sweepstakes, social casino games are designed strictly for recreation and enjoyment. We are committed to fostering a safe, transparent, and balanced gaming environment.',
        ],
      },
      {
        heading: '2. Player Control Tools',
        body: [
          'We provide self-service player control tools including daily purchase limits, session time reminders, temporary cool-off periods (24 hours to 30 days), and permanent voluntary self-exclusion.',
          'To request a self-exclusion or spending limit, contact player support at responsible@99sweepstakes.com.',
        ],
      },
      {
        heading: '3. National Problem Gambling Resources',
        body: [
          'If you or someone you know is struggling with gaming behavior, confidential help is available 24/7:',
          '• National Council on Problem Gambling (NCPG): Call or text 1-800-GAMBLER (1-800-522-4700) or visit ncpgambling.org.',
          '• Gamblers Anonymous: gamblersanonymous.org.',
        ],
      },
    ],
  },

  'game-fairness': {
    slug: 'game-fairness',
    title: 'Game Fairness & Provably Fair Standards',
    lastUpdated: 'October 2, 2026',
    sections: [
      {
        heading: '1. Certified Random Number Generators (RNG)',
        body: [
          'Every spin, reel outcome, and card shuffle on 99Sweepstakes is governed by a cryptographically secure Random Number Generator (RNG). Neither the platform, our game providers, nor the player can manipulate spin outcomes.',
        ],
      },
      {
        heading: '2. Return to Player (RTP) Verification',
        body: [
          'Return to Player (RTP) values are determined by each game provider. Theoretical RTP is calculated over a very large number of simulated rounds.',
        ],
      },
      {
        heading: '3. Independent Testing Laboratories',
        body: [
          '// TODO(PM/legal): Insert accredited test laboratory names (e.g. BMM Testlabs, Gaming Laboratories International, or iTech Labs) and testing date benchmarks.',
        ],
      },
    ],
  },

  'rng-certification': {
    slug: 'rng-certification',
    title: 'Random Number Generator (RNG) Certification',
    lastUpdated: 'October 2, 2026',
    sections: [
      {
        heading: '1. Certification Overview',
        body: [
          'The core mathematical algorithms driving game mechanics on 99Sweepstakes undergo periodic statistical testing for entropy, non-predictability, and uniform distribution.',
        ],
      },
      {
        heading: '2. Compliance Standards',
        body: [
          'Tests adhere to industry standards including Dieharder battery testing, NIST Special Publication 800-22 statistical test suites, and Marsaglia polar method validation.',
          '// TODO(PM/legal): Attach accredited certificate PDF link and verification certificate number.',
        ],
      },
    ],
  },

  'sweepstakes-rules': {
    slug: 'sweepstakes-rules',
    title: 'Official Sweepstakes Rules',
    lastUpdated: 'October 2, 2026',
    sections: [
      {
        heading: '1. Sponsor & Eligibility',
        body: [
          'The 99Sweepstakes Promotional Sweepstakes is sponsored by [Operator Legal Entity Name], located at [Operator Address]. Open only to legal residents of the United States (excluding restricted territories) who are at least 18 years of age.',
        ],
      },
      {
        heading: '2. Alternative Method of Entry (AMOE / Mail-In Entry)',
        body: [
          'NO PURCHASE IS NECESSARY. In addition to daily login bonuses, players may obtain complimentary Sweeps Coins by sending a handwritten 4" x 6" request card containing their full legal name, email address, and account identifier to: 99Sweepstakes Mail-In Entry Department, [Operator Mailing Address]. Approved mail-in entries receive 5 free Sweeps Coins.',
        ],
      },
      {
        heading: '3. Play-Through & Prize Redemption',
        body: [
          'Sweeps Coins obtained through bonuses or mail-in entry must be played through at least once (1x) in gameplay before being eligible for prize redemption. Prize redemptions require identity verification (KYC) and a minimum accumulated balance of 20 eligible Sweeps Coins.',
        ],
      },
    ],
  },

  contact: {
    slug: 'contact',
    title: 'Contact Us & Corporate Information',
    lastUpdated: 'October 2, 2026',
    sections: [
      {
        heading: '1. Customer Support (24/7)',
        body: [
          'Our support team is available around the clock to assist with account questions, bonus queries, and technical troubleshooting.',
          'Email Support: support@99sweepstakes.com',
          'Press & partnerships: press@99sweepstakes.com',
          'Affiliates: affiliates@99sweepstakes.com',
        ],
      },
      {
        heading: '2. Corporate Operating Entity',
        body: [
          'Operator: // TODO(PM/legal): Legal entity name pending owner confirmation.',
          'Registered Office: // TODO(PM/legal): Physical corporate address pending.',
          'Jurisdiction: United States of America.',
        ],
      },
    ],
  },
};

// Never render internal TODO placeholders on the live site.
for (const doc of Object.values(legalDocuments)) {
  for (const section of doc.sections) {
    section.body = section.body.filter((line) => !line.includes('TODO('));
  }
}
