/**
 * Homepage game roster (current names) mapped to the official logo files.
 * Logos live in public/games/official/ (copied from the client's official files,
 * only resized + converted to webp — artwork untouched).
 *
 * TODO(logos): Dragon Fury, Ultra Thunder, Royal Treasure and Estar still use the
 * old-name artwork (vb / up / gt / egame). Swap the `logo` path below when the
 * new files arrive.
 * `pageSlug` points at the /games/[slug] page (old slugs 301 in next.config.ts).
 */
export interface HomeGame {
  id: string;
  name: string;
  formerly?: string;
  logo: string;
  /** Background colour of the logo artwork, used to fill the tile edge-to-edge. */
  tileBg: string;
  pageSlug: string;
  badge?: 'hot' | 'new';
}

export const homeGames: HomeGame[] = [
  {
    id: 'juwa',
    name: 'Juwa',
    logo: '/games/official/juwa.webp',
    tileBg: '#f7f7f7',
    pageSlug: 'juwa',
    badge: 'hot',
  },
  {
    id: 'juwa-2',
    name: 'Juwa 2.0',
    logo: '/games/official/juwa-2.webp',
    tileBg: '#5a2263',
    pageSlug: 'juwa2',
    badge: 'new',
  },
  {
    id: 'milky-way',
    name: 'Milky Way',
    logo: '/games/official/milky-way.webp',
    tileBg: '#f7f7f7',
    pageSlug: 'milky-way',
  },
  {
    id: 'orion-stars',
    name: 'Orion Stars',
    logo: '/games/official/orion-stars.webp',
    tileBg: '#f7f7f7',
    pageSlug: 'orion-stars',
    badge: 'hot',
  },
  {
    id: 'fire-kirin',
    name: 'Fire Kirin',
    logo: '/games/official/fire-kirin.webp',
    tileBg: '#f7f7f7',
    pageSlug: 'fire-kirin',
    badge: 'hot',
  },
  {
    id: 'game-vault',
    name: 'Game Vault',
    logo: '/games/official/game-vault.webp',
    tileBg: '#f7f7f7',
    pageSlug: 'game-vault',
  },
  {
    id: 'game-room',
    name: 'Game Room',
    logo: '/games/official/game-room.webp',
    tileBg: '#000000',
    pageSlug: 'game-room',
  },
  {
    id: 'vegas-sweeps',
    name: 'Vegas Sweeps',
    logo: '/games/official/vegas-sweeps.webp',
    tileBg: '#ffffff',
    pageSlug: 'vegas-sweeps',
  },
  {
    id: 'cash-machine',
    name: 'Cash Machine',
    logo: '/games/official/cash-machine.webp',
    tileBg: '#050628',
    pageSlug: 'cash-machine',
  },
  {
    id: 'dragon-fury',
    name: 'Dragon Fury',
    formerly: 'VBlink',
    logo: '/games/official/dragon-fury.webp',
    tileBg: '#f7f7f7',
    pageSlug: 'dragon-fury',
    badge: 'new',
  },
  {
    id: 'ultra-thunder',
    name: 'Ultra Thunder',
    formerly: 'Ultra Panda',
    logo: '/games/official/ultra-thunder.webp',
    tileBg: '#f7f7f7',
    pageSlug: 'ultra-thunder',
    badge: 'new',
  },
  {
    id: 'royal-treasure',
    name: 'Royal Treasure',
    formerly: 'Golden Treasure',
    logo: '/games/official/royal-treasure.webp',
    tileBg: '#f7f7f7',
    pageSlug: 'royal-treasure',
    badge: 'new',
  },
  {
    id: 'estar',
    name: 'Estar',
    formerly: 'EGame',
    logo: '/games/official/estar.webp',
    tileBg: '#f7f7f7',
    pageSlug: 'estar',
    badge: 'new',
  },
];

/** Desktop hero intro (keyword-led; first 100 words of the homepage). */
export const homeHeroIntro =
  'Play sweepstakes games online with Fire Kirin, Juwa, Orion Stars, Milky Way, Game Vault and more. Get a 100% bonus on your first deposit, simple rules for every game and 24/7 support.';

export const gamePageHref = (g: HomeGame) => `/games/${g.pageSlug}`;
