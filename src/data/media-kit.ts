/**
 * 99Sweepstakes media kit: the single data source for /media-kit, /media-kit.json and /llms.txt.
 *
 * RULES (owner's standing rules):
 * - Never invent facts. A value of `null` renders as "TODO" everywhere (page, JSON, llms.txt).
 * - Only use facts that are live on 99sweepstakes.com or in the repo/brand files.
 * - No stats, payout or income claims, no game counts, no coin-currency wording.
 * - Logos: only the exact approved art (resized/cropped). Never redraw or recolour.
 * See docs/media-kit-README.md for how to update this file.
 */

import { MK_ADDRESS_LINE, MK_COMPANY } from '@/content/company';

/** Company facts (founded, size, phone, address) live in src/content/company.ts (shared with schema, Impressum, Contact). */
export { MK_ADDRESS_LINE, MK_COMPANY };

export const MK_SITE = 'https://99sweepstakes.com';
export const MK_PATH = '/media-kit';
export const MK_URL = `${MK_SITE}${MK_PATH}`;
export const MK_ASSET_BASE = `${MK_SITE}/media-kit`;
export const MK_ZIP = '/media-kit/99sweepstakes-media-kit.zip';
export const MK_LOGO_ZIP = '/media-kit/99sweepstakes-logos.zip';
/** Bump when the kit content changes. */
export const MK_LAST_UPDATED = '2026-11-27';

export const RESPONSIBLE_NOTE =
  '18+ only. Play responsibly. No purchase necessary. Void where prohibited. Availability varies by state.';

export interface MkField {
  /** Stable anchor ID, permanent once published. */
  id: string;
  label: string;
  /** null = TODO (not provided yet). */
  value: string | null;
  /** Character limit the value must respect (checked in tests). */
  maxChars?: number;
  /** Why it is TODO, or a hint for the agent. */
  note?: string;
  /** Render as a multi-paragraph block. */
  long?: boolean;
}

export interface MkListField {
  id: string;
  label: string;
  items: string[] | null;
  note?: string;
}

export interface MkSection {
  id: string;
  number: number;
  title: string;
}

export const sections: MkSection[] = [
  { id: 'company-snapshot', number: 1, title: 'Company snapshot' },
  { id: 'features-pricing', number: 2, title: 'Features & pricing' },
  { id: 'contact-legal', number: 3, title: 'Contact & legal' },
  { id: 'team', number: 4, title: 'Team' },
  { id: 'brand-assets', number: 5, title: 'Logos & brand assets' },
  { id: 'screenshots-media', number: 6, title: 'Screenshots & media' },
  { id: 'social-profiles', number: 7, title: 'Social & profiles' },
  { id: 'press-proof', number: 8, title: 'Press & proof' },
  { id: 'listing-cheat-sheet', number: 9, title: 'Listing cheat sheet' },
  { id: 'faq', number: 10, title: 'FAQ' },
];

/* ---------------------------------------------------------------- 1. Company snapshot */

const longDescription = [
  '99Sweepstakes is the official website at 99sweepstakes.com for playing popular sweepstakes games online. Players also know the brand as 99 Sweepstakes or 99 Sweeps. The site brings the games, one published set of house rules, plain-English guides and round-the-clock support together in one place, so players do not have to piece that information together from different pages and chats.',
  'The game catalogue has a page for each game, including Fire Kirin, Juwa, Juwa 2.0, Orion Stars, Milky Way, Game Vault, Game Room, Vegas Sweeps, Cash Machine, Dragon Fury, Ultra Thunder, Royal Treasure and Estar. Each page explains what the game is, shows its official logo, lists former names where a game was renamed, and links to the rules and related guides. Game names and logos are the official ones from each game provider.',
  'Getting started is simple. A player picks a game, taps Play Now on the game page or leaves a WhatsApp number there, and the 99Sweepstakes team sets up the login for that game. Players do not create the game account themselves. Before playing, they can read the house rules, which apply to every game in the same way and cover deposits, bonuses, cash-outs and redemption limits. The full terms are published on the Game Rules page rather than scattered across promotions.',
  'Alongside the games, 99Sweepstakes publishes guides and blog posts for new and returning players: how fish table games work, what a sweepstakes casino is and how it differs from a regular casino, how to add money to Fire Kirin, how redemptions work and what RTP means. Every guide and post shows who wrote and reviewed it, when it was first published and when it was last updated. The content is written and reviewed by Olivia Jane Parker, the person behind 99Sweepstakes, and follows a simple editorial rule: facts about how 99Sweepstakes works come only from the site’s own published pages, with no invented statistics or payout claims.',
  'Support is available 24/7 by email at support@99sweepstakes.com for account, bonus and technical questions. Media and partnership requests go to press@99sweepstakes.com, and affiliate questions to affiliates@99sweepstakes.com. Creators and partners can also join the 99Sweepstakes affiliate program.',
  'The website is built mobile-first, so it is quick to use on a phone as well as on desktop. 99Sweepstakes is for adults only. It includes a responsible gaming page, and every page carries the same notice: 18+ only, play responsibly, no purchase necessary, void where prohibited, and availability varies by state.',
].join('\n\n');

