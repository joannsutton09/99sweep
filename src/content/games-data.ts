/**
 * 99sweepstakes.com - Game catalogue
 * One entry per official logo (public/games/official, same files as home-games.ts). All games share the same house rules
 * (see src/content/rules.ts).
 *
 * SEO: each game carries its own primary/secondary keywords (sourced from the
 * client keyword sheet, see /workspace/seo/keyword-map.csv). Renamed games keep
 * their old slugs working via 301 redirects in next.config.ts.
 */

import type { GameItem } from '@/components/game/game-card';
import { homeGames } from '@/content/home-games';

export interface GameDetailItem extends GameItem {
  logo: string;
  logoAlt: string;
  tileBg: string;
  /** Lead-form game id (matches home-games.ts). */
  leadId: string;
  /** Previous brand name, shown once on the game page for search continuity. */
  formerly?: string;
  /** Old URL slug that 301-redirects to the current slug. */
  legacySlug?: string;
  primaryKeyword: string;
  secondaryKeywords: string[];
  seoTitle: string;
  metaDescription: string;
  /** Page H1 (contains the primary keyword). */
  h1: string;
  /** Keyword-led intro shown directly under the H1. */
  intro: string;
  /** H2 for the about section. */
  aboutHeading: string;
  aboutParagraphs: string[];
}

interface GameInput {
  slug: string;
  title: string;
  logoFile: string;
  formerly?: string;
  legacySlug?: string;
  primaryKeyword: string;
  secondaryKeywords: string[];
  seoTitle: string;
  metaDescription: string;
  h1: string;
  description: string;
  intro: string;
  aboutHeading: string;
  about: string;
}

function game(input: GameInput): GameDetailItem {
  const { logoFile, about, ...rest } = input;
  const home = homeGames.find((h) => h.pageSlug === input.slug);
  return {
    ...rest,
    tileBg: home?.tileBg ?? '#f7f7f7',
    leadId: home?.id ?? input.slug,
    logo: `/games/tiles/${logoFile}.webp`,
    logoAlt: `${input.title}${input.formerly ? ` (${input.formerly})` : ''} sweepstakes game logo`,
    aboutParagraphs: [
      about,
      `${input.title} follows the same house rules as every game on 99Sweepstakes: a 100% bonus on every deposit under the 100-50 Rule, or the No Bonus Rule with up to 3x cash-outs. Review the full rules before you play.`,
    ],
  };
}

