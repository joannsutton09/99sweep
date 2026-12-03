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
      'Fire Kirin is a fish table game platform: you aim, fire and catch fish on screen, with slots in the same lobby. On 99Sweepstakes our team sets up your Fire Kirin login, you deposit from $10 and you play under the same published house rules as every other game on the site.',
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
        heading: 'Getting set up on 99Sweepstakes',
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
        question: 'How do I get a Fire Kirin login on 99Sweepstakes?',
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
          'Yes. The house rules are the same for every game on 99Sweepstakes. The in-game controls and fish are specific to each platform.',
      },
    ],
    guides: [
      'fire-kirin-how-to-add-money',
      'how-fish-table-games-work',
      'what-is-a-sweepstakes-casino',
    ],
  },
  'orion-stars': {
    intro:
      'Orion Stars is a space-themed sweepstakes platform that puts fish games, slots and arcade-style titles in one lobby. On 99Sweepstakes our team sets up your Orion Stars login for you, deposits start at $10, and your first deposit gets a 100% bonus under the same published house rules as every other game here.',
    steps: [
      {
        title: 'Request your Orion Stars login',
        text: 'Tap Play Now on this page or leave your WhatsApp number, and our team starts your Orion Stars set-up.',
      },
      {
        title: 'Make your first deposit',
        text: 'Support explains how to add funds. The minimum is $10, and a 100% bonus applies on your first deposit.',
      },
      {
        title: 'Pick a game type and play',
        text: 'Choose a fish game, a slot or an arcade title, start with small stakes and keep the redemption rules in mind.',
      },
    ],
    sections: [
      {
        heading: 'Orion Stars play online: what is in the lobby',
        paragraphs: [
          'Orion Stars is built around a space theme and mixes three kinds of games: fish games, where you aim and fire at targets on screen, slots, where each spin is decided for you, and arcade-style titles. Having all three in one place means you can change pace without asking for a new login.',
          'If you have never played a fish game, [our fish table guide](/guides/how-fish-table-games-work) covers aiming, shot strength and why every shot uses credits, hit or miss.',
        ],
      },
      {
        heading: 'Choosing between fish games, slots and arcade titles',
        paragraphs: [
          'Fish games are the hands-on choice: you decide which targets to chase and how much each shot costs, so your balance moves with every decision. Slots are simpler: you set a stake and spin. Arcade-style titles sit in between. A sensible way to start is a short session on one type, watching how quickly your balance changes, before trying the others.',
        ],
      },
      {
        heading: 'How your Orion Stars account is set up here',
        paragraphs: [
          'You do not register on Orion Stars by yourself through this site. You ask for a login with Play Now or WhatsApp, our team creates it and tells you how to add your first deposit, and support is available 24/7 if anything is unclear. New to how this works overall? Start with [what a sweepstakes casino is](/guides/what-is-a-sweepstakes-casino).',
        ],
      },
      {
        heading: 'Rules that apply to Orion Stars',
        paragraphs: [
          'Orion Stars follows the same house rules as every game on 99Sweepstakes. The [game rules page](/rules) explains the 100-50 Rule, the No Bonus Rule, the redemption requirements and the 10% rate for free plays, jackpots and free spins. Ask support which rule applies to your deposit before you pay.',
          'Orion Stars is for players aged 18 and over, and availability varies by state.',
        ],
      },
      {
        heading: 'Similar platforms to try',
        paragraphs: [
          'If you like fish games, [Fire Kirin](/games/fire-kirin) is a well-known fish table platform and [Juwa 2.0](/games/juwa2) also mixes fish games with slots. Because the rules are identical across the site, you can compare them purely on look and feel. The [all games](/games) page lists every platform we offer.',
        ],
      },
    ],
    faqs: [
      {
        id: 'what-is-orion',
        question: 'What is Orion Stars?',
        answer:
          'Orion Stars is a space-themed sweepstakes platform with fish games, slots and arcade-style titles in one lobby.',
      },
      {
        id: 'orion-login',
        question: 'How do I get an Orion Stars login on 99Sweepstakes?',
        answer:
          'Tap Play Now on this page or leave your WhatsApp number. Our team sets up your Orion Stars login and explains how to add your first deposit.',
      },
      {
        id: 'orion-deposit',
        question: 'What is the minimum deposit for Orion Stars?',
        answer:
          'The minimum deposit is $10, and a 100% bonus applies on your first deposit. Support confirms how to add funds when your account is ready.',
      },
      {
        id: 'orion-redeem',
        question: 'What do I need before I can redeem on Orion Stars?',
        answer:
          'Each redemption request needs a minimum $10 deposit and at least 20–25 minutes of gameplay, and back-to-back redemptions are not allowed. If you reach the maximum redemption limit, your next redemption is allowed after 24 hours.',
      },
      {
        id: 'orion-rules',
        question: 'Are the Orion Stars rules different from other games?',
        answer:
          'No. The house rules are the same for every game on 99Sweepstakes. Only the games themselves, such as the fish games and slots, differ between platforms.',
      },
    ],
    guides: ['how-fish-table-games-work', 'what-is-a-sweepstakes-casino'],
  },
};