export const snapshot: MkField[] = [
  {
    id: 'company-name',
    label: 'Company / product name',
    value: '99Sweepstakes',
    note: 'Also written 99sweepstakes or 99 Sweepstakes. Use "99Sweepstakes" where one form is required.',
  },
  {
    id: 'alternate-names',
    label: 'Alternate names',
    value: '99 Sweepstakes, 99sweepstakes, 99sweepstakes.com, 99 Sweeps',
  },
  { id: 'website', label: 'Website', value: MK_SITE },
  {
    id: 'tagline',
    label: 'Tagline (max 60 chars)',
    value: 'Fish Tables, Slots & Sweepstakes Games',
    maxChars: 60,
  },
  {
    id: 'one-line-description',
    label: 'One-line description (max 100 chars)',
    value:
      'The official website for playing popular sweepstakes games online, with one set of house rules.',
    maxChars: 100,
  },
  {
    id: 'short-description',
    label: 'Short description (max 160 chars)',
    value:
      'Play Fire Kirin, Juwa, Orion Stars and more sweepstakes games online at 99Sweepstakes, with one set of house rules, plain-English guides and 24/7 support.',
    maxChars: 160,
  },
  {
    id: 'medium-description',
    label: 'Medium description (max 300 chars)',
    value:
      '99Sweepstakes is the official website for popular sweepstakes games such as Fire Kirin, Juwa, Orion Stars, Milky Way and Game Vault. Pick a game, request your login, and play under one published set of house rules, with plain-English guides and 24/7 email support.',
    maxChars: 300,
  },
  {
    id: 'long-description',
    label: 'Long description (~500 words)',
    value: longDescription,
    long: true,
  },
  {
    id: 'how-it-works',
    label: 'How it works',
    value:
      '1. Pick a game in the catalogue at 99sweepstakes.com/games.\n2. Tap Play Now on the game page, or leave your WhatsApp number there.\n3. The 99Sweepstakes team sets up your login for that game.\n4. Read the house rules at 99sweepstakes.com/rules (deposits, bonuses, cash-outs and limits apply the same way to every game).\n5. Play, and email support@99sweepstakes.com any time (24/7) if you need help.',
    long: true,
  },
  {
    id: 'category',
    label: 'Category',
    value: 'Games & Entertainment',
    note: 'If a directory has no games category, use "Entertainment".',
  },
  { id: 'sub-category', label: 'Sub-category', value: 'Online sweepstakes games, player guides' },
  {
    id: 'product-type',
    label: 'Product type',
    value:
      'Website (web platform with game information, account setup and player guides). Not SaaS: there is no software subscription or plan.',
  },
  { id: 'platforms', label: 'Platforms supported', value: 'Web: mobile and desktop browsers' },
  { id: 'current-stage', label: 'Current stage', value: 'Live' },
  { id: 'founded-year', label: 'Founded year', value: MK_COMPANY.foundedYear },
  { id: 'company-size', label: 'Company size', value: '10-100 employees' },
  {
    id: 'business-model',
    label: 'Business model',
    value:
      'Players deposit to play the sweepstakes games set up through 99Sweepstakes; deposit, bonus and redemption terms are published at 99sweepstakes.com/rules. An affiliate program is also offered.',
  },
  {
    id: 'target-audience',
    label: 'Target audience',
    value:
      'Adults (18+) in US states where sweepstakes games are available who play, or want to try, online sweepstakes and fish table games.',
  },
  {
    id: 'ideal-customer-profile',
    label: 'Ideal customer profile',
    value:
      'An adult player who knows games like Fire Kirin, Juwa or Orion Stars and wants one official place to get a login, clear rules and support, or a newcomer who wants plain-English explanations before playing.',
  },
  {
    id: 'problem-solved',
    label: 'Problem solved',
    value:
      'Instead of hunting across social pages and chats for a game login and the rules, players get the games, one published set of house rules, guides and 24/7 support on one official website.',
  },
];

export const tags: MkListField = {
  id: 'tags',
  label: 'Tags / keywords (15)',
  items: [
    'sweepstakes games',
    'online sweepstakes',
    'fish table games',
    'fish games',
    'online slots',
    'Fire Kirin',
    'Juwa',
    'Orion Stars',
    'Milky Way',
    'Game Vault',
    'sweepstakes guides',
    'sweepstakes casino guide',
    'game rules',
    'gaming',
    'entertainment',
  ],
};

export const useCases: MkListField = {
  id: 'use-cases',
  label: 'Use cases',
  items: [
    'Get a login for a sweepstakes game such as Fire Kirin, Juwa or Orion Stars',
    'Browse the game catalogue and compare the games in one place',
    'Read the house rules on deposits, bonuses and redemptions before playing',
    'Learn how fish table games work',
    'Understand what a sweepstakes casino is and how it differs from a regular casino',
    'Follow a step-by-step guide to adding money to Fire Kirin',
    'Contact 24/7 support by email',
    'Join the affiliate program as a creator or partner',
  ],
};

export const differentiators: MkListField = {
  id: 'key-differentiators',
  label: 'Key differentiators',
  items: [
    'One published set of house rules that applies to every game',
    'Login setup handled by the team: tap Play Now or leave a WhatsApp number',
    'Plain-English guides with a named author, publish date and last-updated date',
    '24/7 email support',
    'Official game names and logos',
    'Mobile-first website',
  ],
};

/* ---------------------------------------------------------------- 2. Features & pricing */

export const features: MkListField = {
  id: 'feature-list',
  label: 'Feature list',
  items: [
    'Game catalogue with a page per game (Fire Kirin, Juwa, Juwa 2.0, Orion Stars, Milky Way, Game Vault, Game Room, Vegas Sweeps and more)',
    'Play Now / WhatsApp request form on every game page for login setup',
    'One set of house rules for all games (99sweepstakes.com/rules)',
    'Free spins and bonuses explainer (99sweepstakes.com/free-spin)',
    'Guides and blog for new and returning players',
    '24/7 email support',
    'Affiliate program (99sweepstakes.com/affiliates)',
    'Responsible gaming information (99sweepstakes.com/responsible-gaming)',
  ],
};

export const benefits: MkListField = {
  id: 'top-benefits',
  label: 'Top 5 benefits',
  items: [
    'One official place for the games, the rules and support',
    'No guesswork: the same house rules apply to every game',
    'No account setup hassle: the team sets up your login',
    'Clear, honest guides that explain how things work',
    'Help any time through 24/7 email support',
  ],
};