export const gamesCatalogue: GameDetailItem[] = [
  game({
    slug: 'ultra-thunder',
    h1: 'Ultra Panda (Ultra Thunder) Casino',
    legacySlug: 'ultra-panda',
    title: 'Ultra Thunder',
    formerly: 'Ultra Panda',
    logoFile: 'ultra-thunder',
    primaryKeyword: 'ultra thunder casino',
    secondaryKeywords: ['ultra panda login', 'ultra panda 777', 'ultra panda club', 'ultra panda download', 'ultra panda online'],
    seoTitle: 'Ultra Panda (Ultra Thunder) Login | 99Sweepstakes',
    metaDescription:
      'Ultra Thunder casino, formerly Ultra Panda 777: get your Ultra Panda login from our team, play fish games and slots, and a 100% first deposit bonus.',
    description: 'Play Ultra Thunder on 99Sweepstakes: fish games and slots in one bright lobby.',
    intro:
      'Ultra Thunder casino, also called Ultra Panda, is the new name of the game formerly known as Ultra Panda, known to many players as Ultra Panda 777 or the Ultra Panda club. The game library you know is still here: fish shooting games and slot titles in one lobby. Request your login through 99Sweepstakes, top up from $10 and play under one simple set of house rules.',
    aboutHeading: 'How the Ultra Panda login works now',
    about:
      'Ultra Thunder is a popular sweepstakes platform packed with fish shooting games and slot titles. If you previously searched for an Ultra Panda login, the same 99Sweepstakes support team can set up your Ultra Thunder account.',
  }),
  game({
    slug: 'vegas-sweeps',
    h1: 'Vegas Sweeps',
    title: 'Vegas Sweeps',
    logoFile: 'vegas-sweeps',
    primaryKeyword: 'vegas sweeps',
    secondaryKeywords: [],
    seoTitle: 'Vegas Sweeps Online – Slots & Fish Games | 99Sweepstakes',
    metaDescription:
      'Vegas Sweeps brings classic Las Vegas-style slots and fish games online. Play on 99Sweepstakes with a 100% first deposit bonus. Start now.',
    description:
      'Play Vegas Sweeps on 99Sweepstakes: classic Las Vegas-style slots and fish games.',
    intro:
      'Vegas Sweeps brings a classic Las Vegas feel to sweepstakes gaming, with a broad mix of slots and fish games you can play online. Pick it from the 99Sweepstakes lobby, get your login from our team and play under the same clear house rules as every other game.',
    aboutHeading: 'Play Vegas Sweeps online',
    about:
      'Vegas Sweeps is built around Vegas-style sweepstakes slots and fish tables, with a lobby that is easy to find your way around on both phone and desktop.',
  }),
  game({
    slug: 'orion-stars',
    h1: 'Play Orion Stars Online',
    title: 'Orion Stars',
    logoFile: 'orion-stars',
    primaryKeyword: 'orion stars play online',
    secondaryKeywords: ['orion stars 777', 'play orion stars online no download'],
    seoTitle: 'Play Orion Stars Online – Orion Stars 777 | 99Sweepstakes',
    metaDescription:
      'Play Orion Stars online on 99Sweepstakes: our team sets up your Orion Stars 777 login for its space-themed fish games, slots and arcade titles.',
    description:
      'Play Orion Stars on 99Sweepstakes: space-themed fish games, slots and arcade titles.',
    intro:
      'Want Orion Stars play online without the hassle? 99Sweepstakes sets up your Orion Stars account so you can jump straight into its space-themed fish games, slots and arcade titles. Deposit from $10 and every deposit follows the same simple house rules.',
    aboutHeading: 'Play Orion Stars online: Orion Stars 777 fish games and slots',
    about:
      'Orion Stars is a space-themed sweepstakes platform known for its fish games, slots and arcade-style titles.',
  }),
  game({
    slug: 'milky-way',
    h1: 'Milky Way Casino',
    title: 'Milky Way',
    logoFile: 'milky-way',
    primaryKeyword: 'milky way casino',
    secondaryKeywords: ['milky way 777', 'milky way 777 apk', 'milky way 777 download', '777 milky way', 'milkyway 777', 'milkyway online'],
    seoTitle: 'Milky Way Casino – Milky Way 777 | 99Sweepstakes',
    metaDescription:
      'Milky Way casino on 99Sweepstakes: get a Milky Way 777 login through our team, play galaxy-themed slots and fish games, and a 100% first deposit bonus.',
    description: 'Play Milky Way on 99Sweepstakes: galaxy-themed sweepstakes slots and fish games.',
    intro:
      'Milky Way casino is a galaxy-themed sweepstakes platform with colourful slots and fish games. On 99Sweepstakes you can get a Milkyway 777 login from our team, deposit from $10 and play Milkyway online under one simple set of house rules.',
    aboutHeading: 'How to get a Milky Way 777 login',
    about:
      'Milky Way offers galaxy-themed sweepstakes slots and fish games with a colourful cosmic look.',
  }),
  game({
    slug: 'game-vault',
    h1: 'Game Vault Login & Online Play',
    title: 'Game Vault',
    logoFile: 'game-vault',
    primaryKeyword: 'game vault login',
    secondaryKeywords: ['game vault 999 online login', 'game vault 999 play online login', 'game vault 999 login', 'game vault 999 online'],
    seoTitle: 'Game Vault 999 Login – Play Online | 99Sweepstakes',
    metaDescription:
      'Get a Game Vault 999 login from the 99Sweepstakes team and play Game Vault online: slots, fish games, keno-style titles and a 100% first deposit bonus.',
    description:
      'Play Game Vault on 99Sweepstakes: a large library of sweepstakes slots and fish games.',
    intro:
      'Looking for a Game Vault login? 99Sweepstakes can set up your account so you can play Game Vault online, with its large library of slots, fish games and keno-style titles. Deposit from $10 and every game follows the same clear house rules.',
    aboutHeading: 'How the Game Vault 999 login works',
    about:
      'Game Vault is a well-known sweepstakes platform with a large library of slots, fish games and keno-style titles.',
  }),
  game({
    slug: 'game-room',
    h1: 'Game Room Online',
    title: 'Game Room',
    logoFile: 'game-room',
    primaryKeyword: 'game room online',
    secondaryKeywords: [],
    seoTitle: 'Game Room Online – Sweepstakes Slots | 99Sweepstakes',
    metaDescription:
      'Game Room Online delivers casino-style sweepstakes slots and fish games. Play on 99Sweepstakes with a 100% first deposit bonus. Get started.',
    description:
      'Play Game Room Online on 99Sweepstakes: casino-style sweepstakes slots and fish games.',
    intro:
      'Game Room online delivers casino-style sweepstakes slots and fish games in a gold, Vegas-inspired lobby. Choose Game Room on 99Sweepstakes, get your login from our team and play under the same simple house rules as every game we offer.',
    aboutHeading: 'Game Room sweepstakes slots',
    about:
      'Game Room Online delivers casino-style sweepstakes slots and fish games in a gold, Vegas-inspired lobby.',
  }),
  game({
    slug: 'juwa',
    h1: 'Juwa Login & Online Play',
    title: 'Juwa',
    logoFile: 'juwa',
    primaryKeyword: 'juwa login',
    secondaryKeywords: ['juwa 777 download'],
    seoTitle: 'Juwa Login – Play Juwa 777 Online | 99Sweepstakes',
    metaDescription:
      'Get your Juwa login on 99Sweepstakes: our team sets up your Juwa 777 account and tells you how to access the game, no unofficial download needed. From $10.',
    description:
      'Play Juwa on 99Sweepstakes: the classic "Fabulous Juwa City" sweepstakes slots and fish games.',
    intro:
      'Need a Juwa login? 99Sweepstakes sets up your account for Juwa, the original "Fabulous Juwa City" platform and a long-time favourite for sweepstakes slots and fish games. Players searching for a Juwa 777 download can ask our team for the current way to access the game, then deposit from $10 and play.',
    aboutHeading: 'Juwa login and Juwa 777 access',
    about:
      'Juwa, the original "Fabulous Juwa City" platform, is a long-time favourite for sweepstakes slots and fish games.',
  }),
  game({
    slug: 'juwa2',
    h1: 'Juwa 2.0: Juwa APK & Online Play',
    title: 'Juwa 2.0',
    logoFile: 'juwa-2',
    primaryKeyword: 'juwa apk',
    secondaryKeywords: [],
    seoTitle: 'Juwa APK – Play Juwa 2.0 Online | 99Sweepstakes',
    metaDescription:
      'Looking for the Juwa APK? Get Juwa 2.0 app access on 99Sweepstakes: our team sets up your login and app instructions. Refreshed slots and fish games.',
    description:
      'Play Juwa 2.0 on 99Sweepstakes: the refreshed Juwa platform with updated slots and fish games.',
    intro:
      'Searching for the Juwa APK? Juwa 2.0 is the refreshed version of Juwa, with an updated lobby and a new lineup of slots and fish games. Our team can set up your Juwa 2.0 login and tell you how to access the app, so you can deposit from $10 and start playing.',
    aboutHeading: 'Juwa APK and the Juwa 2.0 app',
    about:
      'Juwa 2.0 is the refreshed version of Juwa, with an updated lobby and a new lineup of slots and fish games.',
  }),
  game({
    slug: 'dragon-fury',
    h1: 'V-Blink (Dragon Fury) Online',
    legacySlug: 'v-blink',
    title: 'Dragon Fury',
    formerly: 'V-Blink',
    logoFile: 'dragon-fury',
    primaryKeyword: 'dragon fury login',
    secondaryKeywords: ['dragon fury 777', 'dragon fury online', 'vblink 777 login', 'vblink login', 'vblink 777'],
    seoTitle: 'Dragon Fury & VBlink 777 Login – Online | 99Sweepstakes',
    metaDescription:
      'Dragon Fury is the new name of VBlink 777. Get your Dragon Fury login from the 99Sweepstakes team, deposit from $10 and play fast slots and fish games.',
    description:
      'Play Dragon Fury on 99Sweepstakes: fast, colourful sweepstakes slots and fish games.',
    intro:
      'Dragon Fury online is the new name of the game formerly called V-Blink (also called VBlink), the fast, colourful sweepstakes platform many players knew as VBlink 777 online. The slots and fish games are still here. Get your Dragon Fury login from 99Sweepstakes, deposit from $10 and play under our simple house rules.',
    aboutHeading: 'How the Dragon Fury login works (formerly VBlink)',
    about:
      'Dragon Fury is a fast, colourful sweepstakes platform featuring slots and fish games. If you used to search for a VBlink777 login, our support team can set up your Dragon Fury account instead.',
  }),
  game({
    slug: 'royal-treasure',
    h1: 'Golden Treasure (Royal Treasure 777)',
    legacySlug: 'golden-treasure',
    title: 'Royal Treasure',
    formerly: 'Golden Treasure',
    logoFile: 'royal-treasure',
    primaryKeyword: 'royal treasure 777',
    secondaryKeywords: ['royal treasure 777 login', 'royal treasure online', 'royal treasure login', 'golden treasure 777', 'royal treasure 777 download'],
    seoTitle: 'Royal Treasure 777 Login – Play Online | 99Sweepstakes',
    metaDescription:
      'Royal Treasure 777, formerly Golden Treasure: get a login from our team, play Royal Treasure online slots and fish games, plus a 100% first deposit bonus.',
    description:
      'Play Royal Treasure on 99Sweepstakes: treasure-themed sweepstakes slots and fish games.',
    intro:
      'Royal Treasure 777, also called Golden Treasure, is the new name of the game formerly known as Golden Treasure 777, the treasure-themed sweepstakes platform with a mix of slots and fish games. Players looking for a Royal Treasure 777 download can ask our team for the current way to access the game, then deposit from $10 and play.',
    aboutHeading: 'How the Royal Treasure 777 login works',
    about:
      'Royal Treasure is a treasure-themed sweepstakes platform with a mix of slots and fish games.',
  }),
  game({
    slug: 'estar',
    h1: 'E-Game (Estar 777)',
    legacySlug: 'e-game',
    title: 'Estar',
    formerly: 'E-Game',
    logoFile: 'estar',
    primaryKeyword: 'estar 777',
    secondaryKeywords: ['estar 777 login', 'estar online', 'estar login', 'e-game', 'egame'],
    seoTitle: 'Estar 777 Login – Play Estar Online | 99Sweepstakes',
    metaDescription:
      'Estar 777, formerly E-Game: get your Estar login from our team and play Estar online slots and fish games, with a 100% bonus on your first deposit.',
    description: 'Play Estar on 99Sweepstakes: a sweepstakes lineup of slots and fish games.',
    intro:
      'Estar 777 is the new name of the game formerly called E-Game (also called EGame), a sweepstakes lineup of slots and fish games with a sleek gold-and-black style. Play Estar online through 99Sweepstakes: get your login from our team, deposit from $10 and follow one simple set of house rules.',
    aboutHeading: 'How the Estar 777 login works',
    about:
      'Estar offers a sweepstakes lineup of slots and fish games with a sleek gold-and-black style.',
  }),
  game({
    slug: 'cash-machine',
    h1: 'Cash Machine 777',
    title: 'Cash Machine',
    logoFile: 'cash-machine',
    primaryKeyword: 'cash machine 777',
    secondaryKeywords: [],
    seoTitle: 'Cash Machine 777 – Play Cash Machine Online | 99Sweepstakes',
    metaDescription:
      'Cash Machine 777 on 99Sweepstakes: neon-lit sweepstakes slots and arcade games online. Claim a 100% first deposit bonus and play now.',
    description:
      'Play Cash Machine on 99Sweepstakes: neon-lit sweepstakes slots with a cash-themed twist.',
    intro:
      'Cash Machine 777 is a neon-lit sweepstakes platform with cash-themed slots and arcade games. Play Cash Machine online through 99Sweepstakes: our team sets up your login, you deposit from $10, and the same clear house rules apply as on every other game.',
    aboutHeading: 'Cash Machine slots online',
    about:
      'Cash Machine is a neon-lit sweepstakes platform with cash-themed slots and arcade games.',
  }),
  game({
    slug: 'fire-kirin',
    h1: 'Fire Kirin: Play Online',
    title: 'Fire Kirin',
    logoFile: 'fire-kirin',
    primaryKeyword: 'fire kirin play online',
    secondaryKeywords: ['fire kirin 777 login', 'fire kirin 777', 'fire kirin 777 online', 'fire kirin online fish game', 'fire kirin online', 'play fire kirin online', 'fire kirin casino'],
    seoTitle: 'Fire Kirin Play Online – 777 Login | 99Sweepstakes',
    metaDescription:
      'Fire Kirin play online on 99Sweepstakes: get a Fire Kirin 777 login through our team, play fish table games plus slots, and a 100% first deposit bonus.',
    description:
      'Play Fire Kirin on 99Sweepstakes: the well-known fish table game platform, plus slots.',
    intro:
      'Fire Kirin play online is easy on 99Sweepstakes. Fire Kirin is one of the best-known fish table game platforms, with shooting-style fish games alongside slots. Our team sets up your Fire Kirin online account, you deposit from $10, and you play under one simple set of house rules.',
    aboutHeading: 'How the Fire Kirin 777 login works',
    about:
      'Fire Kirin is one of the best-known fish table game platforms, offering shooting-style fish games alongside slots. Fans of the Fire Kirin casino experience get the same games with clear bonus and cash-out rules.',
  }),
];

export const GAME_COUNT = gamesCatalogue.length;

/** Old slug -> current slug for renamed games (used by next.config redirects). */
export const legacyGameSlugs: Array<[string, string]> = gamesCatalogue
  .filter((g) => g.legacySlug)
  .map((g) => [g.legacySlug as string, g.slug]);
