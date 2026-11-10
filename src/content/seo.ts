/**
 * 99sweepstakes.com - Per-page SEO (keyword map, titles, descriptions).
 * Kept in content so component restyles don't lose it.
 * Game pages live in src/content/games-data.ts. Full map: /workspace/seo/keyword-map.csv
 * Keywords with a volume come from the client keyword sheet; pages with no sheet
 * keyword use a descriptive topic phrase (volume n/a).
 */

export interface PageSeo {
  path: string;
  /** Breadcrumb label. */
  name: string;
  primaryKeyword: string;
  secondaryKeywords: string[];
  title: string;
  description: string;
}

export const SITE_URL = 'https://99sweepstakes.com';

export const pageSeo = {
  home: {
    path: '/',
    name: 'Home',
    primaryKeyword: 'sweepstakes games online',
    secondaryKeywords: ['fire kirin online', 'juwa login', 'milky way casino'],
    title: '99Sweepstakes – Sweepstakes Games Online: Fire Kirin, Juwa & More',
    description:
      '99Sweepstakes (99 Sweeps) is your home for sweepstakes games online: Fire Kirin, Juwa, Orion Stars, Milky Way, Game Vault and more, with a 100% first deposit bonus.',
  },
  games: {
    path: '/games',
    name: 'All Games',
    primaryKeyword: 'all sweepstakes games',
    secondaryKeywords: ['orion stars play online', 'cash machine 777', 'game vault login'],
    title: 'All Sweepstakes Games – Slots & Fish Games | 99sweepstakes',
    description:
      'Browse all sweepstakes games on 99sweepstakes: Fire Kirin, Juwa, Orion Stars, Milky Way, Dragon Fury, Ultra Thunder and more. Pick a game and play.',
  },
  rules: {
    path: '/rules',
    name: 'Game Rules',
    primaryKeyword: 'sweepstakes game rules',
    secondaryKeywords: [],
    title: 'Sweepstakes Game Rules: Bonuses & Cash-Outs | 99sweepstakes',
    description:
      'Sweepstakes game rules for every 99sweepstakes game: 100-50 Rule, No Bonus Rule (3x), free play redemptions and Refer & Earn. Read before you play.',
  },
  freeSpin: {
    path: '/free-spin',
    name: 'Free Spin',
    primaryKeyword: 'free spins',
    secondaryKeywords: [],
    title: 'Free Spins & Bonuses: How They Work | 99sweepstakes',
    description:
      'How free spins, free plays and bonuses work on 99sweepstakes: first-deposit bonus, 100-50 Rule, No Bonus Rule, 10% free-play redemption and Refer & Earn.',
  },
  blog: {
    path: '/blog',
    name: 'Blog',
    primaryKeyword: 'sweepstakes blog',
    secondaryKeywords: [],
    title: 'Sweepstakes Blog – News, Guides & Tips | 99sweepstakes',
    description:
      'The 99sweepstakes blog: sweepstakes news, game guides and player tips for Fire Kirin, Juwa and more. Read the latest posts.',
  },
  about: {
    path: '/about',
    name: 'About',
    primaryKeyword: 'what are sweepstakes casinos',
    secondaryKeywords: [],
    title: 'What Are Sweepstakes Casinos? About 99sweepstakes',
    description:
      'What are sweepstakes casinos and how does 99sweepstakes work? One set of house rules, a 100% first deposit bonus and 24/7 support. Learn more.',
  },
  affiliates: {
    path: '/affiliates',
    name: 'Affiliates',
    primaryKeyword: 'sweepstakes affiliate program',
    secondaryKeywords: [],
    title: 'Sweepstakes Affiliate Program: 5% Commission | 99sweepstakes',
    description:
      'Join the 99sweepstakes affiliate program and earn 5% commission on every referral. Share your link and start earning today.',
  },
  contact: {
    path: '/contact',
    name: 'Contact',
    primaryKeyword: 'contact 99sweepstakes',
    secondaryKeywords: [],
    title: 'Contact 99sweepstakes – Support & Partner Inquiries',
    description:
      'Contact 99sweepstakes for customer support, operator information and partner inquiries. Our team is here 24/7, so get in touch.',
  },
  privacy: {
    path: '/privacy',
    name: 'Privacy Policy',
    primaryKeyword: '99sweepstakes privacy policy',
    secondaryKeywords: [],
    title: 'Privacy Policy | 99sweepstakes',
    description:
      'Read the 99sweepstakes privacy policy to see how we collect, use and protect your data. Review it before you create an account.',
  },
  terms: {
    path: '/terms',
    name: 'Terms of Service',
    primaryKeyword: '99sweepstakes terms of service',
    secondaryKeywords: [],
    title: 'Terms of Service | 99sweepstakes',
    description:
      'Read the 99sweepstakes terms of service and the conditions of promotional sweepstakes play. Review them before you play.',
  },
  responsibleGaming: {
    path: '/responsible-gaming',
    name: 'Responsible Gaming',
    primaryKeyword: 'responsible gaming',
    secondaryKeywords: [],
    title: 'Responsible Gaming Guidelines | 99sweepstakes',
    description:
      'Responsible gaming guidelines and problem gambling resources from 99sweepstakes. Learn how to keep play fun and get help if you need it.',
  },
  gameFairness: {
    path: '/game-fairness',
    name: 'Game Fairness',
    primaryKeyword: 'game fairness',
    secondaryKeywords: [],
    title: 'Game Fairness & RTP Standards | 99sweepstakes',
    description:
      'Game fairness at 99sweepstakes: how RTP is validated and which audit standards apply. Read how our games stay fair.',
  },
  rngCertification: {
    path: '/rng-certification',
    name: 'RNG Certification',
    primaryKeyword: 'rng certification',
    secondaryKeywords: [],
    title: 'RNG Certification | 99sweepstakes',
    description:
      'RNG certification at 99sweepstakes: random number generator testing and certification details. Read the details here.',
  },
  sweepstakesRules: {
    path: '/sweepstakes-rules',
    name: 'Official Sweepstakes Rules',
    primaryKeyword: 'official sweepstakes rules',
    secondaryKeywords: [],
    title: 'Official Sweepstakes Rules & AMOE | 99sweepstakes',
    description:
      'Official sweepstakes rules for 99sweepstakes, including the alternative method of entry (AMOE) and redemption terms. Read them here.',
  },
} satisfies Record<string, PageSeo>;