export const pricing: MkField[] = [
  {
    id: 'pricing-model',
    label: 'Pricing model',
    value:
      'No subscription or plans. Free to browse; game play requires a deposit under the house rules.',
  },
  {
    id: 'pricing-plans',
    label: 'Pricing plans',
    value: 'Not applicable: 99Sweepstakes is not subscription software and has no plans.',
    note: 'If a form forces a plan, choose "Free" or "Other" and paste the pricing model above.',
  },
  {
    id: 'free-trial',
    label: 'Free trial / freemium',
    value: 'Not applicable. Browsing the site, the guides and the rules is free.',
  },
  {
    id: 'pricing-page-url',
    label: 'Pricing page URL',
    value: `${MK_SITE}/rules`,
    note: 'Deposit, bonus and redemption terms.',
  },
  { id: 'integrations', label: 'Integrations', value: 'Not applicable (website, not software).' },
  { id: 'api-availability', label: 'API availability', value: 'No public API.' },
  {
    id: 'security-compliance',
    label: 'Security / compliance notes',
    value:
      'Site served over HTTPS with HSTS. Adults only (18+). No purchase necessary. Void where prohibited. Availability varies by state. Responsible gaming page at 99sweepstakes.com/responsible-gaming.',
    note: 'Certifications/audits: TODO, none confirmed.',
  },
  {
    id: 'alternatives',
    label: '"Alternatives to" list',
    value: null,
    note: 'TODO: owner to supply verifiable comparable sites. Do not guess competitors.',
  },
  {
    id: 'why-switch',
    label: '"Why switch" copy',
    value:
      'Get your game login, the house rules and support from one official website instead of scattered pages and chats. Every game follows the same published rules, the guides are written in plain English by a named author, and support is available 24/7.',
  },
];

/* ---------------------------------------------------------------- 3. Contact & legal */

export const contact: MkField[] = [
  { id: 'phone', label: 'Phone', value: MK_COMPANY.phoneDisplay },
  { id: 'email-general', label: 'Email (general)', value: 'support@99sweepstakes.com' },
  { id: 'email-support', label: 'Email (support)', value: 'support@99sweepstakes.com' },
  { id: 'email-press', label: 'Email (press & partnerships)', value: 'press@99sweepstakes.com' },
  { id: 'email-affiliates', label: 'Email (affiliates)', value: 'affiliates@99sweepstakes.com' },
  {
    id: 'email-editorial',
    label: 'Email (editorial, Olivia Jane Parker)',
    value: 'olivia@99sweepstakes.com',
  },
  {
    id: 'email-sales',
    label: 'Email (sales)',
    value: null,
    note: 'No sales address yet. Partnerships: press@99sweepstakes.com.',
  },
  { id: 'address-full', label: 'Full address', value: MK_ADDRESS_LINE },
  { id: 'address-street', label: 'Street address', value: MK_COMPANY.address.street },
  { id: 'address-city', label: 'City', value: MK_COMPANY.address.city },
  { id: 'address-state', label: 'State / region', value: MK_COMPANY.address.state },
  { id: 'address-postal-code', label: 'Postal code', value: MK_COMPANY.address.postalCode },
  { id: 'address-country', label: 'Country', value: MK_COMPANY.address.country },
  { id: 'business-hours', label: 'Business hours', value: 'Support 24/7 (email)' },
  { id: 'support-url', label: 'Support URL', value: `${MK_SITE}/contact` },
  { id: 'docs-url', label: 'Docs / guides URL', value: `${MK_SITE}/guides` },
  { id: 'status-page', label: 'Status page', value: null, note: 'No public status page.' },
  {
    id: 'privacy-policy',
    label: 'Privacy policy',
    value: `${MK_SITE}/privacy`,
    note: 'Pending legal review.',
  },
  {
    id: 'terms',
    label: 'Terms of service',
    value: `${MK_SITE}/terms`,
    note: 'Pending legal review.',
  },
  { id: 'impressum', label: 'Impressum / legal notice', value: `${MK_SITE}/impressum` },
];

/* ---------------------------------------------------------------- 4. Team */

export const team = {
  name: 'Olivia Jane Parker',
  role: 'Author and editor, 99Sweepstakes (the person behind 99Sweepstakes)',
  profileUrl: `${MK_SITE}/author/olivia-jane-parker`,
  email: 'olivia@99sweepstakes.com',
  headshot: { path: '/media-kit/team/olivia-jane-parker-500x500.webp', width: 500, height: 500 },
  bio50:
    'Olivia Jane Parker is the person behind 99Sweepstakes. She has worked with 99sweepstakes.com since March 2025 and writes and reviews its guides and blog posts. Before that she worked in online gaming at Bet Buddy, BGaming and Casino Bonuses Finder, covering gaming platforms, casino game content and bonus research.',
  bio150:
    'Olivia Jane Parker is the person behind 99sweepstakes.com and writes and reviews the guides and blog posts published there. She has been with 99Sweepstakes since March 2025, supporting the daily running of the site, keeping records accurate and handling communication. Before 99Sweepstakes she worked in the online betting, iGaming and casino affiliate space: at Bet Buddy (2018–2020), BGaming (2020–2023) and Casino Bonuses Finder (2023–March 2025). That work covered betting platforms, gaming analytics, player engagement and responsible gaming solutions, casino game content and online slots, and researching casino reviews and bonus information. At 99Sweepstakes she follows a simple editorial rule: facts about how the site works come only from its own published pages, every article shows when it was published and last updated, and there are no invented statistics or payout claims.',
  linkedin: null as string | null,
  x: null as string | null,
  founders: null as string | null,
};

export const makerComment =
  'Hi everyone, I’m Olivia, the person behind 99Sweepstakes (https://99sweepstakes.com).\n\n99Sweepstakes is a website for playing popular sweepstakes games online, such as Fire Kirin, Juwa and Orion Stars. You pick a game, tap Play Now or leave your WhatsApp number, and our team sets up your login. Every game follows one published set of house rules, and our guides explain things like how fish table games work in plain English.\n\nWhy we built it: [TODO: owner to add the real story]\n\nWhat’s next: [TODO]\n\nI’d love your feedback. Questions are welcome here or at olivia@99sweepstakes.com.\n\n18+ only. Play responsibly. Availability varies by state.';

/* ---------------------------------------------------------------- 5. Brand assets */

