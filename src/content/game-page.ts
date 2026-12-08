/**
 * Shared copy for /games/[slug] pages. Only facts already stated elsewhere on
 * the site (faqs.ts, rules.ts, home-royale steps) — no new claims.
 */
import type { FaqItem } from '@/content/faqs';

export const gameHowToSteps = (title: string) => [
  {
    title: 'Tap Play Now',
    text: `Choose ${title} and tap Play Now, or leave your WhatsApp number below.`,
  },
  {
    title: 'Get your account',
    text: `Our team sets up your ${title} login. The minimum deposit is $10.`,
  },
  {
    title: 'Claim your bonus and play',
    text: 'Get a 100% bonus on your first deposit and play by the simple house rules.',
  },
];

export const gameFaqs = (title: string): FaqItem[] => [
  {
    id: 'start',
    question: `How do I start playing ${title}?`,
    answer: `Tap Play Now or leave your WhatsApp number on this page. Our team sets up your ${title} account so you can deposit from $10 and start playing.`,
  },
  {
    id: 'bonus',
    question: `What bonus do I get on ${title}?`,
    answer:
      'You get a 100% bonus on your first deposit. The minimum deposit is $10. Every deposit can also receive a 100% bonus under the 100-50 Rule.',
  },
  {
    id: 'redeem',
    question: `How do redemptions work on ${title}?`,
    answer:
      'Each redemption request requires a minimum $10 deposit and at least 20–25 minutes of gameplay. Back-to-back redemptions are not allowed. If you reach the maximum redemption limit, your next redemption is allowed after 24 hours.',
  },
  {
    id: 'rules',
    question: `Does ${title} have different rules from other games?`,
    answer: `No. ${title} follows the same house rules as every game on 99Sweepstakes. Read the full game rules before you play.`,
  },
];

/**
 * Guides block for game pages that still use the shared template (no entry in
 * game-extras.ts). Pages with their own copy set `guides` in game-extras.ts.
 * Fish-table guide only where the game lists fish games; the rename guide only for
 * renamed games (it covers the other renamed games and their redirects).
 */
export const templateGameGuides: Record<string, string[]> = {
  'vegas-sweeps': ['how-fish-table-games-work', 'what-is-a-sweepstakes-casino'],
  'game-room': ['how-fish-table-games-work', 'what-is-a-sweepstakes-casino'],
  'royal-treasure': [
    'ultra-panda-now-ultra-thunder',
    'how-fish-table-games-work',
    'what-is-a-sweepstakes-casino',
  ],
  estar: [
    'ultra-panda-now-ultra-thunder',
    'how-fish-table-games-work',
    'what-is-a-sweepstakes-casino',
  ],
  'cash-machine': ['what-is-a-sweepstakes-casino'],
};
