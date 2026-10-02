/**
 * 99sweepstakes.com - Initial 12 Games Seed Data
 * Verbatim from Appendix B of docs/BUILD_GUIDE.md
 */

import { GameItem } from '@/components/game/game-card';

export const gamesCatalogue: GameItem[] = [
  {
    slug: 'juwa-2-0',
    title: 'Juwa 2.0',
    genre: 'Slots',
    badge: 'HOT',
    rtp: '98.4%', // Note: Detail page states 96.5%, flagged for PM confirmation
    rating: 4.8,
    description:
      'The premier sweepstakes legend. Experience wallet transfers, rapid fire play, and automated password reset support directly in-game.',
  },
  {
    slug: 'milky-ways',
    title: 'Milky Ways',
    genre: 'Slots',
    badge: 'NEW',
    rtp: '97.8%',
    rating: 4.7,
    description:
      'Journey into absolute outer space with cosmic multipliers and galactic free spins.',
  },
  {
    slug: 'orion-stars',
    title: 'Orion Stars',
    genre: 'Slots',
    badge: undefined,
    rtp: '98.1%',
    rating: 4.9,
    description:
      'Become a glowing celestial star in instant crypto rewards and progressive payouts.',
  },
  {
    slug: 'vegas-sweeps',
    title: 'Vegas Sweeps',
    genre: 'Slots',
    badge: 'HOT',
    rtp: '96.9%',
    rating: 4.6,
    description: 'Vibrant high-stakes Las Vegas vibe straight to your digital wallet.',
  },
  {
    slug: 'game-vault',
    title: 'Game Vault',
    genre: 'Jackpot',
    badge: 'NEW',
    rtp: '98.5%',
    rating: 4.8,
    description: 'Unlock massive community jackpots with high volatility multipliers.',
  },
  {
    slug: 'ultra-panda',
    title: 'Ultra Panda',
    genre: 'Table',
    badge: 'FEATURED',
    rtp: '97.5%',
    rating: 4.7,
    description: 'Classic arcade-style table adventure with rapid multipliers and bonuses.',
  },
  {
    slug: 'vblink',
    title: 'VBlink',
    genre: 'Slots',
    badge: 'HOT',
    rtp: '96.4%',
    rating: 4.5,
    description: 'Flash-speed reels with dynamic wild triggers and instant coin drops.',
  },
  {
    slug: 'golden-treasure',
    title: 'Golden Treasure',
    genre: 'Jackpot',
    badge: 'POPULAR',
    rtp: '98.2%',
    rating: 4.9,
    description: 'Hunt for golden chests holding progressive jackpots up to $18,500.',
  },
  {
    slug: 'fire-kirin',
    title: 'Fire Kirin',
    genre: 'Table',
    badge: undefined,
    rtp: '97.1%',
    rating: 4.8,
    description: 'Deep-sea and mythical creature battles delivering fast-paced multiplayer action.',
  },
  {
    slug: 'panda-master',
    title: 'Panda Master',
    genre: 'Slots',
    badge: undefined,
    rtp: '96.8%',
    rating: 4.6,
    description: 'Bamboo forest multiplier slots with cascading bonus reels.',
  },
  {
    slug: 'cash-machine',
    title: 'Cash Machine',
    genre: 'Slots',
    badge: 'NEW',
    rtp: '95.9%',
    rating: 4.4,
    description: 'Old-school classic 3-reel mechanical machine with instant win multipliers.',
  },
  {
    slug: 'lucky-star',
    title: 'Lucky Star',
    genre: 'Slots',
    badge: undefined,
    rtp: '96.5%',
    rating: 4.7,
    description: 'Starlight arcade games with glittering bonus rounds and high multipliers.',
  },
];

export const trendingSpotlightGame = gamesCatalogue[0]; // Juwa 2.0

export const trendingMiniGames = [
  gamesCatalogue[1], // Milky Ways
  gamesCatalogue[2], // Orion Stars
  gamesCatalogue[3], // Vegas Sweeps
];

export const moreExploreGames = [
  gamesCatalogue[4], // Game Vault
  gamesCatalogue[5], // Ultra Panda
  gamesCatalogue[6], // VBlink
  gamesCatalogue[7], // Golden Treasure
];