export type AssetBg = 'dark' | 'light' | 'any';
export interface MkAsset {
  id: string;
  label: string;
  /** Public path, permanent. */
  path: string | null;
  width?: number;
  height?: number;
  format?: string;
  bg?: AssetBg;
  note?: string;
}

export const logos: MkAsset[] = [
  {
    id: 'logo-horizontal-png',
    label: 'Full logo, horizontal (color, for dark backgrounds)',
    path: '/media-kit/logos/99sweepstakes-logo-horizontal-color-2391x423.png',
    width: 2391,
    height: 423,
    format: 'PNG',
    bg: 'dark',
  },
  {
    id: 'logo-horizontal-png-medium',
    label: 'Full logo, horizontal (medium)',
    path: '/media-kit/logos/99sweepstakes-logo-horizontal-color-1594x282.png',
    width: 1594,
    height: 282,
    format: 'PNG',
    bg: 'dark',
  },
  {
    id: 'logo-horizontal-png-small',
    label: 'Full logo, horizontal (small)',
    path: '/media-kit/logos/99sweepstakes-logo-horizontal-color-797x141.png',
    width: 797,
    height: 141,
    format: 'PNG',
    bg: 'dark',
  },
  {
    id: 'logo-stacked-png',
    label: 'Stacked logo (color, for dark backgrounds)',
    path: '/media-kit/logos/99sweepstakes-logo-stacked-color-1258x630.png',
    width: 1258,
    height: 630,
    format: 'PNG',
    bg: 'dark',
  },
  {
    id: 'logo-icon-png',
    label: 'Mark only (color, works on light and dark)',
    path: '/media-kit/logos/99sweepstakes-mark-color-984x678.png',
    width: 984,
    height: 678,
    format: 'PNG',
    bg: 'any',
  },
  {
    id: 'logo-icon-png-small',
    label: 'Mark only (small)',
    path: '/media-kit/logos/99sweepstakes-mark-color-328x226.png',
    width: 328,
    height: 226,
    format: 'PNG',
    bg: 'any',
  },
  {
    id: 'logo-wordmark-png',
    label: 'Wordmark only (white, for dark backgrounds)',
    path: '/media-kit/logos/99sweepstakes-wordmark-white-1258x118.png',
    width: 1258,
    height: 118,
    format: 'PNG',
    bg: 'dark',
  },
  {
    id: 'logo-horizontal-svg',
    label: 'Full logo, horizontal (SVG)',
    path: null,
    note: 'TODO: no official vector file. Request the SVG from the logo designer; do not trace or redraw.',
  },
  {
    id: 'logo-stacked-svg',
    label: 'Stacked logo (SVG)',
    path: null,
    note: 'TODO: no official vector file.',
  },
  {
    id: 'logo-icon-svg',
    label: 'Icon / mark (SVG)',
    path: null,
    note: 'TODO: no official vector file.',
  },
  {
    id: 'logo-wordmark-svg',
    label: 'Wordmark (SVG)',
    path: null,
    note: 'TODO: no official vector file.',
  },
  {
    id: 'logo-light-bg',
    label: 'Full logo for light backgrounds (dark wordmark)',
    path: null,
    note: 'TODO: the official lockup has a white wordmark. A dark-wordmark version needs the designer. On light backgrounds use the mark or the app icon.',
  },
  {
    id: 'logo-all-black',
    label: 'All-black logo',
    path: null,
    note: 'TODO: needs a designer-approved monochrome version (not generated, to keep the logo unaltered).',
  },
  {
    id: 'logo-all-white',
    label: 'All-white logo',
    path: null,
    note: 'TODO: needs a designer-approved monochrome version.',
  },
  {
    id: 'logo-grayscale',
    label: 'Grayscale logo',
    path: null,
    note: 'TODO: needs a designer-approved version.',
  },
];

export const icons: MkAsset[] = [
  ...[1024, 512, 256, 128, 64, 32, 16].map((n) => ({
    id: `icon-${n}`,
    label: `App icon ${n}×${n}`,
    path: `/media-kit/icons/99sweepstakes-icon-${n}x${n}.png`,
    width: n,
    height: n,
    format: 'PNG',
    bg: 'any' as AssetBg,
  })),
  {
    id: 'favicon-ico',
    label: 'Favicon (.ico, 16/32/48)',
    path: '/media-kit/icons/favicon.ico',
    width: 48,
    height: 48,
    format: 'ICO',
    bg: 'any',
  },
  {
    id: 'apple-touch-icon',
    label: 'Apple touch icon',
    path: '/media-kit/icons/apple-touch-icon-180x180.png',
    width: 180,
    height: 180,
    format: 'PNG',
    bg: 'any',
  },
];

export const socialImages: MkAsset[] = [
  {
    id: 'og-image',
    label: 'Open Graph image',
    path: '/media-kit/social/og-image-1200x630.png',
    width: 1200,
    height: 630,
    format: 'PNG',
    bg: 'any',
  },
  {
    id: 'twitter-header',
    label: 'X / Twitter header',
    path: '/media-kit/social/twitter-header-1500x500.png',
    width: 1500,
    height: 500,
    format: 'PNG',
    bg: 'any',
  },
  {
    id: 'producthunt-thumbnail',
    label: 'Product Hunt thumbnail',
    path: '/media-kit/social/producthunt-thumbnail-240x240.png',
    width: 240,
    height: 240,
    format: 'PNG',
    bg: 'any',
  },
  {
    id: 'producthunt-gallery-1',
    label: 'Product Hunt gallery 1 (home)',
    path: '/media-kit/screenshots/standard/99sweepstakes-home-1270x760.jpg',
    width: 1270,
    height: 760,
    format: 'JPG',
    bg: 'any',
  },
  {
    id: 'producthunt-gallery-2',
    label: 'Product Hunt gallery 2 (games)',
    path: '/media-kit/screenshots/standard/99sweepstakes-games-1270x760.jpg',
    width: 1270,
    height: 760,
    format: 'JPG',
    bg: 'any',
  },
];

