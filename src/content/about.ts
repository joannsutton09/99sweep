/**
 * 99sweepstakes.com - About page (brand entity) copy.
 * Facts only from content already on the site (rules, games, support, FAQs).
 */

import type { FaqItem } from '@/content/faqs';

export const aboutIntro = {
  eyebrow: 'ABOUT US',
  h1: 'About 99Sweepstakes',
  lead: '99Sweepstakes is the official website at 99sweepstakes.com for playing popular sweepstakes games online. Players also call us 99 Sweepstakes or 99 Sweeps. We set up your game account, apply one clear set of house rules to every game and keep support open 24/7.',
};

export const aboutOffers = [
  {
    title: 'Popular sweepstakes games',
    text: 'Fire Kirin, Juwa, Juwa 2.0, Orion Stars, Milky Way, Game Vault, Game Room, Vegas Sweeps, Cash Machine, Dragon Fury, Ultra Thunder, Royal Treasure and Estar.',
    href: '/games',
    linkLabel: 'Browse all 99Sweepstakes games',
  },
  {
    title: 'Bonuses and house rules',
    text: 'A 100% bonus on your first deposit from $10, the 100-50 Rule, the No Bonus Rule with up to 3x cash-outs and clear redemption limits.',
    href: '/rules',
    linkLabel: 'Read the game rules',
  },
  {
    title: 'Free spins and free plays',
    text: 'See how free spins, free plays and bonuses work. Free plays, jackpots and free spins won inside a game redeem at 10%.',
    href: '/free-spin',
    linkLabel: 'How free spins work',
  },
  {
    title: 'Refer & Earn',
    text: 'Invite a friend: when they deposit $10 you earn $10, and they get a 100% first deposit bonus. Creators can also join our affiliate program.',
    href: '/affiliates',
    linkLabel: 'See the affiliate program',
  },
  {
    title: 'Player guides',
    text: 'Plain-English guides to what a sweepstakes casino is and how fish table games work, plus platform guides for Fire Kirin, Juwa, Game Vault and Ultra Thunder.',
    href: '/guides',
    linkLabel: 'Read our player guides',
  },
  {
    title: 'Blog',
    text: 'A step-by-step start guide, how redemptions work, tips for managing your balance and what RTP does and does not tell you.',
    href: '/blog',
    linkLabel: 'Read the 99Sweepstakes blog',
  },
];

export const aboutContact = {
  email: 'support@99sweepstakes.com',
  affiliatesEmail: 'affiliates@99sweepstakes.com',
  website: 'https://99sweepstakes.com/',
};

export const aboutFaqs: FaqItem[] = [
  {
    id: 'what-is',
    question: 'What is 99Sweepstakes?',
    answer:
      '99Sweepstakes is a website where you can play popular sweepstakes games online, such as Fire Kirin, Juwa, Orion Stars and Milky Way. Our team sets up your game account and every game follows the same house rules.',
  },
  {
    id: 'official-site',
    question: 'What is the official 99Sweepstakes website?',
    answer:
      'The official website is 99sweepstakes.com. The names 99 Sweepstakes and 99 Sweeps refer to the same brand and the same site.',
  },
  {
    id: 'games',
    question: 'Which games can I play on 99Sweepstakes?',
    answer:
      'You can play Fire Kirin, Juwa, Juwa 2.0, Orion Stars, Milky Way, Game Vault, Game Room, Vegas Sweeps, Cash Machine, Dragon Fury (formerly VBlink), Ultra Thunder (formerly Ultra Panda), Royal Treasure (formerly Golden Treasure) and Estar (formerly EGame).',
  },
  {
    id: 'bonus',
    question: 'What bonus does 99Sweepstakes give new players?',
    answer:
      'New players get a 100% bonus on their first deposit. The minimum deposit is $10, and the full bonus and cash-out terms are on the game rules page.',
  },
  {
    id: 'contact',
    question: 'How do I contact 99Sweepstakes?',
    answer:
      'Email our support team at support@99sweepstakes.com. Support is available 24/7 for account, bonus and technical questions.',
  },
];
