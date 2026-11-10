/**
 * Optional unique copy for individual game pages, so each /games/<slug> page can be
 * written on its own instead of sharing the template. Rules for this copy: only facts
 * already stated on the site (/rules, game catalogue, FAQs), no invented numbers,
 * no payout claims. Games without an entry use the shared template.
 *
 * Inline links use [text](/path) and are rendered by <GuideText />.
 */
import type { FaqItem } from '@/content/faqs';

export interface GameExtras {
  /** Replaces the catalogue intro under the H1. */
  intro?: string;
  steps?: Array<{ title: string; text: string }>;
  /** Replaces the about card body. */
  sections?: Array<{ heading: string; paragraphs: string[] }>;
  faqs?: FaqItem[];
  /** Guide slugs shown as "Guides for ..." on the page. */
  guides?: string[];
}

export const gameExtras: Record<string, GameExtras> = {
  'fire-kirin': {
    intro:
      'Fire Kirin is a fish table game platform: you aim, fire and catch fish on screen, with slots in the same lobby. On 99sweepstakes our team sets up your Fire Kirin login, you deposit from $10 and you play under the same published house rules as every other game on the site.',
    steps: [
      {
        title: 'Ask for your login',
        text: 'Tap Play Now on this page or leave your WhatsApp number. That starts your Fire Kirin set-up.',
      },
      {
        title: 'Confirm your first deposit',
        text: 'Our team tells you how to add funds. The minimum deposit is $10 and a 100% bonus applies on your first deposit.',
      },
      {
        title: 'Learn the fish table, then play',
        text: 'Start with small shots, watch your balance and keep the redemption rules in mind.',
      },
    ],
    sections: [
      {
        heading: 'What Fire Kirin is',
        paragraphs: [
          'Fire Kirin is one of the best-known fish table game platforms. Its lobby pairs shooting-style fish games with slots, so you can switch between a hands-on game, where you choose when and where to fire, and a spin-and-watch game, where the result is decided for you.',
          'If fish tables are new to you, [how fish table games work](/guides/how-fish-table-games-work) explains aiming, bullets and fish values before you spend anything.',
        ],
      },
      {
        heading: 'What a Fire Kirin session looks like',
        paragraphs: [
          'In a fish game, each shot uses credits from your balance, whether it hits or not. That makes a session a series of small decisions: which fish to aim at, how strong a shot to use and when to stop. Keeping an eye on your balance matters more here than in a slot, because it changes with every bullet.',
        ],
      },
      {
        heading: 'Getting set up on 99sweepstakes',
        paragraphs: [
          'You do not create a Fire Kirin account by yourself on this site. You tap Play Now or leave your WhatsApp number, and our team sets up your login and tells you how to add your first deposit. The full walkthrough is in [Fire Kirin: how to add money](/guides/fire-kirin-how-to-add-money).',
        ],
      },
      {
        heading: 'Before your first deposit',
        paragraphs: [
          'The minimum deposit is $10, and the 100% bonus on your first deposit is explained on the [game rules](/rules) page along with the 100-50 Rule, the No Bonus Rule and the cash-out limits. Ask support which rule applies to your deposit before you pay.',
          'Fire Kirin is for players aged 18 and over, and availability varies by state. New to the whole model? Read [what a sweepstakes casino is](/guides/what-is-a-sweepstakes-casino).',
        ],
      },
      {
        heading: 'Other fish platforms on the site',
        paragraphs: [
          'The same house rules apply whichever game you choose, so you can compare platforms on look and feel rather than on terms. [Orion Stars](/games/orion-stars) and [Juwa 2.0](/games/juwa2) also offer fish games alongside slots, and the [all games](/games) page lists every platform.',
        ],
      },
    ],
    faqs: [
      {
        id: 'what-kind',
        question: 'What kind of game is Fire Kirin?',
        answer:
          'Fire Kirin is a fish table game platform. You aim and fire at fish on screen, and its lobby also includes slots.',
      },
      {
        id: 'get-login',
        question: 'How do I get a Fire Kirin login on 99sweepstakes?',
        answer:
          'Tap Play Now on this page or leave your WhatsApp number. Our team sets up your login and explains how to add your first deposit.',
      },
      {
        id: 'add-money',
        question: 'How do I add money to Fire Kirin?',
        answer:
          'Our team confirms how to add funds when your account is set up. The minimum deposit is $10 and a 100% bonus applies on your first deposit. The Fire Kirin how-to-add-money guide covers the steps.',
      },
      {
        id: 'redeem',
        question: 'What do I need before I can redeem?',
        answer:
          'Each redemption request needs a minimum $10 deposit and at least 20–25 minutes of gameplay, and back-to-back redemptions are not allowed. If you reach the maximum redemption limit, your next redemption is allowed after 24 hours.',
      },
      {
        id: 'same-rules',
        question: 'Does Fire Kirin use the same rules as the other games?',
        answer:
          'Yes. The house rules are the same for every game on 99sweepstakes. The in-game controls and fish are specific to each platform.',
      },
    ],
    guides: [
      'fire-kirin-how-to-add-money',
      'how-fish-table-games-work',
      'what-is-a-sweepstakes-casino',
    ],
  },
};