export interface BrandColor {
  name: string;
  hex: string;
  use: string;
}
/** From src/styles/tokens.css (the live site theme). */
export const brandColors: BrandColor[] = [
  { name: 'Royal Purple (background)', hex: '#481C8F', use: 'Main page background' },
  { name: 'Deep Purple', hex: '#36167A', use: 'Deep backgrounds, inputs' },
  { name: 'Card Purple', hex: '#5826A8', use: 'Cards and panels' },
  { name: 'Electric Purple (primary)', hex: '#7B2FF7', use: 'Primary buttons, links' },
  { name: 'Logo Violet', hex: '#7C3DFF', use: 'Brand gradient start' },
  { name: 'Logo Magenta', hex: '#E629B8', use: 'Brand gradient middle' },
  { name: 'Hot Magenta', hex: '#FF3DB8', use: 'Accents' },
  { name: 'Gold', hex: '#FFD23F', use: 'Highlights, call-to-action accents' },
  { name: 'Gold Light', hex: '#FFC52E', use: 'Brand gradient end, sparkle' },
  { name: 'White', hex: '#FFFFFF', use: 'Headings, wordmark' },
];
export const brandGradient = 'linear-gradient(90deg, #7C3DFF 0%, #E629B8 55%, #FFC52E 100%)';

export const brandFonts: MkField[] = [
  {
    id: 'font-headings',
    label: 'Headings font',
    value: 'Outfit (Google Fonts), bold to black weights',
  },
  { id: 'font-body', label: 'Body font', value: 'Inter (Google Fonts)' },
];

export const brandVoice: MkField = {
  id: 'brand-voice',
  label: 'Brand voice',
  value:
    'Short, warm and plain-English. Explain how things work instead of hyping them. Honest about rules and limits; no invented numbers, payout or income claims. Always responsible: 18+ only, play responsibly.',
};

export const logoRules: MkListField[] = [
  {
    id: 'clear-space',
    label: 'Clear space',
    items: null,
    note: 'TODO: not yet defined by the owner/designer. Suggested default: keep space equal to the height of the sparkle star around the logo.',
  },
  {
    id: 'minimum-size',
    label: 'Minimum size',
    items: null,
    note: 'TODO: not yet defined. Suggested default: horizontal logo at least 120 px wide on screen; mark at least 24 px.',
  },
  {
    id: 'logo-dos',
    label: 'Do',
    items: [
      'Use the official files from this page, unaltered',
      'Use the color lockup and wordmark on dark backgrounds',
      'Use the mark or app icon on light backgrounds',
      'Scale proportionally',
    ],
  },
  {
    id: 'logo-donts',
    label: 'Don’t',
    items: [
      'Redraw, trace or recreate the logo',
      'Recolor, add effects or change the gradient',
      'Stretch, squash or rotate it',
      'Place the white wordmark on a light background',
      'Combine it with other logos into a new mark',
    ],
  },
];

/* ---------------------------------------------------------------- 6. Screenshots & media */

export interface MkShot {
  id: string;
  path: string;
  width: number;
  height: number;
  device: 'desktop' | 'mobile';
  caption: string;
  alt: string;
  pageUrl: string;
}
const s = (
  id: string,
  device: 'desktop' | 'mobile',
  file: string,
  page: string,
  caption: string,
  alt: string,
): MkShot => ({
  id,
  device,
  path: `/media-kit/screenshots/${device}/${file}`,
  width: device === 'desktop' ? 1440 : 390,
  height: device === 'desktop' ? 900 : 844,
  pageUrl: `${MK_SITE}${page}`,
  caption,
  alt,
});
/** Real captures of the live site (Nov 27, 2026). The site has one (dark purple) theme only. */
export const screenshots: MkShot[] = [
  s(
    'screenshot-desktop-home',
    'desktop',
    '99sweepstakes-desktop-home-1440x900.jpg',
    '/',
    'Home page: play sweepstakes games online',
    '99Sweepstakes home page on desktop with the headline “play sweepstakes games online” and a Start Playing button',
  ),
  s(
    'screenshot-desktop-games',
    'desktop',
    '99sweepstakes-desktop-games-1440x900.jpg',
    '/games',
    'Game catalogue with official game logos',
    '99Sweepstakes game catalogue on desktop showing game cards with official logos and a search box',
  ),
  s(
    'screenshot-desktop-game-page',
    'desktop',
    '99sweepstakes-desktop-game-fire-kirin-1440x900.jpg',
    '/games/fire-kirin',
    'Game page: Fire Kirin with Play Now and WhatsApp request form',
    'Fire Kirin game page on 99Sweepstakes with the official logo, a Play Now button and a WhatsApp number field',
  ),
  s(
    'screenshot-desktop-guide',
    'desktop',
    '99sweepstakes-desktop-guide-fish-table-games-1440x900.jpg',
    '/guides/how-fish-table-games-work',
    'Guide: How Fish Table Games Work',
    'Guide page “How Fish Table Games Work” on desktop with author byline and publish date',
  ),
  s(
    'screenshot-desktop-rules',
    'desktop',
    '99sweepstakes-desktop-game-rules-1440x900.jpg',
    '/rules',
    'One set of house rules for every game',
    'Sweepstakes Game Rules page on desktop listing the house rule sections',
  ),
  s(
    'screenshot-desktop-author',
    'desktop',
    '99sweepstakes-desktop-author-olivia-jane-parker-1440x900.jpg',
    '/author/olivia-jane-parker',
    'Author page: Olivia Jane Parker',
    'Author profile page for Olivia Jane Parker on desktop with photo, role and bio',
  ),
  s(
    'screenshot-mobile-home',
    'mobile',
    '99sweepstakes-mobile-home-390x844.jpg',
    '/',
    'Mobile home page',
    '99Sweepstakes home page on a phone with the Start Playing button',
  ),
  s(
    'screenshot-mobile-games',
    'mobile',
    '99sweepstakes-mobile-games-390x844.jpg',
    '/games',
    'Mobile game catalogue',
    '99Sweepstakes game catalogue on a phone with a game search box',
  ),
  s(
    'screenshot-mobile-guide',
    'mobile',
    '99sweepstakes-mobile-guide-sweepstakes-casino-390x844.jpg',
    '/guides/what-is-a-sweepstakes-casino',
    'Mobile guide: What Is a Sweepstakes Casino?',
    'Guide “What Is a Sweepstakes Casino?” on a phone with author byline',
  ),
  s(
    'screenshot-mobile-blog',
    'mobile',
    '99sweepstakes-mobile-blog-390x844.jpg',
    '/blog',
    'Mobile blog: news, guides and tips',
    '99Sweepstakes blog index on a phone with the featured article',
  ),
];

