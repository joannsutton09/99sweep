/**
 * 99sweepstakes.com - Author / E-E-A-T data.
 *
 * Source: the author profile document supplied by the site owner (Nov 27, 2026).
 * Only facts from that document go here. Do not add credentials, years, photos,
 * addresses, phone numbers or social profiles that the owner has not confirmed.
 * Education and personal contact details from the document are held back until the
 * owner confirms them for publication (see /workspace/seo/progress-log.md).
 */

export const AUTHOR_PATH = '/author/olivia-jane-parker';
export const AUTHOR_URL = `https://99sweepstakes.com${AUTHOR_PATH}`;
export const AUTHOR_PERSON_ID = `${AUTHOR_URL}#person`;

/** Headshot (supplied and confirmed by the owner, Nov 27, 2026). Square WebP files. */
export const AUTHOR_IMAGE = {
  /** Largest face-centred square the source allows. */
  large: '/authors/olivia-jane-parker-500.webp',
  largeSize: 500,
  medium: '/authors/olivia-jane-parker-400.webp',
  small2x: '/authors/olivia-jane-parker-192.webp',
  small: '/authors/olivia-jane-parker-96.webp',
};
export const AUTHOR_IMAGE_URL = `https://99sweepstakes.com${AUTHOR_IMAGE.large}`;

export interface AuthorRole {
  organization: string;
  period: string;
  summary: string;
}

export const author = {
  name: 'Olivia Jane Parker',
  initials: 'OP',
  givenName: 'Olivia',
  familyName: 'Parker',
  jobTitle: 'Author and editor, 99Sweepstakes',
  /** One-line bio used in article bylines. */
  shortBio:
    'Olivia Jane Parker is the person behind 99Sweepstakes. She has worked with 99sweepstakes.com since March 2025, after earlier roles in online gaming at Bet Buddy, BGaming and Casino Bonuses Finder.',
  bio: [
    'Olivia Jane Parker is the person behind 99sweepstakes.com and writes and reviews the guides and blog posts published here. She has been with 99Sweepstakes since March 2025, supporting the daily running of the site, keeping records accurate and handling communication.',
    'Before 99Sweepstakes she worked in the online betting, iGaming and casino affiliate space: at Bet Buddy (2018–2020), BGaming (2020–2023) and Casino Bonuses Finder (2023–March 2025). That work covered betting platforms, gaming analytics, player engagement and responsible gaming solutions, casino game content and online slots, and researching casino reviews and bonus information.',
  ],
  knowsAbout: [
    'Sweepstakes games',
    'Online slots',
    'Casino game content',
    'Online gaming platforms',
    'Casino bonus terms',
    'Player engagement',
    'Responsible gaming',
  ],
  roles: [
    {
      organization: '99sweepstakes.com',
      period: 'March 2025 – present',
      summary:
        'Supports the daily running of the site, manages assigned tasks, keeps records accurate and handles communication.',
    },
    {
      organization: 'Casino Bonuses Finder',
      period: '2023 – March 2025',
      summary:
        'Online casino and affiliate work: casino reviews, researching bonus offers and promotions, organizing digital content and monitoring promotional updates.',
    },
    {
      organization: 'BGaming',
      period: '2020 – 2023',
      summary:
        'iGaming and online casino work: digital gaming platforms, casino game content, online slots, promotional campaigns, reviewing gaming products and coordinating digital content.',
    },
    {
      organization: 'Bet Buddy',
      period: '2018 – 2020',
      summary:
        'Online betting and gaming technology: betting platforms, gaming analytics, player engagement and responsible gaming solutions; reviewing gaming-related information.',
    },
  ] as AuthorRole[],
  /** Confirmed public profiles only. None supplied yet. */
  sameAs: [] as string[],
} as const;
