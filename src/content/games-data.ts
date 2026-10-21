/**
 * 99sweepstakes.com - Game catalogue
 * Exactly 13 games, one per client-supplied logo (public/games/<slug>.webp).
 * All games share the same house rules (see src/content/rules.ts).
 */

import { GameItem } from '@/components/game/game-card';

export interface GameDetailItem extends GameItem {
  logo: string;
  logoAlt: string;
  aboutParagraphs: string[];
}

function game(slug: string, title: string, description: string, about: string): GameDetailItem {
  return {
    slug,
    title,
    logo: `/games/${slug}.webp`,
    logoAlt: `${title} logo`,
    description,
    aboutParagraphs: [
      about,
      `${title} follows the same house rules as every game on 99sweepstakes: a 100% bonus on every deposit under the 100-50 Rule, or the No Bonus Rule with up to 3x cash-outs. Review the full rules before you play.`,
    ],
  };
}

export const gamesCatalogue: GameDetailItem[] = [
  game(
    'ultra-panda',
    'Ultra Panda',
    'Play Ultra Panda on 99sweepstakes: fish games and slots with a playful panda theme.',
    'Ultra Panda is a popular sweepstakes platform packed with fish shooting games and slot titles, wrapped in a bright, playful panda theme.',
  ),
  game(
    'vegas-sweeps',
    'Vegas Sweeps',
    'Play Vegas Sweeps on 99sweepstakes: classic Las Vegas-style slots and fish games.',
    'Vegas Sweeps brings a classic Las Vegas feel to sweepstakes gaming with a broad mix of slots and fish games.',
  ),
  game(
    'orion-stars',
    'Orion Stars',
    'Play Orion Stars on 99sweepstakes: space-themed fish games, slots and arcade titles.',
    'Orion Stars is a space-themed sweepstakes platform known for its fish games, slots and arcade-style titles.',
  ),
  game(
    'milky-way',
    'Milky Way',
    'Play Milky Way on 99sweepstakes: galaxy-themed sweepstakes slots and fish games.',
    'Milky Way offers galaxy-themed sweepstakes slots and fish games with a colorful cosmic look.',
  ),
  game(
    'game-vault',
    'Game Vault',
    'Play Game Vault on 99sweepstakes: a large library of sweepstakes slots and fish games.',
    'Game Vault is a well-known sweepstakes platform with a large library of slots, fish games and keno-style titles.',
  ),
  game(
    'game-room',
    'Game Room',
    'Play Game Room Online on 99sweepstakes: casino-style sweepstakes slots and fish games.',
    'Game Room Online delivers casino-style sweepstakes slots and fish games in a gold, Vegas-inspired lobby.',
  ),
  game(
    'juwa',
    'Juwa',
    'Play Juwa on 99sweepstakes: the classic "Fabulous Juwa City" sweepstakes slots and fish games.',
    'Juwa, the original "Fabulous Juwa City" platform, is a long-time favorite for sweepstakes slots and fish games.',
  ),
  game(
    'juwa2',
    'Juwa 2.0',
    'Play Juwa 2.0 on 99sweepstakes: the refreshed Juwa platform with updated slots and fish games.',
    'Juwa 2.0 is the refreshed version of Juwa, with an updated lobby and a new lineup of slots and fish games.',
  ),
  game(
    'v-blink',
    'V-Blink',
    'Play V-Blink on 99sweepstakes: fast, colorful sweepstakes slots and fish games.',
    'V-Blink (VBlink) is a fast, colorful sweepstakes platform featuring slots and fish games.',
  ),
  game(
    'golden-treasure',
    'Golden Treasure',
    'Play Golden Treasure on 99sweepstakes: treasure-themed sweepstakes slots and fish games.',
    'Golden Treasure is a treasure-themed sweepstakes platform with a mix of slots and fish games.',
  ),
  game(
    'e-game',
    'E-Game',
    'Play E-Game on 99sweepstakes: a sweepstakes lineup of slots and fish games.',
    'E-Game offers a sweepstakes lineup of slots and fish games with a sleek gold-and-black style.',
  ),
  game(
    'cash-machine',
    'Cash Machine',
    'Play Cash Machine on 99sweepstakes: neon-lit sweepstakes slots with a cash-themed twist.',
    'Cash Machine is a neon-lit sweepstakes platform with cash-themed slots and arcade games.',
  ),
  game(
    'fire-kirin',
    'Fire Kirin',
    'Play Fire Kirin on 99sweepstakes: the well-known fish table game platform, plus slots.',
    'Fire Kirin is one of the best-known fish table game platforms, offering shooting-style fish games alongside slots.',
  ),
];

export const GAME_COUNT = gamesCatalogue.length;