export const standardSizes: MkAsset[] = [
  {
    id: 'standard-1920x1080',
    label: 'Home, 1920×1080',
    path: '/media-kit/screenshots/standard/99sweepstakes-home-1920x1080.jpg',
    width: 1920,
    height: 1080,
    format: 'JPG',
    bg: 'any',
  },
  {
    id: 'standard-1280x720',
    label: 'Home, 1280×720',
    path: '/media-kit/screenshots/standard/99sweepstakes-home-1280x720.jpg',
    width: 1280,
    height: 720,
    format: 'JPG',
    bg: 'any',
  },
  {
    id: 'standard-1270x760-home',
    label: 'Home, 1270×760',
    path: '/media-kit/screenshots/standard/99sweepstakes-home-1270x760.jpg',
    width: 1270,
    height: 760,
    format: 'JPG',
    bg: 'any',
  },
  {
    id: 'standard-1270x760-games',
    label: 'Games, 1270×760',
    path: '/media-kit/screenshots/standard/99sweepstakes-games-1270x760.jpg',
    width: 1270,
    height: 760,
    format: 'JPG',
    bg: 'any',
  },
];

export const media: MkField[] = [
  { id: 'demo-video', label: 'Demo video', value: null },
  { id: 'gif-demo', label: 'GIF demo', value: null },
  { id: 'explainer-thumbnail', label: 'Explainer video thumbnail', value: null },
  {
    id: 'screenshots-dark-light',
    label: 'Light / dark screenshots',
    value: 'The site has one theme (dark purple), so screenshots are desktop and mobile only.',
  },
];

/* ---------------------------------------------------------------- 7. Social & profiles */

export const socials: MkField[] = [
  {
    id: 'social-facebook',
    label: 'Facebook',
    value: 'https://www.facebook.com/profile.php?id=61596656175667',
  },
  { id: 'social-linkedin', label: 'LinkedIn', value: 'https://www.linkedin.com/in/99sweepstakes/' },
  { id: 'social-x', label: 'X / Twitter', value: null },
  { id: 'social-instagram', label: 'Instagram', value: null },
  { id: 'social-youtube', label: 'YouTube', value: null },
  {
    id: 'social-github',
    label: 'GitHub',
    value: null,
    note: 'Code is private; no public profile.',
  },
  { id: 'social-producthunt', label: 'Product Hunt', value: null },
  { id: 'social-community', label: 'Discord / Slack community', value: null },
];

/* ---------------------------------------------------------------- 8. Press & proof */

export const proof: MkField[] = [
  { id: 'press-mentions', label: 'Press mentions', value: null },
  { id: 'awards', label: 'Awards', value: null },
  {
    id: 'testimonials',
    label: 'Testimonials (name, role, company, quote)',
    value: null,
    note: 'Only real, attributable quotes with permission.',
  },
  { id: 'customer-logos', label: 'Customer logos', value: null },
  {
    id: 'key-metrics',
    label: 'Key metrics (users, uptime, etc.)',
    value: null,
    note: 'No verified numbers yet. Add with a "last updated" date.',
  },
  { id: 'metrics-last-updated', label: 'Metrics last updated', value: null },
];

export const boilerplates: MkField[] = [
  {
    id: 'boilerplate-50',
    label: 'About 99Sweepstakes (50 words)',
    value:
      '99Sweepstakes (99sweepstakes.com) is the official website for playing popular sweepstakes games online, including Fire Kirin, Juwa, Orion Stars and Milky Way. Players pick a game and the team sets up their login. Every game follows one published set of house rules, with plain-English guides and 24/7 support. 18+ only.',
  },
  {
    id: 'boilerplate-100',
    label: 'About 99Sweepstakes (100 words)',
    value:
      '99Sweepstakes (99sweepstakes.com) is the official website for playing popular sweepstakes games online, including Fire Kirin, Juwa, Orion Stars, Milky Way and Game Vault. Players pick a game, tap Play Now or leave a WhatsApp number, and the 99Sweepstakes team sets up their login. Every game follows the same published house rules on deposits, bonuses and redemptions. The site also publishes plain-English guides, written and reviewed by Olivia Jane Parker, on topics like how fish table games work. Support is available 24/7 at support@99sweepstakes.com. 18+ only. Play responsibly. Availability varies by state.',
  },
  {
    id: 'boilerplate-200',
    label: 'About 99Sweepstakes (200 words)',
    value:
      '99Sweepstakes (99sweepstakes.com), also known as 99 Sweepstakes, is the official website for playing popular sweepstakes games online. Its game catalogue includes Fire Kirin, Juwa, Juwa 2.0, Orion Stars, Milky Way, Game Vault, Game Room, Vegas Sweeps and more, each with its own page, official logo and links to the rules.\n\nGetting started takes a few steps: players pick a game, tap Play Now on the game page or leave a WhatsApp number, and the 99Sweepstakes team sets up the login. Every game follows one published set of house rules covering deposits, bonuses, cash-outs and redemption limits, so players know the terms before they play.\n\nThe site also publishes guides and blog posts for new and returning players, from how fish table games work to what a sweepstakes casino is. Each article shows its author, Olivia Jane Parker, along with its publish and last-updated dates, and facts about how 99Sweepstakes works come only from the site’s own published pages.\n\nSupport is available 24/7 at support@99sweepstakes.com, and press and partnership requests go to press@99sweepstakes.com. 99Sweepstakes is for adults only: 18+, play responsibly, no purchase necessary, void where prohibited, availability varies by state.',
  },
];

