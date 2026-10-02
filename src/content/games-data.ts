/**
 * 99sweepstakes.com - Initial 12 Games Seed Data
 * Verbatim from Appendix B & Section 8.3 of docs/BUILD_GUIDE.md
 */

import { GameItem } from '@/components/game/game-card';

export interface GameFeature {
  title: string;
  body: string;
}

export interface GameSpec {
  label: string;
  value: string;
}

export interface GameDetailItem extends GameItem {
  provider: string;
  volatility: string;
  maxWinRatio: string;
  minBetSc: number;
  maxBetSc: number;
  detailRtp?: string; // Flagged: 96.5% in detail vs 98.4% in catalogue
  aboutParagraphs: string[];
  features: GameFeature[];
  specs: GameSpec[];
  similarSlugs: string[];
}

export const gamesCatalogue: GameDetailItem[] = [
  {
    slug: 'juwa-2-0',
    title: 'Juwa 2.0',
    genre: 'Slots',
    badge: 'HOT',
    rtp: '98.4%', // Note: Detail page states 96.5%, flagged for PM confirmation
    detailRtp: '96.5%', // // TODO(PM): RTP mismatch between catalogue (98.4%) and detail (96.5%)
    rating: 4.8,
    provider: 'Juwa Play Games',
    volatility: 'Medium-High',
    maxWinRatio: '15,000x stake',
    minBetSc: 0.1,
    maxBetSc: 100.0,
    description:
      'The premier sweepstakes legend. Take your spins underwater to explore rapid-fire gameplay, wallet transfer support, and automatic secure resets.',
    aboutParagraphs: [
      'Juwa 2.0 brings back the ultimate arcade-style sweepstakes game with completely overhauled mechanics and crisp modern graphics. Featuring optimized under-the-sea aesthetics, players will spin alongside animated marine life looking for hidden oyster multipliers and massive treasure chests. The game introduces a revamped bonus system that rewards consistent play with escalating multiplier tiers, making every session more rewarding than the last. Whether you\'re a casual player or a high-stakes enthusiast, Juwa 2.0 adapts to your style with adjustable bet levels ranging from 0.10 to 100.00 Sweeps Coins per spin.',
      'With integrated wallet transfers, Juwa 2.0 makes game currency flow instantly between players and platform balances, leaving absolutely zero lag time during high jackpot volatility hours. The game engine runs on provably fair RNG technology certified by independent auditors, ensuring every spin outcome is completely transparent and verifiable. Players can track their complete spin history, review payout percentages in real time, and access detailed session analytics directly from the game interface.',
      'Juwa 2.0 supports multiple platforms including desktop browsers, Android, and iOS, with seamless cross-device synchronization so you never lose your progress. The underwater-themed soundtrack and ambient ocean effects create an immersive gaming atmosphere that sets Juwa apart from standard sweepstakes titles. New players receive a welcome bonus of 5 free Sweeps Coins and 500 Gold Coins upon their first deposit, giving everyone a head start on exploring the deep-sea treasure experience.',
    ],
    features: [
      {
        title: 'Free Spins Bonus',
        body: 'Unlock up to 25 free spins by landing 3 or more Scatter shells anywhere on the screen. During free spins, all wild multipliers are doubled, and re-triggers can extend your bonus round up to a maximum of 100 free spins. The free spin feature activates at any bet level, giving all players equal access to bonus rounds.',
      },
      {
        title: 'Multiplier Wilds',
        body: 'Wild starfish symbols can multiply your active payline rewards up to 10x. Stacked wilds appear on reels 2, 3, and 4 during both base game and bonus rounds. When multiple wilds land on the same payline, their multipliers combine for potentially massive payouts that can reach up to 500x your original stake.',
      },
      {
        title: 'Progressive Jackpot',
        body: 'A community pool jackpot that has historically paid up to $18,500.00 instantly. The progressive jackpot grows with every spin placed across all Juwa 2.0 players on the platform. Jackpot seeds reset at $1,000.00 after each hit, and the current jackpot amount is displayed in real time at the top of the game screen.',
      },
      {
        title: 'Auto-Play Mode',
        body: 'Sit back and let the oceanic rhythm spin for you automatically with custom caps. Set your preferred bet amount, number of auto-spins (up to 500), and optional stop conditions like loss limits or single win thresholds. Auto-play pauses automatically when a bonus round triggers so you never miss the action.',
      },
    ],
    specs: [
      { label: 'Provider', value: 'Juwa Play Games' },
      { label: 'RTP', value: '96.5%' },
      { label: 'Volatility', value: 'Medium-High' },
      { label: 'Max Win Ratio', value: '15,000x stake' },
      { label: 'Min Bet Equivalent', value: '0.10 Sweeps Coins' },
      { label: 'Max Bet Equivalent', value: '100.00 Sweeps Coins' },
    ],
    similarSlugs: ['milky-ways', 'orion-stars', 'vegas-sweeps', 'golden-treasure'],
  },
  {
    slug: 'milky-ways',
    title: 'Milky Ways',
    genre: 'Slots',
    badge: 'NEW',
    rtp: '97.8%',
    detailRtp: '97.8%',
    rating: 4.7,
    provider: 'Cosmic Studios',
    volatility: 'High',
    maxWinRatio: '10,000x stake',
    minBetSc: 0.2,
    maxBetSc: 50.0,
    description:
      'Journey into absolute outer space with cosmic multipliers and galactic free spins.',
    aboutParagraphs: [
      '// TODO(PM): content pending - Milky Ways detailed description paragraph 1.',
      '// TODO(PM): content pending - Milky Ways detailed description paragraph 2.',
      '// TODO(PM): content pending - Milky Ways detailed description paragraph 3.',
    ],
    features: [
      {
        title: 'Cosmic Free Spins',
        body: '// TODO(PM): content pending - Milky Ways free spin bonus description.',
      },
      {
        title: 'Galactic Multipliers',
        body: '// TODO(PM): content pending - Milky Ways multiplier wilds description.',
      },
    ],
    specs: [
      { label: 'Provider', value: 'Cosmic Studios' },
      { label: 'RTP', value: '97.8%' },
      { label: 'Volatility', value: 'High' },
      { label: 'Max Win Ratio', value: '10,000x stake' },
      { label: 'Min Bet Equivalent', value: '0.20 Sweeps Coins' },
      { label: 'Max Bet Equivalent', value: '50.00 Sweeps Coins' },
    ],
    similarSlugs: ['juwa-2-0', 'orion-stars', 'vegas-sweeps', 'golden-treasure'],
  },
  {
    slug: 'orion-stars',
    title: 'Orion Stars',
    genre: 'Slots',
    badge: undefined,
    rtp: '98.1%',
    detailRtp: '98.1%',
    rating: 4.9,
    provider: 'Orion Play',
    volatility: 'Medium',
    maxWinRatio: '12,000x stake',
    minBetSc: 0.1,
    maxBetSc: 100.0,
    description:
      'Become a glowing celestial star in instant crypto rewards and progressive payouts.',
    aboutParagraphs: [
      '// TODO(PM): content pending - Orion Stars detailed description paragraph 1.',
      '// TODO(PM): content pending - Orion Stars detailed description paragraph 2.',
      '// TODO(PM): content pending - Orion Stars detailed description paragraph 3.',
    ],
    features: [
      {
        title: 'Starlight Wilds',
        body: '// TODO(PM): content pending - Orion Stars wild symbol description.',
      },
      {
        title: 'Constellation Jackpot',
        body: '// TODO(PM): content pending - Orion Stars progressive jackpot description.',
      },
    ],
    specs: [
      { label: 'Provider', value: 'Orion Play' },
      { label: 'RTP', value: '98.1%' },
      { label: 'Volatility', value: 'Medium' },
      { label: 'Max Win Ratio', value: '12,000x stake' },
      { label: 'Min Bet Equivalent', value: '0.10 Sweeps Coins' },
      { label: 'Max Bet Equivalent', value: '100.00 Sweeps Coins' },
    ],
    similarSlugs: ['juwa-2-0', 'milky-ways', 'vegas-sweeps', 'lucky-star'],
  },
  {
    slug: 'vegas-sweeps',
    title: 'Vegas Sweeps',
    genre: 'Slots',
    badge: 'HOT',
    rtp: '96.9%',
    detailRtp: '96.9%',
    rating: 4.6,
    provider: 'Vegas Engine',
    volatility: 'High',
    maxWinRatio: '20,000x stake',
    minBetSc: 0.25,
    maxBetSc: 100.0,
    description: 'Vibrant high-stakes Las Vegas vibe straight to your digital wallet.',
    aboutParagraphs: [
      '// TODO(PM): content pending - Vegas Sweeps detailed description paragraph 1.',
      '// TODO(PM): content pending - Vegas Sweeps detailed description paragraph 2.',
      '// TODO(PM): content pending - Vegas Sweeps detailed description paragraph 3.',
    ],
    features: [
      {
        title: 'Neon Bonus Wheel',
        body: '// TODO(PM): content pending - Vegas Sweeps bonus wheel description.',
      },
    ],
    specs: [
      { label: 'Provider', value: 'Vegas Engine' },
      { label: 'RTP', value: '96.9%' },
      { label: 'Volatility', value: 'High' },
      { label: 'Max Win Ratio', value: '20,000x stake' },
      { label: 'Min Bet Equivalent', value: '0.25 Sweeps Coins' },
      { label: 'Max Bet Equivalent', value: '100.00 Sweeps Coins' },
    ],
    similarSlugs: ['juwa-2-0', 'milky-ways', 'golden-treasure', 'vblink'],
  },
  {
    slug: 'game-vault',
    title: 'Game Vault',
    genre: 'Jackpot',
    badge: 'NEW',
    rtp: '98.5%',
    detailRtp: '98.5%',
    rating: 4.8,
    provider: 'Vault Systems',
    volatility: 'High',
    maxWinRatio: '25,000x stake',
    minBetSc: 0.1,
    maxBetSc: 150.0,
    description: 'Unlock massive community jackpots with high volatility multipliers.',
    aboutParagraphs: [
      '// TODO(PM): content pending - Game Vault detailed description paragraph 1.',
      '// TODO(PM): content pending - Game Vault detailed description paragraph 2.',
      '// TODO(PM): content pending - Game Vault detailed description paragraph 3.',
    ],
    features: [
      {
        title: 'Vault Multipliers',
        body: '// TODO(PM): content pending - Game Vault multiplier description.',
      },
    ],
    specs: [
      { label: 'Provider', value: 'Vault Systems' },
      { label: 'RTP', value: '98.5%' },
      { label: 'Volatility', value: 'High' },
      { label: 'Max Win Ratio', value: '25,000x stake' },
      { label: 'Min Bet Equivalent', value: '0.10 Sweeps Coins' },
      { label: 'Max Bet Equivalent', value: '150.00 Sweeps Coins' },
    ],
    similarSlugs: ['golden-treasure', 'juwa-2-0', 'ultra-panda', 'vblink'],
  },
  {
    slug: 'ultra-panda',
    title: 'Ultra Panda',
    genre: 'Table',
    badge: 'FEATURED',
    rtp: '97.5%',
    detailRtp: '97.5%',
    rating: 4.7,
    provider: 'Panda Games',
    volatility: 'Medium',
    maxWinRatio: '8,000x stake',
    minBetSc: 0.5,
    maxBetSc: 50.0,
    description: 'Classic arcade-style table adventure with rapid multipliers and bonuses.',
    aboutParagraphs: [
      '// TODO(PM): content pending - Ultra Panda detailed description paragraph 1.',
      '// TODO(PM): content pending - Ultra Panda detailed description paragraph 2.',
      '// TODO(PM): content pending - Ultra Panda detailed description paragraph 3.',
    ],
    features: [
      {
        title: 'Panda Multipliers',
        body: '// TODO(PM): content pending - Ultra Panda multiplier description.',
      },
    ],
    specs: [
      { label: 'Provider', value: 'Panda Games' },
      { label: 'RTP', value: '97.5%' },
      { label: 'Volatility', value: 'Medium' },
      { label: 'Max Win Ratio', value: '8,000x stake' },
      { label: 'Min Bet Equivalent', value: '0.50 Sweeps Coins' },
      { label: 'Max Bet Equivalent', value: '50.00 Sweeps Coins' },
    ],
    similarSlugs: ['fire-kirin', 'panda-master', 'juwa-2-0', 'game-vault'],
  },
  {
    slug: 'vblink',
    title: 'VBlink',
    genre: 'Slots',
    badge: 'HOT',
    rtp: '96.4%',
    detailRtp: '96.4%',
    rating: 4.5,
    provider: 'Blink Gaming',
    volatility: 'Medium-High',
    maxWinRatio: '10,000x stake',
    minBetSc: 0.1,
    maxBetSc: 100.0,
    description: 'Flash-speed reels with dynamic wild triggers and instant coin drops.',
    aboutParagraphs: [
      '// TODO(PM): content pending - VBlink detailed description paragraph 1.',
      '// TODO(PM): content pending - VBlink detailed description paragraph 2.',
      '// TODO(PM): content pending - VBlink detailed description paragraph 3.',
    ],
    features: [
      {
        title: 'Rapid Wilds',
        body: '// TODO(PM): content pending - VBlink feature description.',
      },
    ],
    specs: [
      { label: 'Provider', value: 'Blink Gaming' },
      { label: 'RTP', value: '96.4%' },
      { label: 'Volatility', value: 'Medium-High' },
      { label: 'Max Win Ratio', value: '10,000x stake' },
      { label: 'Min Bet Equivalent', value: '0.10 Sweeps Coins' },
      { label: 'Max Bet Equivalent', value: '100.00 Sweeps Coins' },
    ],
    similarSlugs: ['vegas-sweeps', 'juwa-2-0', 'game-vault', 'lucky-star'],
  },
  {
    slug: 'golden-treasure',
    title: 'Golden Treasure',
    genre: 'Jackpot',
    badge: 'POPULAR',
    rtp: '98.2%',
    detailRtp: '98.2%',
    rating: 4.9,
    provider: 'Treasure Hunt Studios',
    volatility: 'High',
    maxWinRatio: '18,500x stake',
    minBetSc: 0.2,
    maxBetSc: 100.0,
    description: 'Hunt for golden chests holding progressive jackpots up to $18,500.',
    aboutParagraphs: [
      '// TODO(PM): content pending - Golden Treasure detailed description paragraph 1.',
      '// TODO(PM): content pending - Golden Treasure detailed description paragraph 2.',
      '// TODO(PM): content pending - Golden Treasure detailed description paragraph 3.',
    ],
    features: [
      {
        title: 'Chest Pick Bonus',
        body: '// TODO(PM): content pending - Golden Treasure bonus description.',
      },
    ],
    specs: [
      { label: 'Provider', value: 'Treasure Hunt Studios' },
      { label: 'RTP', value: '98.2%' },
      { label: 'Volatility', value: 'High' },
      { label: 'Max Win Ratio', value: '18,500x stake' },
      { label: 'Min Bet Equivalent', value: '0.20 Sweeps Coins' },
      { label: 'Max Bet Equivalent', value: '100.00 Sweeps Coins' },
    ],
    similarSlugs: ['game-vault', 'juwa-2-0', 'vegas-sweeps', 'milky-ways'],
  },
  {
    slug: 'fire-kirin',
    title: 'Fire Kirin',
    genre: 'Table',
    badge: undefined,
    rtp: '97.1%',
    detailRtp: '97.1%',
    rating: 4.8,
    provider: 'Kirin Interactive',
    volatility: 'High',
    maxWinRatio: '12,000x stake',
    minBetSc: 0.1,
    maxBetSc: 100.0,
    description: 'Deep-sea and mythical creature battles delivering fast-paced multiplayer action.',
    aboutParagraphs: [
      '// TODO(PM): content pending - Fire Kirin detailed description paragraph 1.',
      '// TODO(PM): content pending - Fire Kirin detailed description paragraph 2.',
      '// TODO(PM): content pending - Fire Kirin detailed description paragraph 3.',
    ],
    features: [
      {
        title: 'Dragon Cannon Laser',
        body: '// TODO(PM): content pending - Fire Kirin laser feature description.',
      },
    ],
    specs: [
      { label: 'Provider', value: 'Kirin Interactive' },
      { label: 'RTP', value: '97.1%' },
      { label: 'Volatility', value: 'High' },
      { label: 'Max Win Ratio', value: '12,000x stake' },
      { label: 'Min Bet Equivalent', value: '0.10 Sweeps Coins' },
      { label: 'Max Bet Equivalent', value: '100.00 Sweeps Coins' },
    ],
    similarSlugs: ['ultra-panda', 'juwa-2-0', 'panda-master', 'game-vault'],
  },
  {
    slug: 'panda-master',
    title: 'Panda Master',
    genre: 'Slots',
    badge: undefined,
    rtp: '96.8%',
    detailRtp: '96.8%',
    rating: 4.6,
    provider: 'Panda Games',
    volatility: 'Medium',
    maxWinRatio: '10,000x stake',
    minBetSc: 0.1,
    maxBetSc: 80.0,
    description: 'Bamboo forest multiplier slots with cascading bonus reels.',
    aboutParagraphs: [
      '// TODO(PM): content pending - Panda Master detailed description paragraph 1.',
      '// TODO(PM): content pending - Panda Master detailed description paragraph 2.',
      '// TODO(PM): content pending - Panda Master detailed description paragraph 3.',
    ],
    features: [
      {
        title: 'Cascading Bamboo',
        body: '// TODO(PM): content pending - Panda Master feature description.',
      },
    ],
    specs: [
      { label: 'Provider', value: 'Panda Games' },
      { label: 'RTP', value: '96.8%' },
      { label: 'Volatility', value: 'Medium' },
      { label: 'Max Win Ratio', value: '10,000x stake' },
      { label: 'Min Bet Equivalent', value: '0.10 Sweeps Coins' },
      { label: 'Max Bet Equivalent', value: '80.00 Sweeps Coins' },
    ],
    similarSlugs: ['ultra-panda', 'fire-kirin', 'juwa-2-0', 'lucky-star'],
  },
  {
    slug: 'cash-machine',
    title: 'Cash Machine',
    genre: 'Slots',
    badge: 'NEW',
    rtp: '95.9%',
    detailRtp: '95.9%',
    rating: 4.5,
    provider: 'Retro Spin Works',
    volatility: 'Medium-Low',
    maxWinRatio: '5,000x stake',
    minBetSc: 0.1,
    maxBetSc: 50.0,
    description: 'Old-school classic 3-reel mechanical machine with instant win multipliers.',
    aboutParagraphs: [
      '// TODO(PM): content pending - Cash Machine detailed description paragraph 1.',
      '// TODO(PM): content pending - Cash Machine detailed description paragraph 2.',
      '// TODO(PM): content pending - Cash Machine detailed description paragraph 3.',
    ],
    features: [
      {
        title: 'Direct Multiplier Reel',
        body: '// TODO(PM): content pending - Cash Machine feature description.',
      },
    ],
    specs: [
      { label: 'Provider', value: 'Retro Spin Works' },
      { label: 'RTP', value: '95.9%' },
      { label: 'Volatility', value: 'Medium-Low' },
      { label: 'Max Win Ratio', value: '5,000x stake' },
      { label: 'Min Bet Equivalent', value: '0.10 Sweeps Coins' },
      { label: 'Max Bet Equivalent', value: '50.00 Sweeps Coins' },
    ],
    similarSlugs: ['vegas-sweeps', 'golden-treasure', 'lucky-star', 'juwa-2-0'],
  },
  {
    slug: 'lucky-star',
    title: 'Lucky Star',
    genre: 'Slots',
    badge: undefined,
    rtp: '96.5%',
    detailRtp: '96.5%',
    rating: 4.7,
    provider: 'Star Gaming',
    volatility: 'Medium',
    maxWinRatio: '10,000x stake',
    minBetSc: 0.1,
    maxBetSc: 100.0,
    description: 'Starlight arcade games with glittering bonus rounds and high multipliers.',
    aboutParagraphs: [
      '// TODO(PM): content pending - Lucky Star detailed description paragraph 1.',
      '// TODO(PM): content pending - Lucky Star detailed description paragraph 2.',
      '// TODO(PM): content pending - Lucky Star detailed description paragraph 3.',
    ],
    features: [
      {
        title: 'Star Burst Respin',
        body: '// TODO(PM): content pending - Lucky Star feature description.',
      },
    ],
    specs: [
      { label: 'Provider', value: 'Star Gaming' },
      { label: 'RTP', value: '96.5%' },
      { label: 'Volatility', value: 'Medium' },
      { label: 'Max Win Ratio', value: '10,000x stake' },
      { label: 'Min Bet Equivalent', value: '0.10 Sweeps Coins' },
      { label: 'Max Bet Equivalent', value: '100.00 Sweeps Coins' },
    ],
    similarSlugs: ['orion-stars', 'milky-ways', 'juwa-2-0', 'vblink'],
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