export const pressReleaseTemplate =
  'FOR IMMEDIATE RELEASE\n\n[HEADLINE: e.g. 99Sweepstakes launches (TODO)]\n\nMorristown, NJ – [DATE] – 99Sweepstakes (https://99sweepstakes.com), the official website for playing popular sweepstakes games online, today announced [NEWS: TODO].\n\n[Paragraph 2: what is new and why it matters to players. Facts only.]\n\n“[Quote: TODO, real and approved],” said Olivia Jane Parker, author and editor at 99Sweepstakes.\n\n[Paragraph 3: how it works / availability. Include: 18+ only. Play responsibly. Availability varies by state.]\n\nAbout 99Sweepstakes\n[Paste the 100-word boilerplate]\n\nMedia contact\npress@99sweepstakes.com\nhttps://99sweepstakes.com/media-kit\n\n###';

/* ---------------------------------------------------------------- 9. Listing cheat sheet */

export const UTM_TEMPLATE =
  'https://99sweepstakes.com/?utm_source={directory}&utm_medium=listing&utm_campaign=directory-submission';

/** Field IDs (from the sections above) answered in the cheat-sheet table, in form order. */
export const cheatSheetRows: Array<{ label: string; ref: string }> = [
  { label: 'Product name', ref: 'company-name' },
  { label: 'URL', ref: 'website' },
  { label: 'Tagline', ref: 'tagline' },
  { label: 'Short description', ref: 'short-description' },
  { label: 'Long description', ref: 'medium-description' },
  { label: 'Category', ref: 'category' },
  { label: 'Pricing model', ref: 'pricing-model' },
  { label: 'Logo URL', ref: 'logo-url' },
  { label: 'Square icon URL', ref: 'icon-url' },
  { label: 'Screenshot URLs', ref: 'screenshot-urls' },
  { label: 'Video URL', ref: 'demo-video' },
  { label: 'Contact email', ref: 'email-press' },
  { label: 'Maker name', ref: 'maker-name' },
  { label: 'Location', ref: 'address-full' },
  { label: 'Founded year', ref: 'founded-year' },
  { label: 'Social links', ref: 'social-links' },
  { label: 'Tags', ref: 'tags' },
  { label: 'Alternatives', ref: 'alternatives' },
];

/** Directory names to seed the private tracker with (no submission data). */
export const trackerDirectories = [
  'Product Hunt',
  'G2',
  'Capterra',
  'AlternativeTo',
  'SaaSHub',
  'BetaList',
  'Crunchbase',
  'Trustpilot',
];

/* ---------------------------------------------------------------- 10. FAQ */

export const faqs: Array<{ id: string; question: string; answer: string }> = [
  {
    id: 'faq-what-is',
    question: 'What is 99Sweepstakes?',
    answer:
      '99Sweepstakes (99sweepstakes.com) is the official website for playing popular sweepstakes games online, such as Fire Kirin, Juwa, Orion Stars and Milky Way, with one published set of house rules, plain-English guides and 24/7 support.',
  },
  {
    id: 'faq-saas',
    question: 'Is 99Sweepstakes a SaaS product or an app?',
    answer:
      'No. 99Sweepstakes is a website that works in mobile and desktop browsers. It has no software subscription, plans or public API.',
  },
  {
    id: 'faq-games',
    question: 'Which games are on 99Sweepstakes?',
    answer:
      'The catalogue includes Fire Kirin, Juwa, Juwa 2.0, Orion Stars, Milky Way, Game Vault, Game Room, Vegas Sweeps, Cash Machine, Dragon Fury, Ultra Thunder, Royal Treasure and Estar. The current list is at 99sweepstakes.com/games.',
  },
  {
    id: 'faq-login',
    question: 'How do players get a game login?',
    answer:
      'Players pick a game, tap Play Now on the game page or leave their WhatsApp number there, and the 99Sweepstakes team sets up the login. Players do not create the game account themselves.',
  },
  {
    id: 'faq-cost',
    question: 'How much does it cost?',
    answer:
      'Browsing the site, the guides and the rules is free. Playing a game requires a deposit under the house rules; the full deposit, bonus and redemption terms are at 99sweepstakes.com/rules.',
  },
  {
    id: 'faq-who',
    question: 'Who can play?',
    answer:
      'Adults only (18+). No purchase necessary. Void where prohibited, and availability varies by state.',
  },
  {
    id: 'faq-support',
    question: 'How do I contact support?',
    answer:
      'Email support@99sweepstakes.com. Support is available 24/7 for account, bonus and technical questions.',
  },
  {
    id: 'faq-press',
    question: 'How can journalists and partners reach 99Sweepstakes?',
    answer:
      'Email press@99sweepstakes.com for media and partnership requests, or affiliates@99sweepstakes.com for the affiliate program.',
  },
  {
    id: 'faq-author',
    question: 'Who writes the guides?',
    answer:
      'Guides and blog posts are written and reviewed by Olivia Jane Parker, the person behind 99Sweepstakes. Her profile is at 99sweepstakes.com/author/olivia-jane-parker.',
  },
  {
    id: 'faq-logo',
    question: 'Can I use the 99Sweepstakes logo?',
    answer:
      'Yes, for listings, articles and coverage about 99Sweepstakes. Use the official files from this media kit without changes: do not redraw, recolor or stretch the logo.',
  },
  {
    id: 'faq-affiliate',
    question: 'Is there an affiliate program?',
    answer: 'Yes. Details are at 99sweepstakes.com/affiliates.',
  },
  {
    id: 'faq-rules',
    question: 'Where are the house rules?',
    answer: 'At 99sweepstakes.com/rules. The same rules apply to every game.',
  },
  {
    id: 'faq-media-kit-json',
    question: 'Is there a machine-readable version of this kit?',
    answer:
      'Yes: 99sweepstakes.com/media-kit.json has every field in one JSON object, and 99sweepstakes.com/llms.txt has a short summary with links.',
  },
];

/* ---------------------------------------------------------------- helpers */

export const absUrl = (path: string) => (path.startsWith('http') ? path : `${MK_SITE}${path}`);

export function hexToRgb(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}
export function hexToHsl(hex: string) {
  const { r, g, b } = hexToRgb(hex);
  const [rr, gg, bb] = [r / 255, g / 255, b / 255];
  const max = Math.max(rr, gg, bb);
  const min = Math.min(rr, gg, bb);
  const l = (max + min) / 2;
  let h = 0;
  let sat = 0;
  if (max !== min) {
    const d = max - min;
    sat = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === rr) h = (gg - bb) / d + (gg < bb ? 6 : 0);
    else if (max === gg) h = (bb - rr) / d + 2;
    else h = (rr - gg) / d + 4;
    h *= 60;
  }
  return { h: Math.round(h), s: Math.round(sat * 100), l: Math.round(l * 100) };
}
export const rgbString = (hex: string) => {
  const { r, g, b } = hexToRgb(hex);
  return `rgb(${r}, ${g}, ${b})`;
};
export const hslString = (hex: string) => {
  const { h, s: sat, l } = hexToHsl(hex);
  return `hsl(${h}, ${sat}%, ${l}%)`;
};

/** Values the cheat sheet needs that are composed from other fields. */
export function derivedFields(): MkField[] {
  return [
    { id: 'logo-url', label: 'Logo URL', value: absUrl(logos[0].path!) },
    {
      id: 'icon-url',
      label: 'Square icon URL',
      value: absUrl('/media-kit/icons/99sweepstakes-icon-512x512.png'),
    },
    {
      id: 'screenshot-urls',
      label: 'Screenshot URLs',
      value: screenshots.map((x) => absUrl(x.path)).join('\n'),
    },
    { id: 'maker-name', label: 'Maker name', value: team.name },
    {
      id: 'social-links',
      label: 'Social links',
      value: socials
        .filter((x) => x.value)
        .map((x) => x.value)
        .join('\n'),
    },
  ];
}

/** Every text field, flat, for lookups. */
export function allFields(): MkField[] {
  const lists = [tags, useCases, differentiators, features, benefits].map((l) => ({
    id: l.id,
    label: l.label,
    value: l.items ? l.items.join(', ') : null,
  }));
  return [
    ...snapshot,
    ...pricing,
    ...contact,
    ...media,
    ...socials,
    ...proof,
    ...boilerplates,
    ...brandFonts,
    brandVoice,
    ...lists,
    ...derivedFields(),
  ];
}
export const fieldById = (id: string) => allFields().find((f) => f.id === id);

/** Every missing value, grouped by section title (rendered at the end of the page). */
export function todoList(): Array<{ section: string; items: string[] }> {
  const t = (
    fs: Array<{
      label: string;
      value?: string | null;
      path?: string | null;
      items?: string[] | null;
    }>,
  ) =>
    fs
      .filter((f) =>
        'value' in f ? f.value === null : 'path' in f ? f.path === null : f.items === null,
      )
      .map((f) => f.label);
  return [
    { section: '1. Company snapshot', items: t(snapshot) },
    { section: '2. Features & pricing', items: t(pricing) },
    { section: '3. Contact & legal', items: t(contact) },
    {
      section: '4. Team',
      items: [
        'Founder(s) / maker(s) details',
        'Olivia’s personal LinkedIn URL',
        'Olivia’s X URL',
        'Maker comment: real story and what’s next',
      ],
    },
    { section: '5. Logos & brand assets', items: [...t(logos), ...t(logoRules)] },
    { section: '6. Screenshots & media', items: t(media) },
    { section: '7. Social & profiles', items: t(socials) },
    { section: '8. Press & proof', items: t(proof) },
  ].filter((g) => g.items.length > 0);
}

/** One structured object with every field (served at /media-kit.json). */
export function mediaKitJson() {
  const sized = (a: MkAsset) => ({
    ...a,
    url: a.path ? absUrl(a.path) : null,
    path: a.path ?? null,
  });
  return {
    $schema: 'https://99sweepstakes.com/media-kit.json',
    name: '99Sweepstakes media kit',
    url: MK_URL,
    lastUpdated: MK_LAST_UPDATED,
    note: 'null = TODO (not provided yet). Never fill a null with a guess.',
    responsibleNote: RESPONSIBLE_NOTE,
    downloads: { fullKitZip: absUrl(MK_ZIP), logosZip: absUrl(MK_LOGO_ZIP) },
    companySnapshot: {
      fields: snapshot,
      tags: tags.items,
      useCases: useCases.items,
      keyDifferentiators: differentiators.items,
    },
    featuresPricing: { features: features.items, topBenefits: benefits.items, fields: pricing },
    contactLegal: contact,
    team: { ...team, headshotUrl: absUrl(team.headshot.path), makerCommentTemplate: makerComment },
    brandAssets: {
      logos: logos.map(sized),
      icons: icons.map(sized),
      socialImages: socialImages.map(sized),
      colors: brandColors.map((c) => ({ ...c, rgb: rgbString(c.hex), hsl: hslString(c.hex) })),
      gradient: brandGradient,
      fonts: brandFonts,
      voice: brandVoice.value,
      logoRules,
    },
    screenshotsMedia: {
      screenshots: screenshots.map((x) => ({ ...x, url: absUrl(x.path) })),
      standardSizes: standardSizes.map(sized),
      fields: media,
    },
    socialProfiles: socials,
    pressProof: { fields: proof, boilerplates, pressReleaseTemplate },
    listingCheatSheet: {
      rows: cheatSheetRows.map((r) => ({
        label: r.label,
        fieldId: r.ref,
        value: fieldById(r.ref)?.value ?? null,
      })),
      utmTemplate: UTM_TEMPLATE,
    },
    faq: faqs,
    todo: todoList(),
  };
}
