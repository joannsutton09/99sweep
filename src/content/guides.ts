/**
 * 99sweepstakes.com - Guides (/guides/<slug>)
 *
 * Editorial rules: facts about how 99Sweepstakes works come only from the site's
 * own pages (/rules, game pages, FAQs). No invented stats, payout or income claims,
 * no payout percentages. Where a step depends on the account team, the copy says to
 * contact support through the site (Play Now / WhatsApp form or support@99sweepstakes.com).
 *
 * Inline links use [text](/path) and are rendered by <GuideText />.
 */

import { featureImage } from '@/lib/seo';

export interface GuideSection {
  id: string;
  heading: string;
  paragraphs: string[];
  /** Optional list shown after the paragraphs. */
  list?: { ordered?: boolean; items: string[] };
  /** Optional paragraphs shown after the list. */
  after?: string[];
}

export interface GuideFaq {
  id: string;
  question: string;
  answer: string;
}

export interface Guide {
  slug: string;
  title: string;
  /** Unique <title> (absolute, includes brand). */
  seoTitle: string;
  metaDescription: string;
  /** One-line summary shown on the index and under the H1. */
  summary: string;
  datePublished: string;
  dateModified: string;
  readingMinutes: number;
  sections: GuideSection[];
  faqs: GuideFaq[];
  /** Other guide slugs to link at the bottom. */
  relatedGuides: string[];
  /** Game slugs to link at the bottom (those game pages link back to the guide). */
  relatedGames: string[];
  /** If set, only this game's page links to the guide (the guide is about that one platform). */
  onlyGame?: string;
  /** Blog post slugs to link at the bottom. */
  relatedPosts: string[];
  /** Responsive WebP hero (public path), 1200x630 Open Graph image and alt text. */
  image: string;
  ogImage: string;
  imageAlt: string;
}

export const GUIDES_PATH = '/guides';

const feature = (slug: string) => {
  const img = featureImage(slug);
  return { image: img.hero, ogImage: img.og };
};

export const guides: Guide[] = [
  {
    slug: 'how-fish-table-games-work',
    title: 'How Fish Table Games Work',
    seoTitle: 'Fish Table Games Online: How They Work | 99Sweepstakes',
    metaDescription:
      'A plain-English guide to how fish table games online work: aiming and firing, bullets, fish values, skill versus chance and keeping your balance in check.',
    summary:
      'Fish table games online are arcade-style shooters where you aim a cannon, fire at fish and spend credits with every shot. This guide explains aiming, bullets, fish values, skill versus chance and balance.',
    datePublished: '2026-11-10',
    dateModified: '2026-12-18',
    readingMinutes: 7,
    sections: [
      {
        id: 'what-is-a-fish-table-game',
        heading: 'What a fish table game is',
        paragraphs: [
          'A fish table game is an arcade-style shooting game. The screen shows an underwater scene, and fish of different sizes swim across it. You control a cannon or turret at the edge of the screen, aim it at a fish and fire. If your shot hits, the fish is caught and you are credited for it.',
          'The name comes from the physical arcade cabinets these games copy, where several players stand around one shared "table" screen and shoot at the same fish. Online versions keep the same idea: a lively screen and quick rounds.',
          'Fish games are a different kind of game from slots. In a slot you press spin and the result is decided for you. In a fish game you are actively aiming, choosing targets and deciding when to fire, which is why many players find them more hands-on. For a wider look at the category, including how online fish games differ from a physical arcade and which game pages offer fish tables, see our [overview of sweepstakes fish games](/guides/sweepstakes-fish-games). On 99Sweepstakes, platforms such as [Fire Kirin](/games/fire-kirin), [Orion Stars](/games/orion-stars) and [Juwa 2.0](/games/juwa2) put fish games and slots in the same lobby.',
        ],
      },
      {
        id: 'the-basic-loop',
        heading: 'The basic loop of a round',
        paragraphs: [
          'Details differ from game to game, but almost every fish table follows the same loop:',
        ],
        list: {
          ordered: true,
          items: [
            'You start with a balance of credits in your account.',
            'You aim your cannon at a fish by moving it with your finger or cursor.',
            'You fire. Every shot uses a small amount of your balance.',
            'If a shot hits, the fish is caught and credits are added to your balance.',
            'If it misses, the credits are gone and you try again with the next shot.',
          ],
        },
        after: [
          'This is the most important idea in the whole game: every bullet has a cost. Firing constantly at fast-moving targets uses your balance quickly, even when it feels like you are doing well.',
        ],
      },
      {
        id: 'online-version-and-controls',
        heading: 'The online version: controls and pace',
        paragraphs: [
          'Played online, a fish table keeps the core of the arcade game: the underwater scene, fish swimming past and a cannon you aim yourself. You simply play on your own screen instead of at a shared cabinet.',
          'The controls are aim and fire: move the cannon with your finger or cursor, line it up and shoot. On many tables you can also change your bullet size or power, so check the in-game help screen first.',
          'Pace is where a fish session differs from slots. A slot spin is one decision followed by a result you watch. Fish table games online need steady attention: you choose when and where to fire, and every choice costs credits, so it is easy to fire more often than you planned. Players looking for a Fire Kirin online fish game will find fish tables in the [Fire Kirin lobby](/games/fire-kirin), beside slots.',
        ],
      },
      {
        id: 'fish-and-values',
        heading: 'Fish, bullets and values',
        paragraphs: [
          'Fish tables use different fish to create different risks and rewards. As a general pattern across the genre, small fish are easy to hit and give small rewards. Larger or rarer fish are harder to catch, often need several hits and give bigger rewards. Many games also add special targets or boss fish that appear for a short time.',
          'A lot of fish games let you change your bullet size or power. A stronger shot usually costs more of your balance per bullet, so it is a trade-off rather than a free upgrade. Specific numbers, fish names and special effects are different in every game, so read the in-game help screen before you start rather than relying on what another player tells you.',
          'Be careful with any website or video that claims to know exactly which fish "always" pay or how to guarantee a win. Nobody outside the game publisher controls how the game decides outcomes, and 99Sweepstakes does not publish a payout percentage for any game. If you want to know what RTP figures do and do not tell you, read our [explainer on understanding RTP](/blog/understanding-rtp-what-every-player-should-know).',
        ],
      },
      {
        id: 'skill-and-chance',
        heading: 'Skill versus chance',
        paragraphs: [
          'Players often ask whether fish tables are skill games or luck games. The honest answer is that both play a part. Aim, timing and choosing sensible targets affect how you play, and good habits such as not wasting shots on fast fish you cannot hit will help your balance last longer. But the games also contain random elements, so no technique can promise a result.',
          'The practical lesson is simple: treat fish tables as entertainment, not as a way to make money. If a session stops being fun, stop. You can learn more about setting limits on our [responsible gaming](/responsible-gaming) page.',
        ],
      },
      {
        id: 'managing-your-balance',
        heading: 'Managing your balance',
        paragraphs: [
          'Because a fish table spends credits with every shot, your balance can fall faster than in a slot where you choose when to press spin. A few habits keep that under control:',
        ],
        list: {
          items: [
            'Decide before you start how much you are willing to spend and treat that as your limit.',
            'Start with smaller, cheaper shots to learn how the game feels before you raise your bullet power.',
            'Do not chase losses by firing faster or raising your shot cost when your balance is low.',
            'Take breaks. Fast games make it easy to lose track of time.',
            'Remember that winnings are subject to the redemption rules, which are explained below.',
          ],
        },
      },
      {
        id: 'on-99sweepstakes',
        heading: 'How it works on 99Sweepstakes',
        paragraphs: [
          'On 99Sweepstakes you do not set up a fish game on your own. When you tap Play Now on a game page, or leave your WhatsApp number there, our team sets up your login for the game you chose. Fish games sit alongside slots on platforms such as [Fire Kirin](/games/fire-kirin), [Estar](/games/estar) and [Royal Treasure](/games/royal-treasure). The minimum deposit is $10, and a 100% bonus applies on your first deposit.',
          'Every game on the site follows the same published house rules: the 100-50 Rule or the No Bonus Rule, plus system rules such as at least 20–25 minutes of gameplay before a redemption and no back-to-back redemptions. Read the full [game rules](/rules) before you deposit so there are no surprises. If you want to see how a deposit works on one specific platform, the guide on [how to add money to Fire Kirin](/guides/fire-kirin-how-to-add-money) walks through it step by step. When it is time to redeem, [our cash-out walkthrough](/guides/how-to-cash-out-sweepstakes-games) applies the same rules to a real request.',
          'New to the whole idea of sweepstakes games? Start with [what is a sweepstakes casino](/guides/what-is-a-sweepstakes-casino) to understand the model behind them.',
        ],
      },
      {
        id: 'beginner-mistakes',
        heading: 'Common beginner mistakes',
        paragraphs: ['Most first-time players run into the same few problems:'],
        list: {
          items: [
            'Firing non-stop at the biggest fish at the start, which burns the balance before learning how the game feels.',
            'Raising bullet power too early because it looks exciting.',
            'Ignoring the rules page and then being surprised by cash-out conditions.',
            'Believing guaranteed-win tips from strangers online.',
            'Playing for much longer than planned because rounds are quick.',
          ],
        },
        after: [
          'If you avoid those five, you are already ahead of most beginners. When you are ready, browse [all sweepstakes games](/games) and pick a platform that looks fun to you. For the order of steps from choosing a game to redeeming, follow our [step-by-step walkthrough for new players](/blog/complete-guide-to-sweepstakes-casinos), and see the [Fire Kirin overview](/blog/new-game-alert-fire-kirin-now-live) for a quick look at that platform.',
        ],
      },
    ],
    faqs: [
      {
        id: 'skill',
        question: 'Are fish table games skill-based?',
        answer:
          'Both skill and chance are involved. Aiming and choosing targets affect how you play, but the games also contain random elements, so no technique can guarantee a result.',
      },
      {
        id: 'bigger-fish',
        question: 'Do bigger fish give bigger rewards?',
        answer:
          'In general, yes: larger or rarer fish are harder to hit and usually give more. Exact values are different in every game, so check the in-game help screen.',
      },
      {
        id: 'bullet-cost',
        question: 'Does every shot cost credits?',
        answer:
          'Yes. Every bullet you fire uses part of your balance, whether it hits or misses. Stronger shots usually cost more.',
      },
      {
        id: 'start',
        question: 'How do I start playing fish games on 99Sweepstakes?',
        answer:
          'Open a game page, tap Play Now or leave your WhatsApp number, and our team will set up your login. The minimum deposit is $10 and a 100% bonus applies on your first deposit.',
      },
      {
        id: 'online',
        question: 'How do fish table games online work?',
        answer:
          'You aim a cannon at fish swimming across the screen and fire. Every shot uses credits from your balance, and a fish that is caught adds credits. Small fish are easier to hit for smaller rewards, while larger or rarer fish are harder and usually give more.',
      },
      {
        id: 'rules',
        question: 'Are the rules the same for every fish game?',
        answer:
          'The house rules on 99Sweepstakes are the same for every game. The in-game controls, fish and special effects are different on each platform.',
      },
    ],
    relatedGuides: [
      'sweepstakes-fish-games',
      'what-is-a-sweepstakes-casino',
      'fire-kirin-how-to-add-money',
      'juwa-777-vs-juwa-2',
    ],
    relatedGames: ['fire-kirin', 'orion-stars', 'juwa2'],
    relatedPosts: [
      'complete-guide-to-sweepstakes-casinos',
      'new-game-alert-fire-kirin-now-live',
      'understanding-rtp-what-every-player-should-know',
    ],
    ...feature('how-fish-table-games-work'),
    imageAlt:
      'Cartoon-style pink, gold and cyan fish with bubbles and a gold coin on a purple background, with the title How Fish Table Games Work',
  },
  {
    slug: 'what-is-a-sweepstakes-casino',
    title: 'What Is a Sweepstakes Casino?',
    seoTitle: 'What Is a Sweepstakes Casino? Simple Guide | 99Sweepstakes',
    metaDescription:
      'What is a sweepstakes casino? Learn the sweepstakes model, how it differs from a regular casino, what to check before you play and why state rules matter.',
    summary:
      'The sweepstakes model explained in plain English: how it works, how it differs from a regular casino and what to check first.',
    datePublished: '2026-11-10',
    dateModified: '2026-11-10',
    readingMinutes: 6,
    sections: [
      {
        id: 'short-answer',
        heading: 'The short answer',
        paragraphs: [
          'A sweepstakes casino is an online gaming site that offers casino-style games, such as slots and fish table games, under a promotional sweepstakes model instead of the cash-wagering model used by a traditional online casino. Players use virtual currencies to play, and eligible prizes can be redeemed under the sweepstakes rules.',
          'The most important phrase in that definition is "promotional sweepstakes". The platform is run as a promotion, and by law a sweepstakes cannot require a purchase to take part. That one rule shapes almost everything about how these sites work.',
        ],
      },
      {
        id: 'how-the-model-works',
        heading: 'How the sweepstakes model works',
        paragraphs: [
          'Sweepstakes platforms commonly use virtual currencies, often called Gold Coins and Sweeps Coins. Gold Coins are generally for play only. Sweeps Coins are the entries tied to the prize side of the promotion. The exact names, and how each currency is obtained, are set by each platform. On 99Sweepstakes, play works through deposits and the published house rules described below rather than through those coin names.',
          'The legal idea behind the model is "no purchase necessary". A genuine sweepstakes must offer a free way to take part, often called an alternative method of entry. Typical examples across the industry are free daily bonuses, promotional giveaways and mail-in requests. Buying extra playing credit is optional on a compliant platform and should not increase your chances of winning.',
          "In practice a session usually looks like this: you create an account, you get some playing credit, you play the games, and if you have eligible winnings you ask for a redemption. Redemptions normally involve checks, such as confirming who you are and meeting the platform's play requirements.",
        ],
      },
      {
        id: 'how-it-differs',
        heading: 'How it differs from a regular online casino',
        paragraphs: [
          'A traditional real-money online casino takes deposits, lets you wager them and pays out winnings, and it needs a gambling licence in each place it operates. A sweepstakes site is built as a promotion rather than a wagering product, which is why it can be offered in some places where real-money online casinos are not.',
          'It also differs from a "social casino", where coins are for entertainment only and cannot be redeemed for anything. A sweepstakes site includes a prize-redemption side, which means rules and conditions matter much more.',
          'None of this means a sweepstakes site is risk-free. You can still lose the money you spend, and the games are still designed to be played for entertainment.',
        ],
      },
      {
        id: 'state-rules',
        heading: 'Why where you live matters',
        paragraphs: [
          'Sweepstakes rules are set at the state level in the United States, and the picture changes over time. Some states restrict or prohibit sweepstakes casinos, and many sites do not allow players from those places. 99Sweepstakes shows "No purchase necessary. Void where prohibited. 18+ only" on its pages, and availability varies by state.',
          "Before you play on any sweepstakes site, check that it is allowed where you live and that you meet the age requirement. This guide is general information, not legal advice. If you are unsure whether you are allowed to play, check your state's rules or ask a qualified professional.",
        ],
      },
      {
        id: 'what-to-check',
        heading: 'What to check before you play',
        paragraphs: ['A few minutes of checking up front avoids most problems:'],
        list: {
          items: [
            'Age and location: make sure you are old enough and that the site is available in your state.',
            'The rules page: read how bonuses, cash-out limits and redemptions work before you deposit.',
            'Support: look for a real way to reach the team, such as an email address or a contact form.',
            'Honesty: be wary of any site that promises guaranteed wins, fixed income or "secret" tricks.',
            'Your budget: decide in advance how much you are comfortable spending, and stick to it.',
          ],
        },
      },
      {
        id: 'on-99sweepstakes',
        heading: 'How 99Sweepstakes fits in',
        paragraphs: [
          '99Sweepstakes lets you play popular sweepstakes games, including [Fire Kirin](/games/fire-kirin), [Juwa 2.0](/games/juwa2), [Orion Stars](/games/orion-stars), [Milky Way](/games/milky-way), renamed titles such as [Estar](/games/estar) (formerly E-Game) and [Royal Treasure](/games/royal-treasure) (formerly Golden Treasure), and others listed on the [all games](/games) page. Our team sets up your login for the game you choose, the minimum deposit is $10, and the same house rules apply to every game.',
          'Those house rules are published on the [game rules](/rules) page: a 100% bonus on your first deposit, the 100-50 Rule or the No Bonus Rule, and system rules such as at least 20–25 minutes of gameplay before a redemption. Free plays, jackpots and free spins won inside a game redeem at 10%. For how those bonuses work, see [free plays and bonuses explained](/free-spin). Reading that page first is the single best thing you can do before your first deposit, and [how to cash out sweepstakes games](/guides/how-to-cash-out-sweepstakes-games) shows how those rules play out when you redeem.',
          'If you play fish games, the guide to [how fish table games work](/guides/how-fish-table-games-work) explains the basics. Support is available through the Play Now form on any game page or at support@99sweepstakes.com. When you are ready to play, our [step-by-step walkthrough for new players](/blog/complete-guide-to-sweepstakes-casinos) covers the login, the first deposit and redemption in order.',
        ],
      },
      {
        id: 'play-responsibly',
        heading: 'Playing responsibly',
        paragraphs: [
          'Sweepstakes games are meant to be entertainment, and the odds are not in your favour over time. Set a spending limit, take breaks, and never play with money you need for bills or essentials. If playing stops being fun, step away. Tools and contacts are on our [responsible gaming](/responsible-gaming) page, and confidential help is available from the National Council on Problem Gambling at 1-800-GAMBLER.',
        ],
      },
    ],
    faqs: [
      {
        id: 'what',
        question: 'What is a sweepstakes casino in simple terms?',
        answer:
          'It is a site that offers casino-style games under a promotional sweepstakes model. Players use virtual currencies, and eligible prizes can be redeemed under the sweepstakes rules.',
      },
      {
        id: 'purchase',
        question: 'Do I have to buy anything to take part?',
        answer:
          'A genuine sweepstakes must offer a free way to take part, so a purchase should not be required to enter. Any purchase is optional and should not increase your chances of winning.',
      },
      {
        id: 'legal-everywhere',
        question: 'Are sweepstakes casinos available in every state?',
        answer:
          'No. Rules are set by each state and change over time, and some states restrict them. Availability on 99Sweepstakes varies by state, so check where you live before you play.',
      },
      {
        id: 'different',
        question: 'How is it different from a social casino?',
        answer:
          'A social casino uses coins for entertainment only. A sweepstakes site also has a prize-redemption side, which is why its rules and conditions matter more.',
      },
      {
        id: 'age',
        question: 'What age do I need to be?',
        answer:
          '99Sweepstakes is for players aged 18 and over. Some places set a higher age limit, so check the rules where you live.',
      },
    ],
    relatedGuides: [
      'how-fish-table-games-work',
      'fire-kirin-how-to-add-money',
      'juwa-777-vs-juwa-2',
      'game-vault-999-guide',
    ],
    relatedGames: ['fire-kirin', 'juwa2', 'milky-way'],
    relatedPosts: [
      'complete-guide-to-sweepstakes-casinos',
      'understanding-rtp-what-every-player-should-know',
      'referral-program-tips-for-affiliates',
    ],
    ...feature('what-is-a-sweepstakes-casino'),
    imageAlt:
      'Slot reels showing a 7, a star and a diamond beside gold coins on a purple background, with the title What Is a Sweepstakes Casino?',
  },
  {
    slug: 'fire-kirin-how-to-add-money',
    title: 'Fire Kirin: How to Add Money',
    seoTitle: 'Fire Kirin Agent: How to Add Money | 99Sweepstakes',
    metaDescription:
      'Looking for a Fire Kirin agent? See how to add money to Fire Kirin through the 99Sweepstakes team: account setup, the $10 minimum and the first deposit bonus.',
    summary:
      'How a Fire Kirin deposit works on 99Sweepstakes: what players mean by a Fire Kirin agent, getting your account, the $10 minimum, the bonus and what to confirm first.',
    datePublished: '2026-11-10',
    dateModified: '2026-12-21',
    readingMinutes: 6,
    sections: [
      {
        id: 'overview',
        heading: 'The short version',
        paragraphs: [
          'Adding money to Fire Kirin on 99Sweepstakes is handled with our team, not through a button inside a public app. If you searched for a Fire Kirin agent, this is the player side of that search: the people who set up your account and help you add a balance. You ask for your account on the [Fire Kirin page](/games/fire-kirin), the team sets up your login, and support confirms how to add your first deposit. The minimum deposit is $10, and a 100% bonus applies on your first deposit.',
          "This guide explains each step, what the house rules say about deposits and what to confirm before you send anything. Because the exact payment method can depend on the account and on what support offers at the time, we do not list amounts or methods here beyond what the site's rules already state.",
        ],
      },
      {
        id: 'steps',
        heading: 'Step by step',
        paragraphs: ['Follow these steps in order:'],
        list: {
          ordered: true,
          items: [
            'Open the Fire Kirin page and tap Play Now, or leave your WhatsApp number in the form on that page.',
            'Our team contacts you to set up your Fire Kirin login. If something is unclear, you can also email support@99sweepstakes.com.',
            'Ask support how to add funds to your account and which payment options are available to you right now.',
            'Confirm the amount and the rule that applies to your deposit before you pay (see below).',
            'Make your deposit only by the method support has confirmed to you.',
            'Check that your balance in the game shows the amount you expect, and tell support straight away if it does not.',
          ],
        },
        after: [
          'The payment details come from the support team during setup, so follow what they tell you for your account. Never act on payment instructions from a source you cannot trace back to 99Sweepstakes.',
        ],
      },
      {
        id: 'fire-kirin-agent',
        heading: 'What players mean by a "Fire Kirin agent"',
        paragraphs: [
          'When players search for a Fire Kirin agent, they usually mean the person or team that sets up their Fire Kirin account, gives them a login and helps them add money to their balance. On 99Sweepstakes, our team does that, and the homepage describes 99Sweepstakes as an official game agent.',
          'For you as a player, that follows one path: start on the [Fire Kirin game page](/games/fire-kirin) with Play Now or the WhatsApp form, the team sets up your login, and support confirms how to make your deposit. The login you receive is your own player login, the one you use to sign in and play, and nothing on this page asks you to sign in anywhere else.',
          'The deposit follows the published house rules. The [game rules](/rules) set a $10 minimum deposit and give a 100% bonus on your first deposit. Support confirms which rule applies to your deposit and which payment options are available to you at the time. If someone you cannot trace back to 99Sweepstakes offers to add money to your Fire Kirin account, stop and check with support first.',
        ],
      },
      {
        id: 'minimum-and-bonus',
        heading: 'The $10 minimum and the 100% bonus',
        paragraphs: [
          'According to the [game rules](/rules), the minimum deposit is $10 and you receive a 100% bonus on your first deposit. The rules also describe the 100-50 Rule, where every deposit receives a 100% bonus and any winnings are shared 50/50 between the player and the game. Their example: if you deposit $10, the game adds $10 more for a total of $20, and if you then win $100, you receive $50 and the game keeps $50. The rules state that there is no deposit limit.',
          'The rules also describe a No Bonus Rule for players who prefer straightforward play: you deposit and can cash out up to 3x your deposit, for example up to $30 on a $10 deposit, with no bonuses or promotions. Before you pay, ask support to confirm which rule applies to your deposit so you know exactly what the balance and the cash-out limits will be.',
        ],
      },
      {
        id: 'before-you-deposit',
        heading: 'What to confirm before you deposit',
        paragraphs: ['A short checklist protects you from most misunderstandings:'],
        list: {
          items: [
            'The exact amount you should send and the total balance you should see afterwards.',
            'Whether the 100% bonus and the 100-50 Rule or the No Bonus Rule applies to this deposit.',
            'The payment method support wants you to use, confirmed through the contact details on 99Sweepstakes.',
            'How long support expects the deposit to take to appear, since this is not something the website promises.',
            'That you are 18 or older and that sweepstakes games are available in your state.',
          ],
        },
        after: [
          'Only deposit what you can afford to lose. Sweepstakes games are entertainment, and there is no guarantee of winning. If you want to set a limit, see our [responsible gaming](/responsible-gaming) page.',
        ],
      },
      {
        id: 'after-deposit',
        heading: 'After your deposit: playing and redeeming',
        paragraphs: [
          'Once your balance is in, you can play. If you are new to fish tables, read [how fish table games work](/guides/how-fish-table-games-work) first, because every shot uses credits from your balance. Our [overview of Fire Kirin on 99Sweepstakes](/blog/new-game-alert-fire-kirin-now-live) gives a quick summary of the platform.',
          'When you want to redeem, the system rules apply to every game on the site. A minimum $10 deposit is required for each redemption request, you need at least 20–25 minutes of gameplay first, and back-to-back redemptions are not allowed. After a first deposit you can redeem winnings from a minimum of $30 up to a maximum of $300 within 24 hours, and if you reach the maximum redemption limit your next redemption is allowed after 24 hours. Free plays, jackpots and free spins won inside a game redeem at 10%.',
          'These limits are summarised from the [game rules](/rules), which are the source to trust if anything here ever differs. If you are new to the model itself, our guide on [what a sweepstakes casino is](/guides/what-is-a-sweepstakes-casino) explains the background. The redemption conditions are also summarised in [how redemptions work at 99Sweepstakes](/blog/how-cash-app-withdrawals-work).',
        ],
      },
      {
        id: 'problems',
        heading: 'If something goes wrong',
        paragraphs: [
          'If your balance does not look right, or you are unsure about a payment instruction, stop and contact support before doing anything else. Use the form on the game page or email support@99sweepstakes.com, and keep a record of what you were told and when. Support is available 24/7.',
          'Trouble signing in before you can even deposit? The checklist in [what to do if your login does not work](/blog/complete-guide-to-sweepstakes-casinos) covers the usual causes, from a mistyped login to an account update.',
        ],
      },
    ],
    faqs: [
      {
        id: 'minimum',
        question: 'What is the minimum deposit for Fire Kirin?',
        answer:
          'The minimum deposit on 99Sweepstakes is $10, and the same minimum applies to every game on the site.',
      },
      {
        id: 'bonus',
        question: 'Do I get a bonus on my first Fire Kirin deposit?',
        answer:
          'Yes, a 100% bonus applies on your first deposit. Ask support to confirm which rule applies to your deposit before you pay.',
      },
      {
        id: 'method',
        question: 'Which payment methods can I use?',
        answer:
          'Support confirms the available methods when your account is set up, so ask the team. Only pay by a method confirmed through the contact details on 99Sweepstakes.',
      },
      {
        id: 'get-account',
        question: 'How do I get a Fire Kirin account first?',
        answer:
          'Tap Play Now on the Fire Kirin page or leave your WhatsApp number there. Our team sets up your login and tells you how to add funds.',
      },
      {
        id: 'agent',
        question: 'How do I find a Fire Kirin agent to set up my account?',
        answer:
          'On 99Sweepstakes, our team handles what players look for in a Fire Kirin agent: setting up your Fire Kirin login and helping you add a balance. Tap Play Now on the Fire Kirin page or leave your WhatsApp number there, and the team will contact you.',
      },
      {
        id: 'add-money',
        question: 'Fire Kirin: how to add money once my account is set up?',
        answer:
          'Ask support how to add funds and which payment options are available to you, confirm the amount and which bonus rule applies, then pay only by the method support confirmed. The minimum deposit is $10, and a 100% bonus applies on your first deposit.',
      },
      {
        id: 'cash-out',
        question: 'When can I cash out after depositing?',
        answer:
          'You need a minimum $10 deposit per redemption, at least 20–25 minutes of gameplay and no back-to-back redemptions. See the game rules for the full limits.',
      },
    ],
    relatedGuides: [
      'how-to-cash-out-sweepstakes-games',
      'fire-kirin-official-download',
      'how-fish-table-games-work',
      'what-is-a-sweepstakes-casino',
    ],
    onlyGame: 'fire-kirin',
    relatedGames: ['fire-kirin', 'orion-stars', 'juwa2'],
    relatedPosts: [
      'new-game-alert-fire-kirin-now-live',
      'how-cash-app-withdrawals-work',
      'complete-guide-to-sweepstakes-casinos',
    ],
    ...feature('fire-kirin-how-to-add-money'),
    imageAlt:
      'Pink and gold fish above stacked gold dollar coins on a purple background, with the title Fire Kirin: How to Add Money',
  },
  {
    slug: 'juwa-777-vs-juwa-2',
    title: 'Juwa 777 vs Juwa 2.0: What’s the Difference?',
    seoTitle: 'Juwa 777 vs Juwa 2.0: What’s the Difference? | 99Sweepstakes',
    metaDescription:
      'Juwa 777 vs Juwa 2.0 explained: what each version is, what stays the same on 99Sweepstakes, how to choose between them and how to get access safely.',
    summary:
      'Juwa and Juwa 2.0 side by side: what each version is, what is identical on 99Sweepstakes and how to decide which one to ask for.',
    datePublished: '2026-11-30',
    dateModified: '2026-11-30',
    readingMinutes: 6,
    sections: [
      {
        id: 'short-answer',
        heading: 'The short answer',
        paragraphs: [
          'Juwa (often searched as Juwa 777) is the original "Fabulous Juwa City" platform. Juwa 2.0 is the refreshed version of Juwa, with an updated lobby and a new lineup of slots and fish games. Both offer the same two kinds of game, slots and fish games, and on 99Sweepstakes both are played under exactly the same house rules.',
          'So the real difference is the version of the platform and the games inside it, not the deposit, the bonus or the way redemptions work. If you already know you prefer one of them, ask for that one. If you are new to both, this guide explains what is the same, what is different and how to decide.',
          'This page is a comparison. If you just want to get started on one game, the [Juwa login page](/games/juwa) and the [Juwa 2.0 page](/games/juwa2) are the quickest way in.',
        ],
      },
      {
        id: 'juwa-777',
        heading: 'Juwa (Juwa 777): the original platform',
        paragraphs: [
          'Juwa is the original "Fabulous Juwa City" platform and a long-time favourite for sweepstakes slots and fish games. Many players know it by the name Juwa 777, which is why that name shows up so often in searches, especially in searches for a "Juwa 777 download".',
          'On 99Sweepstakes, Juwa has its own game page with its official logo. You do not have to hunt for an installer yourself: when you tap Play Now or leave your WhatsApp number on that page, our team sets up your Juwa login and tells you the current way to access the game.',
          'Players who choose the original usually do so because it is the version they already know. If you have played Juwa before, the familiar lobby and games are the main reason to stay with it.',
        ],
      },
      {
        id: 'juwa-2',
        heading: 'Juwa 2.0: the refreshed version',
        paragraphs: [
          'Juwa 2.0 is the refreshed version of Juwa. It keeps the same mix of slots and fish games but comes with an updated lobby and a new lineup of games. Players often look for it as the "Juwa APK", because it is commonly played through an app.',
          'As with the original, you do not need to find the app on your own. Our team sets up your Juwa 2.0 login and tells you how to access the app. Only use access instructions you get through the contact details on 99Sweepstakes, and do not install files from links sent by strangers.',
          'Juwa 2.0 is also one of the platforms that mix fish games with slots in the same lobby. If fish games are new to you, read [how fish table games work](/guides/how-fish-table-games-work) first, because every shot uses part of your balance and that changes how quickly a session goes.',
        ],
      },
      {
        id: 'what-is-the-same',
        heading: 'What is exactly the same on both',
        paragraphs: [
          'Because the same published house rules apply to every game on 99Sweepstakes, the parts that matter most for your money do not change between Juwa and Juwa 2.0:',
        ],
        list: {
          items: [
            'Getting started: tap Play Now or leave your WhatsApp number, and our team sets up your login.',
            'Minimum deposit: $10.',
            'First deposit: a 100% bonus applies.',
            'Bonus rules: you play under the 100-50 Rule or the No Bonus Rule, explained on the rules page.',
            'Redemptions: each request needs a minimum $10 deposit and at least 20–25 minutes of gameplay, and back-to-back redemptions are not allowed.',
            'Free plays, jackpots and free spins won inside a game redeem at 10%.',
            'Support: available 24/7 through the form on each game page or at support@99sweepstakes.com.',
          ],
        },
        after: [
          'The full details, including the cash-out limits, are on the [house rules page](/rules). For a plain-English walk through the redemption side, see [how redemptions work at 99Sweepstakes](/blog/how-cash-app-withdrawals-work).',
        ],
      },
      {
        id: 'side-by-side',
        heading: 'Juwa vs Juwa 2.0 side by side',
        paragraphs: [
          'Here is the comparison in one place, using only what is published on this site:',
        ],
        list: {
          items: [
            'Version: Juwa is the original "Fabulous Juwa City" platform; Juwa 2.0 is the refreshed version of Juwa.',
            'Lobby: Juwa keeps the classic lobby; Juwa 2.0 has an updated lobby.',
            'Games: both offer slots and fish games; Juwa 2.0 has a new lineup.',
            'Common searches: Juwa is usually searched as "Juwa login" or "Juwa 777 download"; Juwa 2.0 as "Juwa APK".',
            'Access: on both, our team sets up the login and tells you how to get into the game.',
            'Deposit, bonus and redemption rules: identical, because one set of house rules covers every game.',
          ],
        },
        after: [
          'What this list does not include is just as important. 99Sweepstakes does not publish a payout percentage for either version, so there is no honest way to say one "pays better" than the other. If someone tells you otherwise, treat it as a sales line. Our [guide to understanding RTP](/blog/understanding-rtp-what-every-player-should-know) explains why such figures say little about a single session.',
        ],
      },
      {
        id: 'how-to-choose',
        heading: 'How to choose between them',
        paragraphs: [
          'Since the rules are the same, you can choose on look, feel and familiarity. A few simple questions help:',
        ],
        list: {
          items: [
            'Have you played Juwa before? If so, the original is the one you already know.',
            'Do you want a newer lobby and a different set of games? Juwa 2.0 is the refreshed option.',
            'Do you mainly play fish games or slots? Both have each, so try the one whose games you enjoy more.',
            'Not sure at all? Ask support. The team sets up your login either way and can tell you how to access each game.',
          ],
        },
        after: [
          'Your login is set up for the game you choose, so tell the team clearly whether you want Juwa or Juwa 2.0. If you would like to try both, ask support how that works for your account before you deposit.',
          'If neither feels right, the [full list of sweepstakes games](/games) includes other platforms such as [Fire Kirin](/games/fire-kirin) and [Orion Stars](/games/orion-stars), all under the same rules.',
        ],
      },
      {
        id: 'access-safely',
        heading: 'Downloads, APKs and staying safe',
        paragraphs: [
          'Searches for "Juwa 777 download" and "Juwa APK" lead to a lot of unofficial pages. On 99Sweepstakes you do not need any of them: the team gives you your login and the current access instructions for the version you chose.',
          'A few habits protect you: only follow instructions you received through the Play Now form, WhatsApp contact or support email listed on 99Sweepstakes; do not share your login with anyone; and if a payment instruction looks unusual, stop and contact support before you send anything. The warning signs in our [Fire Kirin APK safety guide](/guides/fire-kirin-official-download) apply to Juwa download pages too.',
          'New to sweepstakes games in general? [What is a sweepstakes casino](/guides/what-is-a-sweepstakes-casino) explains the model, and our [step-by-step guide for new players](/blog/complete-guide-to-sweepstakes-casinos) covers the login, first deposit and redemption in order.',
        ],
      },
      {
        id: 'play-responsibly',
        heading: 'Play responsibly',
        paragraphs: [
          'Whichever version you pick, treat it as entertainment, not as a way to make money. Decide your budget before you start, take breaks and stop if it stops being fun. 99Sweepstakes is for players aged 18+, availability varies by state, and you can find tools and advice on our [responsible gaming](/responsible-gaming) page.',
        ],
      },
    ],
    faqs: [
      {
        id: 'same-game',
        question: 'Is Juwa 777 the same as Juwa 2.0?',
        answer:
          'No. Juwa (Juwa 777) is the original "Fabulous Juwa City" platform. Juwa 2.0 is its refreshed version, with an updated lobby and a new lineup of slots and fish games.',
      },
      {
        id: 'rules',
        question: 'Do Juwa and Juwa 2.0 have different rules on 99Sweepstakes?',
        answer:
          'No. The same house rules apply to every game: a $10 minimum deposit, a 100% bonus on your first deposit, the 100-50 Rule or the No Bonus Rule, and the same redemption rules.',
      },
      {
        id: 'better-payout',
        question: 'Does one version pay out more than the other?',
        answer:
          '99Sweepstakes does not publish a payout percentage for either version, so we cannot say one pays more. Choose the one you enjoy playing.',
      },
      {
        id: 'download',
        question: 'Where do I get the Juwa 777 download or the Juwa APK?',
        answer:
          'Tap Play Now on the Juwa or Juwa 2.0 page, or leave your WhatsApp number there. Our team sets up your login and tells you the current way to access that game.',
      },
      {
        id: 'both',
        question: 'Can I play both Juwa and Juwa 2.0?',
        answer:
          'Your login is set up for the game you choose. If you want to try both, ask support how that works for your account before you deposit.',
      },
    ],
    relatedGuides: [
      'how-fish-table-games-work',
      'what-is-a-sweepstakes-casino',
      'ultra-panda-now-ultra-thunder',
    ],
    relatedGames: ['juwa', 'juwa2'],
    relatedPosts: [
      'complete-guide-to-sweepstakes-casinos',
      'how-cash-app-withdrawals-work',
      'understanding-rtp-what-every-player-should-know',
    ],
    ...feature('juwa-777-vs-juwa-2'),
    imageAlt:
      'Official Juwa and Juwa 2.0 logos side by side with VS between them on a purple background, with the title Juwa 777 vs Juwa 2.0',
  },
  {
    slug: 'game-vault-999-guide',
    title: 'Game Vault 999 Guide: Getting Started and What to Expect',
    seoTitle: 'Game Vault 999 Guide: How to Get Started | 99Sweepstakes',
    metaDescription:
      'A practical Game Vault 999 guide: what the platform offers, how to get access on 99Sweepstakes, what the house rules mean and tips for your first session.',
    summary:
      'What Game Vault offers, how access works on 99Sweepstakes, which house rules apply and how to plan a sensible first session.',
    datePublished: '2026-12-02',
    dateModified: '2026-12-02',
    readingMinutes: 6,
    sections: [
      {
        id: 'in-short',
        heading: 'Game Vault 999 in short',
        paragraphs: [
          'Game Vault (many players search for it as Game Vault 999) is a well-known sweepstakes platform with a large library of slots, fish games and keno-style titles. On 99Sweepstakes it is one of the platforms you can choose, and it is played under the same published house rules as every other game on the site.',
          'This guide is for players who have heard of Game Vault and want to know what to expect before they start: what kind of games it has, how access works here, which rules apply to your deposit and redemptions, and how to keep your first session under control. If you already know you want to play and only need an account, go straight to the [Game Vault login page](/games/game-vault).',
        ],
      },
      {
        id: 'what-you-will-find',
        heading: 'What you will find inside Game Vault',
        paragraphs: [
          'Game Vault is built around three kinds of game. Knowing the difference helps you pick where to start:',
        ],
        list: {
          items: [
            'Slots: spin-based games where each spin uses part of your balance and the reels decide the result. They are the simplest place to begin.',
            'Fish games: arcade-style shooting games where you aim at fish swimming across the screen. Every shot uses credits, whether it hits or not.',
            'Keno-style titles: number games where you pick numbers and a draw decides the outcome.',
          ],
        },
        after: [
          'Because the library is large, it is easy to jump from game to game without noticing how much you are using. It is worth choosing one or two titles for your first session and learning how they feel before you explore further.',
          'If fish games are new to you, read [how fish table games work](/guides/how-fish-table-games-work) before you try one. It explains aiming, bullets and fish values in plain English, and why a fast trigger finger can empty a balance quickly.',
        ],
      },
      {
        id: 'getting-access',
        heading: 'How to get started with Game Vault on 99Sweepstakes',
        paragraphs: [
          'You do not create a Game Vault account by yourself on this site, and you do not need to hunt for a download. The process is short:',
        ],
        list: {
          ordered: true,
          items: [
            'Open the Game Vault page and tap Play Now, or leave your WhatsApp number in the form.',
            'Our team sets up your Game Vault login and tells you the current way to access the game.',
            'Make your first deposit. The minimum deposit is $10, and a 100% bonus applies to your first deposit.',
            'Choose a game in the lobby and play by the house rules.',
          ],
        },
        after: [
          'If anything is unclear at any step, support is available 24/7 through the form on the game page or at support@99sweepstakes.com. Asking first is always better than guessing, especially about deposits.',
        ],
      },
      {
        id: 'house-rules',
        heading: 'The house rules that apply to Game Vault',
        paragraphs: [
          'Game Vault does not have its own separate rule set on 99Sweepstakes. One set of house rules covers every game, so the points below apply here exactly as they do on any other platform:',
        ],
        list: {
          items: [
            'First deposit: a 100% bonus, with a $10 minimum deposit.',
            '100-50 Rule: every deposit receives a 100% bonus and any winnings are shared 50/50 between you and the game.',
            'No Bonus Rule: no bonus is added, and you can cash out up to 3x your current deposit (for example, $10 can become a cash-out of up to $30).',
            'Free plays, jackpots and free spins won inside a game redeem at a 10% rate.',
            'Points over the maximum limit are wiped out and paid at 10%.',
          ],
        },
        after: [
          'Before your first deposit, read the [full game rules](/rules) so you know which option you are playing under and what the cash-out limits are. It takes a few minutes and avoids most surprises later.',
        ],
      },
      {
        id: 'redemptions',
        heading: 'What to expect when you redeem',
        paragraphs: [
          'Redemptions follow the same system rules on every game. Each redemption request needs a minimum $10 deposit and at least 20–25 minutes of gameplay, and back-to-back redemptions are not allowed. If you reach the maximum redemption limit, your next redemption is allowed after 24 hours.',
          'In practice, that means a Game Vault session is not something to rush. Plan to play for a while, keep an eye on your balance and do not deposit again just to make a redemption request go faster. As you keep playing, your level increases and so does your redemption limit.',
          'For a step-by-step walk through the redemption side, see [how redemptions work at 99Sweepstakes](/blog/how-cash-app-withdrawals-work).',
        ],
      },
      {
        id: 'first-session',
        heading: 'Tips for your first Game Vault session',
        paragraphs: ['A few simple habits make a first session calmer and easier to follow:'],
        list: {
          items: [
            'Set a budget before you log in and treat it as money spent on entertainment.',
            'Start with one slot you like the look of, then try a fish game once you understand how quickly shots use credits.',
            'Read a game’s on-screen information before you play it; controls and features differ from title to title.',
            'Take short breaks and check your balance between games rather than in the middle of a streak.',
            'Stop when your budget is used, even if you feel close to a win. Results are not due to anyone.',
          ],
        },
        after: [
          'More ideas for keeping track of what you spend are in our [tips for managing your game balance](/blog/top-5-strategies-for-maximizing-sweeps-coins).',
        ],
      },
      {
        id: 'staying-safe',
        heading: 'Downloads, logins and staying safe',
        paragraphs: [
          'Searches for Game Vault 999 turn up a lot of unofficial download pages and people offering logins. On 99Sweepstakes you do not need any of them: the team gives you your login and the current access instructions.',
          'Only follow instructions you received through the Play Now form, the WhatsApp contact or the support email listed on 99Sweepstakes. Do not share your login with anyone, and if a payment instruction ever looks unusual, stop and contact support before you send anything. For a quick list of red flags on download sites, see [how to tell an official APK route from an unofficial one](/guides/fire-kirin-official-download).',
          'New to this kind of site in general? [What is a sweepstakes casino](/guides/what-is-a-sweepstakes-casino) explains the model, and our walkthrough on [getting your login and making a first deposit](/blog/complete-guide-to-sweepstakes-casinos) covers the first login, deposit and redemption in order.',
        ],
      },
      {
        id: 'other-games',
        heading: 'If Game Vault is not for you',
        paragraphs: [
          'Every platform has its own lobby and its own feel, so it is normal to prefer one over another. The [complete list of sweepstakes games](/games) shows everything you can play, including [Orion Stars](/games/orion-stars) and the galaxy-themed [Milky Way](/games/milky-way), all under the same rules as Game Vault.',
          'Trying to decide between two versions of the same platform instead? Our [Juwa 777 vs Juwa 2.0 comparison](/guides/juwa-777-vs-juwa-2) shows how to choose when the rules are identical and only the lobby and games differ.',
        ],
      },
      {
        id: 'play-responsibly',
        heading: 'Play responsibly',
        paragraphs: [
          'Game Vault is entertainment, not a way to make money. Decide your limits before you start, take breaks and stop if it stops being fun. 99Sweepstakes is for players aged 18+, availability varies by state, and you can find tools and advice on our [responsible gaming page](/responsible-gaming).',
        ],
      },
    ],
    faqs: [
      {
        id: 'same-game',
        question: 'Is Game Vault 999 the same as Game Vault?',
        answer:
          'Game Vault 999 is a common search name for Game Vault. On 99Sweepstakes it is listed simply as Game Vault, with its official logo.',
      },
      {
        id: 'games',
        question: 'What kind of games does Game Vault have?',
        answer:
          'Game Vault has a large library of sweepstakes slots, fish games and keno-style titles.',
      },
      {
        id: 'start',
        question: 'How do I get a Game Vault account on 99Sweepstakes?',
        answer:
          'Tap Play Now on the Game Vault page or leave your WhatsApp number there. Our team sets up your login and tells you how to access the game. The minimum deposit is $10.',
      },
      {
        id: 'rules',
        question: 'Does Game Vault have different rules from other games?',
        answer:
          'No. The same house rules apply to every game on 99Sweepstakes, including the 100% first deposit bonus, the 100-50 Rule or the No Bonus Rule, and the same redemption rules.',
      },
      {
        id: 'redeem',
        question: 'When can I redeem on Game Vault?',
        answer:
          'Each redemption request needs a minimum $10 deposit and at least 20–25 minutes of gameplay, and back-to-back redemptions are not allowed. See the house rules for the cash-out limits.',
      },
    ],
    relatedGuides: [
      'how-fish-table-games-work',
      'what-is-a-sweepstakes-casino',
      'juwa-777-vs-juwa-2',
      'ultra-panda-now-ultra-thunder',
    ],
    onlyGame: 'game-vault',
    relatedGames: ['game-vault', 'orion-stars', 'milky-way'],
    relatedPosts: [
      'complete-guide-to-sweepstakes-casinos',
      'how-cash-app-withdrawals-work',
      'top-5-strategies-for-maximizing-sweeps-coins',
    ],
    ...feature('game-vault-999-guide'),
    imageAlt:
      'Official Game Vault logo in a white frame with gold coins on a purple background, next to the 99Sweepstakes logo and the title Game Vault 999 Guide',
  },
  {
    slug: 'ultra-panda-now-ultra-thunder',
    title: 'Ultra Panda Is Now Ultra Thunder',
    seoTitle: 'Ultra Panda Now Ultra Thunder: What Changed | 99Sweepstakes',
    metaDescription:
      'Ultra Panda is now called Ultra Thunder on 99Sweepstakes. What the rename changed, what stayed the same, and how to get access and play safely.',
    summary:
      'The game players knew as Ultra Panda has a new name. What changed, what stayed the same and how to get access on 99Sweepstakes.',
    datePublished: '2026-12-04',
    dateModified: '2026-12-04',
    readingMinutes: 6,
    sections: [
      {
        id: 'short-version',
        heading: 'The short version',
        paragraphs: [
          'Ultra Thunder is the new name of the game many players know as Ultra Panda, Ultra Panda 777 or the Ultra Panda club. On 99Sweepstakes it is one game under one name now: Ultra Thunder. The lobby of fish shooting games and slot titles is still there, access still runs through our support team, and the same house rules apply as before.',
          'This guide explains the rename itself: what is different, what is not, what happens to old links and bookmarks, and what to say when you ask for access. If you already know all that and just want to play, the [Ultra Thunder game page](/games/ultra-thunder) is where you request your login.',
        ],
      },
      {
        id: 'what-changed',
        heading: 'What actually changed',
        paragraphs: [
          'Two things changed on 99Sweepstakes, and both are about names rather than gameplay:',
        ],
        list: {
          items: [
            'The name. The game is listed as Ultra Thunder across the site: in the game catalogue, on the home page and on its own game page. The old name still appears next to it, as "formerly Ultra Panda", so players who know the game by that name can still recognise it.',
            'The page address. The game page now lives at /games/ultra-thunder. The old Ultra Panda page address sends you there automatically with a permanent (301) redirect, so an old bookmark or a link shared before the rename still lands on the right page.',
          ],
        },
        after: [
          'A permanent redirect also tells search engines that the Ultra Panda page has moved to Ultra Thunder. Nothing on the site was split into two games, and there is no separate Ultra Panda page to keep track of.',
        ],
      },
      {
        id: 'what-stayed-the-same',
        heading: 'What stayed the same',
        paragraphs: [
          'For players, the more useful part of the news is how much did not change. On 99Sweepstakes:',
        ],
        list: {
          items: [
            'The game library you know is still here: fish shooting games and slot titles in one lobby.',
            'You still do not create the account yourself. Our team sets up your login.',
            'The minimum deposit is still $10, and the first deposit still gets a 100% bonus.',
            'The house rules are the same rules that cover every game on the site, Ultra Thunder included.',
            'Support is still available 24/7 through the Play Now form, the WhatsApp contact or support@99sweepstakes.com.',
          ],
        },
      },
      {
        id: 'names-you-may-see',
        heading: 'Ultra Panda, Ultra Panda 777, Ultra Thunder: one game',
        paragraphs: [
          'Players use several names for this game, and it is easy to think they are different platforms. On 99Sweepstakes they all point to the same place. Ultra Panda 777 and the Ultra Panda club are common ways people refer to the old name, and Ultra Thunder is the current one. That is why the game page heading shows both names side by side.',
          'If you see a different name elsewhere, do not assume it is a new or extra game. Check the game list on our site, and if you are still unsure, ask support which game you are being offered before you deposit anything.',
        ],
      },
      {
        id: 'getting-access',
        heading: 'How to get access to Ultra Thunder through the team',
        paragraphs: [
          'Getting started works the same way it did under the old name. There is no public sign-up form for the game itself:',
        ],
        list: {
          ordered: true,
          items: [
            'Open the Ultra Thunder page and tap Play Now, or leave your WhatsApp number in the form there.',
            'Tell the team you want Ultra Thunder. If it helps, mention that you knew it as Ultra Panda, so there is no confusion about which game you mean.',
            'Our team sets up your Ultra Thunder login and tells you how to access the game.',
            'Make your deposit (from $10) and choose a game in the lobby.',
          ],
        },
        after: [
          'If this is your first time on a site like ours, our guide on [how to get a game login from our team](/blog/complete-guide-to-sweepstakes-casinos) walks through the first login, deposit and redemption in order.',
        ],
      },
      {
        id: 'played-before',
        heading: 'If you played Ultra Panda before',
        paragraphs: [
          'If you previously looked for an Ultra Panda login, the same 99Sweepstakes support team can set up your Ultra Thunder account. It does not promise that older details will carry over unchanged, so do not guess. Contact support, say that you played under the old name, and follow the instructions you are given.',
          'Two account rules are worth knowing: keeping a good activity record helps your account process smoothly, and if an account is flagged as "at risk", an update is mandatory.',
        ],
      },
      {
        id: 'links-and-safety',
        heading: 'Old links, mobile sites and staying safe',
        paragraphs: [
          'Searches for an Ultra Panda link or an Ultra Panda mobile site can turn up pages that have nothing to do with us, some of them offering logins or downloads. You do not need any of them to play on 99Sweepstakes: the team gives you your login and the current access instructions directly.',
          'A simple rule keeps you safe. Only act on instructions that come through the Play Now form, the WhatsApp contact or the support email on 99Sweepstakes. Never share your login, and if a payment request looks different from what you expected, pause and check with support first.',
        ],
      },
      {
        id: 'house-rules',
        heading: 'The rules did not change with the name',
        paragraphs: [
          'Ultra Thunder has no rule set of its own. One set of house rules covers every game on 99Sweepstakes, so the headline points are exactly what they were under the old name:',
        ],
        list: {
          items: [
            '100-50 Rule: every deposit gets a 100% bonus, and winnings are shared 50/50 between you and the game.',
            'No Bonus Rule: no bonus is added, and you can cash out up to 3x your current deposit.',
            'Each redemption request needs a minimum $10 deposit and at least 20–25 minutes of gameplay, with no back-to-back redemptions.',
            'Free plays, jackpots and free spins won inside a game redeem at a 10% rate.',
          ],
        },
        after: [
          'The [complete house rules](/rules) list the cash-out limits and examples in full, and [how redemptions work at 99Sweepstakes](/blog/how-cash-app-withdrawals-work) explains the redemption side step by step.',
        ],
      },
      {
        id: 'other-renamed-games',
        heading: 'Other games that changed name',
        paragraphs: [
          'Ultra Thunder is not the only game on the site with a new name. [Dragon Fury](/games/dragon-fury) was formerly V-Blink, [Royal Treasure](/games/royal-treasure) was formerly Golden Treasure, and [Estar](/games/estar) was formerly E-Game. Each game page shows the former name once, and the old addresses redirect to the new pages in the same way.',
          'Ultra Thunder mixes fish games and slots, so if fish shooting games are new to you, [our explainer on how fish tables work](/guides/how-fish-table-games-work) covers aiming, bullets and fish values first. If you are choosing between two versions of one platform rather than one game with two names, the [Juwa 777 vs Juwa 2.0 comparison](/guides/juwa-777-vs-juwa-2) is the better read. You can also browse [every sweepstakes game we offer](/games).',
        ],
      },
      {
        id: 'play-responsibly',
        heading: 'Play responsibly',
        paragraphs: [
          'A new name does not change what this is: entertainment, not a way to make money. Set a budget before you log in, take breaks and stop when it stops being fun. Our [tips for managing your game balance](/blog/top-5-strategies-for-maximizing-sweeps-coins) can help you keep track. 99Sweepstakes is for players aged 18+, availability varies by state, and support tools are on our [responsible gaming page](/responsible-gaming).',
        ],
      },
    ],
    faqs: [
      {
        id: 'same-game',
        question: 'Is Ultra Thunder the same game as Ultra Panda?',
        answer:
          'Yes. On 99Sweepstakes, Ultra Thunder is the new name of the game formerly known as Ultra Panda, also searched as Ultra Panda 777 or the Ultra Panda club. The fish games and slots lobby is still there.',
      },
      {
        id: 'old-bookmark',
        question: 'Will my old Ultra Panda bookmark still work?',
        answer:
          'Yes. The old Ultra Panda page address on 99Sweepstakes permanently redirects to the Ultra Thunder page, so old bookmarks and links open the current page.',
      },
      {
        id: 'new-login',
        question: 'Do I need a new login after the rename?',
        answer:
          'Ask support. The same 99Sweepstakes support team sets up Ultra Thunder accounts and will tell you what you need. Tap Play Now on the Ultra Thunder page or leave your WhatsApp number there.',
      },
      {
        id: 'rules-changed',
        question: 'Did the house rules change when Ultra Panda became Ultra Thunder?',
        answer:
          'No. The same house rules cover every game on 99Sweepstakes, including the 100% first deposit bonus, the 100-50 Rule or the No Bonus Rule, and the redemption rules.',
      },
      {
        id: 'other-renames',
        question: 'Which other games on 99Sweepstakes have new names?',
        answer:
          'Dragon Fury was formerly V-Blink, Royal Treasure was formerly Golden Treasure and Estar was formerly E-Game. Their old page addresses redirect to the new ones.',
      },
    ],
    relatedGuides: ['how-fish-table-games-work', 'juwa-777-vs-juwa-2', 'game-vault-999-guide'],
    onlyGame: 'ultra-thunder',
    relatedGames: ['ultra-thunder', 'dragon-fury', 'royal-treasure'],
    relatedPosts: [
      'complete-guide-to-sweepstakes-casinos',
      'how-cash-app-withdrawals-work',
      'top-5-strategies-for-maximizing-sweeps-coins',
    ],
    ...feature('ultra-panda-now-ultra-thunder'),
    imageAlt:
      'Official Ultra Panda logo artwork used for Ultra Thunder, in a white frame with gold coins on a purple background, next to the 99Sweepstakes logo and the title Ultra Panda Is Now Ultra Thunder',
  },
  {
    slug: 'fire-kirin-official-download',
    title: 'Fire Kirin APK: How to Get Fire Kirin the Official Way',
    seoTitle: 'Fire Kirin APK: Official Download Guide | 99Sweepstakes',
    metaDescription:
      'Looking for the Fire Kirin APK or a Fire Kirin 777 download for Android? How to get Fire Kirin safely through the 99Sweepstakes team, and what to avoid.',
    summary:
      'Why you do not need a random Fire Kirin APK, how the 99Sweepstakes team gives you official access, and how to spot unofficial download sites.',
    datePublished: '2026-12-09',
    dateModified: '2026-12-09',
    readingMinutes: 6,
    sections: [
      {
        id: 'in-short',
        heading: 'The Fire Kirin APK in short',
        paragraphs: [
          'If you searched for the Fire Kirin APK, you probably want one thing: a working way to open Fire Kirin on your phone. On 99Sweepstakes you do not need to find a file yourself. Our team sets up your Fire Kirin login and tells you the current, official way to access the game, so the only download decision you make is one the team has confirmed for you.',
          'Below: what the APK is, the official steps, playing on Android and how to spot unofficial download sites. We do not host any Fire Kirin files on this site, and we do not link to download pages run by anyone else.',
        ],
      },
      {
        id: 'what-the-apk-is',
        heading: 'What people mean by the Fire Kirin APK',
        paragraphs: [
          'APK stands for Android Package, the file type Android phones use to install apps. When an app is installed from a file instead of an app store, the phone trusts whoever made that file, so the source matters far more than the name: two files can both be called "Fire Kirin" and come from completely different people.',
          'Players also search for a "Fire Kirin 777 download". Fire Kirin 777 is simply the name many people use for Fire Kirin, the fish table game platform with shooting-style fish games and slots in one lobby. It is not a separate game with its own installer on 99Sweepstakes; it is the same platform described on our [Fire Kirin game page](/games/fire-kirin).',
        ],
      },
      {
        id: 'official-path',
        heading: 'How to get Fire Kirin through 99Sweepstakes',
        paragraphs: [
          'The official route is short, and it starts with a person on our team rather than with a download button:',
        ],
        list: {
          ordered: true,
          items: [
            'Open the [Fire Kirin page](/games/fire-kirin) and tap Play Now, or leave your WhatsApp number in the form there.',
            'Our team contacts you, sets up your Fire Kirin login and tells you the current way to open the game on the device you use.',
            'If the team gives you an app or link, use exactly that one. Do not swap it for a file you found elsewhere because it looks newer.',
            'Sign in with the details the team gave you and keep them private.',
            'Before you add money, confirm the deposit and the bonus rule with support. The minimum deposit is $10.',
          ],
        },
        after: [
          'If any step is unclear, support is available 24/7 through the form on the game page or at support@99sweepstakes.com.',
        ],
      },
      {
        id: 'android',
        heading: 'Playing Fire Kirin online on Android',
        paragraphs: [
          'Many players want to play Fire Kirin online on an Android phone, which is exactly why "Fire Kirin 777 download for Android" is such a common search. The safe answer is the same as for any device: tell the team you are on Android when you ask for your login, and they will tell you the current way to open Fire Kirin on it.',
          'Access instructions can change, so we do not print install steps or version numbers that could go out of date. The rule behind them stays the same: instructions should reach you through the Play Now form, the WhatsApp contact or the support email listed on 99Sweepstakes, never through a comment, a group or a stranger’s message. If your phone shows a warning before installing something, stop and check with support.',
        ],
      },
      {
        id: 'unofficial-sites',
        heading: 'Why we warn against unofficial APK sites',
        paragraphs: [
          'Search results for a Fire Kirin APK are often full of third-party download pages. None of them can set up a Fire Kirin account for you on 99Sweepstakes, and we cannot vouch for what their files contain or where they ask you to send money. Some typical warning signs:',
        ],
        list: {
          items: [
            'The page promises free credits, guaranteed wins or a "hack" if you install its version.',
            'It asks for your login details, or offers to sell you a ready-made account.',
            'The file name or version changes every time you visit, or the page pushes you to install more apps first.',
            'Payment instructions come from the download page or from someone you have never dealt with before.',
            'It uses the Fire Kirin logo but has no link back to the team that actually set up your account.',
          ],
        },
        after: [
          'You do not need to judge which unofficial site is least risky. Skip them all and get access only from the team that manages your account.',
        ],
      },
      {
        id: 'before-you-install',
        heading: 'A short checklist before you install anything',
        paragraphs: [
          'Run through these questions whenever an app or link for Fire Kirin reaches you:',
        ],
        list: {
          items: [
            'Did it come from the 99Sweepstakes team, through a contact you started from this site?',
            'Does it match what support told you to expect for your device?',
            'Is anyone asking for your password, or for a payment, as part of the install?',
          ],
        },
        after: [
          'If the answer to the first two is not a clear yes, or the third is yes, do not install it. Message support, name Fire Kirin and describe what you received.',
        ],
      },
      {
        id: 'once-you-are-in',
        heading: 'Once you have access: login, deposits and house rules',
        paragraphs: [
          'Getting the app or link is only the first part. Day-to-day sign-in questions, such as a login that stops working, are covered on the [Fire Kirin 777 login page](/games/fire-kirin). When you are ready to fund your account, our [step-by-step deposit guide](/guides/fire-kirin-how-to-add-money) explains the $10 minimum, the 100% first-deposit bonus and what to confirm with support before you pay.',
          'Fire Kirin has no separate rule set here. The same [house rules](/rules) cover every game on the site, including the 100-50 Rule, the No Bonus Rule and the redemption conditions: a minimum $10 deposit for each redemption request, at least 20–25 minutes of gameplay and no back-to-back redemptions. [How redemptions work at 99Sweepstakes](/blog/how-cash-app-withdrawals-work) walks through that side in more detail.',
          'New to fish tables? [How fish table games work](/guides/how-fish-table-games-work) explains why every shot uses credits, and [Fire Kirin on 99Sweepstakes: what to know](/blog/new-game-alert-fire-kirin-now-live) gives a quick overview of the platform.',
        ],
      },
      {
        id: 'if-something-looks-wrong',
        heading: 'If you already installed an unofficial file',
        paragraphs: [
          'If you installed a Fire Kirin file from somewhere else, do not enter your 99Sweepstakes login into it and do not send any payment it asks for. Contact support, explain what you installed and where it came from, and ask for the current official access path. If you think someone may have your login details, tell support straight away so the account can be checked.',
        ],
      },
      {
        id: 'other-platforms',
        heading: 'Other platforms, same approach',
        paragraphs: [
          'The same official-access habit works for every platform on the site. Our [Game Vault 999 guide](/guides/game-vault-999-guide) covers getting started there, and [Juwa 2.0](/games/juwa2), [Orion Stars](/games/orion-stars), [Estar](/games/estar) and [Royal Treasure](/games/royal-treasure) also offer fish games alongside slots. Ready to redeem on any of them? [Our cash-out guide](/guides/how-to-cash-out-sweepstakes-games) covers the steps. Every option is on the [full games list](/games), and if the whole model is new to you, [what a sweepstakes casino is](/guides/what-is-a-sweepstakes-casino) explains the background.',
        ],
      },
      {
        id: 'play-responsibly',
        heading: 'Play responsibly',
        paragraphs: [
          'Fire Kirin is entertainment, not a way to make money, and there is no guarantee of winning. 99Sweepstakes is for players aged 18 and over, and availability varies by state. Set a budget before you start, take breaks and use our [responsible gaming](/responsible-gaming) tools if you need them.',
        ],
      },
    ],
    faqs: [
      {
        id: 'apk-link',
        question: 'Does 99Sweepstakes have a Fire Kirin APK download link?',
        answer:
          'We do not host Fire Kirin files on this website. Tap Play Now on the Fire Kirin page or leave your WhatsApp number, and our team sets up your login and tells you the current official way to open the game.',
      },
      {
        id: 'android',
        question: 'Can I play Fire Kirin online on an Android phone?',
        answer:
          'Tell our team you use Android when you ask for your login. They will tell you the current way to access Fire Kirin on your device. Only follow instructions that reach you through the contact details on 99Sweepstakes.',
      },
      {
        id: 'fk-777-download',
        question: 'Is a Fire Kirin 777 download different from Fire Kirin?',
        answer:
          'No. Fire Kirin 777 is a common search name for Fire Kirin. On 99Sweepstakes it is the same fish table game platform, and access comes from our team rather than from a separate download.',
      },
      {
        id: 'third-party-apk',
        question: 'Is it safe to get the Fire Kirin APK from another website?',
        answer:
          'We cannot vouch for files from other websites, and they cannot set up a 99Sweepstakes account for you. Use only the access the 99Sweepstakes team gives you.',
      },
      {
        id: 'sent-a-file',
        question: 'Someone sent me a Fire Kirin file. Should I install it?',
        answer:
          'Not unless it came from the 99Sweepstakes team through a contact you started from this site. If you are unsure, message support and describe what you received before you open it.',
      },
    ],
    relatedGuides: [
      'fire-kirin-how-to-add-money',
      'how-fish-table-games-work',
      'game-vault-999-guide',
      'what-is-a-sweepstakes-casino',
      'vblink-now-dragon-fury',
    ],
    onlyGame: 'fire-kirin',
    relatedGames: ['fire-kirin', 'juwa2', 'orion-stars'],
    relatedPosts: [
      'new-game-alert-fire-kirin-now-live',
      'how-cash-app-withdrawals-work',
      'complete-guide-to-sweepstakes-casinos',
    ],
    ...feature('fire-kirin-official-download'),
    imageAlt:
      'Official Fire Kirin logo in a white frame with gold coins on a purple background, next to the 99Sweepstakes logo and the title Fire Kirin APK: The Official Way',
  },
  {
    slug: 'how-to-cash-out-sweepstakes-games',
    title: 'How to Cash Out Sweepstakes Games',
    seoTitle: 'How to Cash Out Fish Table Games Online | 99Sweepstakes',
    metaDescription:
      'How cashing out works on 99Sweepstakes fish table and sweepstakes games: what to check first, the published limits, payout methods and how a request goes.',
    summary:
      'What to check before you ask, how much the house rules let you redeem and how a cash-out request goes, step by step, on every game.',
    datePublished: '2026-12-11',
    dateModified: '2026-12-11',
    readingMinutes: 7,
    sections: [
      {
        id: 'in-short',
        heading: 'Cashing out in short',
        paragraphs: [
          'Cashing out on 99Sweepstakes follows one set of published [house rules](/rules), whichever game you play. Before a request you need a $10 deposit behind it and at least 20–25 minutes of gameplay, you cannot send requests back to back, and the amount you can redeem depends on the rule your deposit was made under. You ask the 99Sweepstakes team for the cash-out, and the team confirms which payout options are available to you.',
          'This guide walks through each of those points in the order you meet them. If anything here ever differs from the rules page, the rules page is the one to trust.',
        ],
      },
      {
        id: 'real-money-and-cash-app',
        heading: 'What "real money" and "Cash App" mean here',
        paragraphs: [
          'Many players look for a fish table game online with real money cash-outs, often with Cash App in mind. Here is the honest version for 99Sweepstakes. The games are sweepstakes-style games for entertainment, and the house rules let you redeem eligible winnings within set limits. There is no guarantee of winning, and nothing on the site promises that you will come out ahead.',
          'Cash App is a payment app, not a game. Our house rules do not list payout methods, so we do not promise Cash App or any other single method here. Before your first deposit, ask the team which options are available to you, and only use a method confirmed through the contact details on 99Sweepstakes.',
          'There is also no separate "cash-out app" to download. If a website offers a fish table game with a Cash App download, it is not something 99Sweepstakes provides. Our [guide to getting Fire Kirin the official way](/guides/fire-kirin-official-download) explains how access really works and how to spot unofficial download pages.',
        ],
      },
      {
        id: 'before-you-ask',
        heading: 'Before you ask for a cash-out',
        paragraphs: [
          'The system rules apply to every redemption request on every game. Check these first and most requests go through without back-and-forth:',
        ],
        list: {
          items: [
            'A minimum $10 deposit is required for each redemption request.',
            'At least 20–25 minutes of gameplay is required before redemption.',
            'Back-to-back redemptions are not allowed.',
            'If you reach the maximum redemption limit, your next redemption is allowed after 24 hours.',
            'If an account is flagged as "at risk", an update is mandatory.',
          ],
        },
        after: [
          'The rules also note that a good activity record keeps processing smooth. In practice that means using a login only you use and keeping to the conditions above, such as never sending back-to-back requests.',
        ],
      },
      {
        id: 'how-much',
        heading: 'How much you can cash out',
        paragraphs: [
          'The amount depends on which rule applies to your deposit, so confirm the rule with support before you pay. Our [Fire Kirin deposit guide](/guides/fire-kirin-how-to-add-money) shows how to ask, and the same approach works on every platform.',
        ],
        list: {
          items: [
            'After a first deposit (which gets a 100% bonus), you can redeem winnings from a minimum of $30 up to a maximum of $300 within 24 hours.',
            '100-50 Rule: every deposit receives a 100% bonus and winnings are shared 50/50 between you and the game. The cash-out limit is $300/$150 within 24 hours. In the rules example, a $10 deposit becomes $20 to play with, and a $100 win pays you $50.',
            'No Bonus Rule: no bonus is added, and you can cash out up to 3x your current deposit, so up to $30 on $10 or up to $60 on $20.',
            'Under both rules, points over the maximum limit are wiped out and paid at 10%.',
            'Free plays, jackpots and free spins won inside a game redeem at 10%, so $100 won with free play cashes out as $10, with no minimum withdrawal for those amounts.',
            'Refer & Earn: the referral bonus is 10% redeemable.',
          ],
        },
        after: [
          'The rules add that your redemption limit rises as your level increases with continued play. The [free spins and bonuses page](/free-spin) sums up the bonus and free-play terms, and for the numbers on one screen, keep our [redemption limits quick reference](/blog/how-cash-app-withdrawals-work) handy.',
        ],
      },
      {
        id: 'step-by-step',
        heading: 'How to request a cash-out, step by step',
        paragraphs: ['A typical request goes like this:'],
        list: {
          ordered: true,
          items: [
            'Check which rule your deposit was made under: the 100-50 Rule or the No Bonus Rule.',
            'Make sure you have played for at least 20–25 minutes since that deposit, and that your last request was not the one just before this one.',
            'Work out a realistic amount using the limits above, remembering the 24-hour windows.',
            'Contact the 99Sweepstakes team through the Play Now form or WhatsApp contact on your game page, or email support@99sweepstakes.com. Say which game you played and how much you want to redeem.',
            'Confirm the payout method the team offers you, and check the details before you reply.',
          ],
        },
        after: [
          'The rules say redemptions are processed instantly, and support is available 24/7 if something does not look right.',
        ],
      },
      {
        id: 'fish-tables-and-fire-kirin',
        heading: 'Cashing out from Fire Kirin and other fish tables',
        paragraphs: [
          'Players often search for a Fire Kirin cash out as if each platform had its own system. On 99Sweepstakes it does not: [Fire Kirin](/games/fire-kirin), [Orion Stars](/games/orion-stars), [Juwa 2.0](/games/juwa2), [Estar](/games/estar), [Royal Treasure](/games/royal-treasure) and every other title on the [games list](/games) use the same house rules, so the steps above are the same wherever you play.',
          'What does differ is how quickly a balance moves. In a fish game every shot uses credits whether it hits or misses, which our explainer on [how fish table games work](/guides/how-fish-table-games-work) covers in detail, and our [guide to the sweepstakes fish game category](/guides/sweepstakes-fish-games) lists the platforms that offer fish tables. Deciding on a cash-out target before you start makes it easier to stop at the right time.',
        ],
      },
      {
        id: 'if-it-waits',
        heading: 'Why a request might have to wait',
        paragraphs: [
          'Most delays come straight from the system rules, so check these before you chase support:',
        ],
        list: {
          items: [
            'Your session was shorter than 20–25 minutes.',
            'You asked again straight after your last redemption.',
            'You already reached the maximum limit, so the next request opens after 24 hours.',
            'There was no $10 deposit behind the request.',
            'Your account was flagged and needs the mandatory update.',
          ],
        },
        after: [
          'If none of these fit, message support with your game name and the time of your request.',
        ],
      },
      {
        id: 'stay-safe',
        heading: 'Keep your cash-out safe',
        paragraphs: [
          'Only the 99Sweepstakes team can process a cash-out on your account. Be wary of anyone in a comment, group or private message who offers to cash out for you, asks for your login, or says you must send a fee before you can redeem. Keep your login private, and if a payment instruction looks unusual, stop and contact support through the details on this site first.',
        ],
      },
      {
        id: 'related-reading',
        heading: 'Related reading',
        paragraphs: [
          'New to the model? [What a sweepstakes casino is](/guides/what-is-a-sweepstakes-casino) explains the background. To plan sessions around the 24-hour windows, see [five habits for making your balance last](/blog/top-5-strategies-for-maximizing-sweeps-coins), and if you invite friends, the [referral program tips](/blog/referral-program-tips-for-affiliates) cover Refer & Earn.',
        ],
      },
      {
        id: 'play-responsibly',
        heading: 'Play responsibly',
        paragraphs: [
          'Treat every game as entertainment, not a way to make money. 99Sweepstakes is for players aged 18 and over, and availability varies by state. Set a budget before you deposit, take breaks and use our [responsible gaming](/responsible-gaming) tools if play stops being fun.',
        ],
      },
    ],
    faqs: [
      {
        id: 'cash-app',
        question: 'Can I cash out fish table games to Cash App?',
        answer:
          'Our house rules do not list payout methods, so we cannot promise Cash App. Ask the 99Sweepstakes team which payout options are available to you before you deposit, and only use a method confirmed through the contact details on this site.',
      },
      {
        id: 'how-soon',
        question: 'How soon after a deposit can I ask for a cash-out?',
        answer:
          'The rules require at least 20–25 minutes of gameplay before a redemption, and each redemption request needs a minimum $10 deposit behind it.',
      },
      {
        id: 'smallest-amount',
        question: 'What is the smallest amount I can cash out?',
        answer:
          'After a first deposit you can redeem from a minimum of $30 up to a maximum of $300 within 24 hours. Winnings from free plays, jackpots and free spins redeem at 10% with no minimum withdrawal.',
      },
      {
        id: 'over-limit',
        question: 'What happens to points over the cash-out limit?',
        answer:
          'Under both the 100-50 Rule and the No Bonus Rule, points over the maximum limit are wiped out and paid at 10%. Planning a realistic amount before you play helps you avoid this.',
      },
      {
        id: 'second-request',
        question: 'Can I send two cash-out requests in a row?',
        answer:
          'No. Back-to-back redemptions are not allowed, and once you reach the maximum redemption limit your next redemption is allowed after 24 hours.',
      },
      {
        id: 'fire-kirin-different',
        question: 'Are Fire Kirin cash-out rules different from other games?',
        answer:
          'No. Fire Kirin follows the same published house rules as every game on 99Sweepstakes, so the conditions and limits are the same whichever platform you play.',
      },
    ],
    relatedGuides: [
      'fire-kirin-how-to-add-money',
      'how-fish-table-games-work',
      'fire-kirin-official-download',
      'what-is-a-sweepstakes-casino',
    ],
    relatedGames: ['fire-kirin', 'orion-stars', 'juwa2'],
    relatedPosts: [
      'how-cash-app-withdrawals-work',
      'top-5-strategies-for-maximizing-sweeps-coins',
      'complete-guide-to-sweepstakes-casinos',
    ],
    ...feature('how-to-cash-out-sweepstakes-games'),
    imageAlt:
      'Pink and gold cartoon fish above gold dollar and star coins on a purple background, next to the 99Sweepstakes logo and the title How to Cash Out Sweepstakes Games',
  },
  {
    slug: 'sweepstakes-fish-games',
    title: 'Sweepstakes Fish Games: The Online Arcade-Style Category',
    seoTitle: 'Sweepstakes Fish Games: Online Arcade Guide | 99Sweepstakes',
    metaDescription:
      'What sweepstakes fish games are, how online fish games differ from a physical arcade, and which 99Sweepstakes game pages have fish tables alongside slots.',
    summary:
      'What sweepstakes fish games are, how online arcade-style fish tables differ from a physical arcade, and where to find fish tables on 99Sweepstakes.',
    datePublished: '2026-12-16',
    dateModified: '2026-12-16',
    readingMinutes: 6,
    sections: [
      {
        id: 'in-short',
        heading: 'Sweepstakes fish games in short',
        paragraphs: [
          'A sweepstakes fish game is an arcade-style shooting game played online on a sweepstakes platform. Fish swim across the screen, you aim a cannon and fire, and each catch adds credits to your balance. On 99Sweepstakes, fish games usually share a lobby with slots, so one login covers both.',
          'This guide maps the category: what these games are, why they are called arcade-style, how playing online differs from a physical arcade, and which game pages here offer fish tables. For how a round actually plays, our guide to [how fish table games work](/guides/how-fish-table-games-work) covers aiming, bullets, fish values and balance.',
        ],
      },
      {
        id: 'what-are-sweepstakes-fish-games',
        heading: 'What are sweepstakes fish games?',
        paragraphs: [
          'The "fish" part describes the game: an underwater shooter where you choose targets and decide when to fire. That hands-on style separates fish games from slots, where you pick a stake, press spin and let the reels decide.',
          'The "sweepstakes" part describes how the games are offered. The games on 99Sweepstakes are sweepstakes-style games for entertainment, played under one set of published [house rules](/rules) covering deposits, bonuses and redemptions. If the model is new to you, [what a sweepstakes casino is](/guides/what-is-a-sweepstakes-casino) explains how it differs from a traditional real-money casino and a social casino.',
          'Together, a sweepstakes fish game is an arcade-style fish shooter offered on a sweepstakes platform. The sweepstakes side adds the account, the bonus and the redemption rules around the game.',
        ],
      },
      {
        id: 'arcade-style',
        heading: 'Why fish games are called arcade-style',
        paragraphs: [
          'Our fish table guide traces the name "fish table" back to the physical arcade cabinets these games copy, where several players stand around one shared screen and shoot at the same fish. Online versions keep that look and feel: bright underwater scenes, quick action and controls you work with a finger or cursor.',
          'People searching for a sweepstakes fish game arcade room are often picturing that arcade style rather than a building. Here, the arcade-style part lives inside online lobbies. [Orion Stars](/games/orion-stars), for example, puts fish games, slots and arcade-style titles in one lobby.',
        ],
      },
      {
        id: 'online-vs-physical-arcade',
        heading: 'Online fish games versus a physical arcade',
        paragraphs: [
          'A physical arcade is somewhere you travel to, with cabinets on the floor. Online fish games differ in a few practical ways:',
        ],
        list: {
          items: [
            'You play on your own phone or computer instead of standing at a cabinet.',
            'You play through an account. On 99Sweepstakes our team sets up your login for the platform you choose.',
            'Fish games usually sit next to slots in the same lobby, so changing style does not mean finding another machine.',
            'Deposits, bonuses and redemptions follow written rules you can read before you play.',
          ],
        },
        after: [
          '99Sweepstakes is an online site only. It does not list physical locations, and this guide is not a directory of places to visit.',
        ],
      },
      {
        id: 'game-room-name',
        heading: 'What "Game Room" means on 99Sweepstakes',
        paragraphs: [
          'The word "room" can confuse, because on this site [Game Room](/games/game-room) is the name of one platform. Its page describes casino-style sweepstakes slots and fish games in a gold, Vegas-inspired lobby. It is an online game you open on your device, not a place, and the fish games inside it are the same arcade-style shooters described here.',
        ],
      },
      {
        id: 'fish-games-and-slots',
        heading: 'Fish games and slots in the same lobby',
        paragraphs: [
          'Most platforms on 99Sweepstakes mix fish games with slots, and a few add other styles. The difference that matters most for your balance is pace. On a slot, your balance changes when you spin. In a fish game, every shot uses credits whether it hits or misses, so a balance can move faster on a fish table than on a slot.',
          'Neither type is better. A short first session on each, watching how quickly your balance changes, is a sensible way to find the style you enjoy.',
        ],
      },
      {
        id: 'where-to-find-fish-tables',
        heading: 'Where to find fish tables on 99Sweepstakes',
        paragraphs: ['These game pages describe fish games or fish tables as part of their lobby:'],
        list: {
          items: [
            '[Fire Kirin](/games/fire-kirin): one of the best-known fish table game platforms, with shooting-style fish games alongside slots.',
            '[Orion Stars](/games/orion-stars): space-themed fish games, slots and arcade-style titles.',
            '[Juwa](/games/juwa): the original "Fabulous Juwa City" platform, known for slots and fish games.',
            '[Juwa 2.0](/games/juwa2): the refreshed Juwa, with an updated lobby and new slots and fish games.',
            '[Milky Way](/games/milky-way): galaxy-themed slots and fish games.',
            '[Game Vault](/games/game-vault): a large library of slots, fish games and keno-style titles.',
            '[Ultra Thunder](/games/ultra-thunder): fish shooting games and slot titles in one lobby.',
            '[Dragon Fury](/games/dragon-fury): fast, colourful slots and fish games.',
            '[Royal Treasure](/games/royal-treasure): a treasure-themed mix of slots and fish games.',
            '[Estar](/games/estar): slots and fish games with a gold-and-black style.',
            '[Vegas Sweeps](/games/vegas-sweeps): Las Vegas-style slots and fish tables.',
            '[Game Room](/games/game-room): casino-style sweepstakes slots and fish games.',
          ],
        },
        after: [
          '[Cash Machine](/games/cash-machine) is described as cash-themed slots and arcade games, without fish games, so it is not on this list. The [all games page](/games) shows every platform. The same house rules apply to every game, so you can choose a fish game platform on look and feel.',
        ],
      },
      {
        id: 'getting-started',
        heading: 'Getting started with online fish games',
        paragraphs: [
          'Starting a fish game here follows the same steps as any other game on the site:',
        ],
        list: {
          ordered: true,
          items: [
            'Pick a platform from the list above and open its game page.',
            'Tap Play Now or leave your WhatsApp number there. Our team sets up your login and tells you how to open the game.',
            'Make your first deposit. The minimum deposit is $10, and a 100% bonus applies on your first deposit.',
            'Try a fish table and a slot, start with small stakes and watch how quickly your balance changes.',
            'If you decide to redeem, follow [our cash-out walkthrough](/guides/how-to-cash-out-sweepstakes-games).',
          ],
        },
        after: [
          'For every step, including what to do if your login does not work, see our [step-by-step guide to getting a login and starting to play](/blog/complete-guide-to-sweepstakes-casinos). Support is available 24/7, and you can also email support@99sweepstakes.com.',
        ],
      },
      {
        id: 'rules',
        heading: 'The rules behind every fish game',
        paragraphs: [
          'Every platform above follows the same house rules: a 100% bonus on your first deposit, the 100-50 Rule or the No Bonus Rule, a minimum $10 deposit for each redemption request, at least 20–25 minutes of gameplay before a redemption, and no back-to-back redemptions. Read the full [game rules](/rules) before you deposit, and ask support which rule applies to your deposit.',
          '99Sweepstakes is for players aged 18 and over, and availability varies by state. Treat fish games as entertainment, not a way to make money: they are fast, so set a budget and a time limit first, and see our [responsible gaming](/responsible-gaming) page if play stops being fun.',
        ],
      },
    ],
    faqs: [
      {
        id: 'what-is',
        question: 'What is a sweepstakes fish game?',
        answer:
          'An arcade-style shooting game played online on a sweepstakes platform. You aim a cannon at fish swimming across the screen and fire, and catches add credits to your balance. On 99Sweepstakes, fish games usually share a lobby with slots and follow the same house rules as every other game.',
      },
      {
        id: 'arcade-room',
        question: 'Is a sweepstakes fish game arcade room a physical place?',
        answer:
          'Not on 99Sweepstakes. The arcade-style part refers to the kind of game, which copies the look and feel of arcade fish cabinets. You play online on your own phone or computer through a login our team sets up.',
      },
      {
        id: 'which-games',
        question: 'Which 99Sweepstakes games have fish tables?',
        answer:
          'Fish games or fish tables are part of the lobby on Fire Kirin, Orion Stars, Juwa, Juwa 2.0, Milky Way, Game Vault, Ultra Thunder, Dragon Fury, Royal Treasure, Estar, Vegas Sweeps and Game Room.',
      },
      {
        id: 'game-room',
        question: 'Is Game Room a physical venue?',
        answer:
          'No. On 99Sweepstakes, Game Room is the name of an online platform with casino-style sweepstakes slots and fish games.',
      },
      {
        id: 'slots-difference',
        question: 'How are online fish games different from slots?',
        answer:
          'In a slot you choose a stake and the reels decide the result. In a fish game you aim and fire yourself, and every shot uses credits whether it hits or misses, so your balance can move faster.',
      },
      {
        id: 'learn-to-play',
        question: 'Where can I learn how a fish table round works?',
        answer:
          'Our guide on how fish table games work explains the basic loop of a round, fish and bullet values, skill versus chance and managing your balance.',
      },
    ],
    relatedGuides: [
      'how-fish-table-games-work',
      'what-is-a-sweepstakes-casino',
      'how-to-cash-out-sweepstakes-games',
      'fire-kirin-how-to-add-money',
      'vblink-now-dragon-fury',
    ],
    relatedGames: ['fire-kirin', 'orion-stars', 'juwa2'],
    relatedPosts: [
      'complete-guide-to-sweepstakes-casinos',
      'understanding-rtp-what-every-player-should-know',
      'new-game-alert-fire-kirin-now-live',
    ],
    ...feature('sweepstakes-fish-games'),
    imageAlt:
      'Cartoon-style pink, gold and cyan fish with bubbles and a gold coin on a purple background, next to the 99Sweepstakes logo and the title Sweepstakes Fish Games',
  },
  {
    slug: 'vblink-now-dragon-fury',
    title: 'VBlink Is Now Dragon Fury',
    seoTitle: 'VBlink Download: VBlink Is Now Dragon Fury | 99Sweepstakes',
    metaDescription:
      'Looking for a VBlink download, the VBlink APK or VBlink online? VBlink is now Dragon Fury on 99Sweepstakes. Get official access through our team.',
    summary:
      'Searched for a VBlink download or the VBlink APK? It is now Dragon Fury on 99Sweepstakes. What changed and how to get official access through our team.',
    datePublished: '2026-12-23',
    dateModified: '2026-12-23',
    readingMinutes: 6,
    sections: [
      {
        id: 'short-version',
        heading: 'The short version',
        paragraphs: [
          'Searched for a VBlink download, a VBlink APK download or a way to play VBlink online? On 99Sweepstakes, V-Blink is now called Dragon Fury, and the old V-Blink page address on this site sends you straight to the Dragon Fury page.',
          'You do not need to hunt for a file either: our team sets up your Dragon Fury login and tells you the current, official way to open the game. Below: what the rename changed, what a VBlink download search means and how to get access safely. To request a login, use the [Dragon Fury game page](/games/dragon-fury).',
        ],
      },
      {
        id: 'what-changed',
        heading: 'What changed when VBlink became Dragon Fury',
        paragraphs: [
          'On 99Sweepstakes the change is about names and addresses, not about how you play:',
        ],
        list: {
          items: [
            'The name. The game is listed as Dragon Fury across the site, with "formerly V-Blink" shown next to it so players who remember VBlink can recognise it.',
            'The page address. The game page now lives at /games/dragon-fury, and the old V-Blink address redirects there permanently (a 301 redirect), so old bookmarks still open the right page.',
            'The logo. The game page uses the official Dragon Fury logo, which still carries the VBlink artwork.',
          ],
        },
        after: ['Nothing was split into two games.'],
      },
      {
        id: 'what-stayed-the-same',
        heading: 'What stayed the same',
        paragraphs: ['What did not change matters more than the new name:'],
        list: {
          items: [
            'Dragon Fury is still the fast, colourful sweepstakes platform with slots and fish games in one lobby.',
            'Our team still sets up your login; you do not create the account yourself.',
            'The minimum deposit is still $10, and the first deposit still gets a 100% bonus.',
            'The same house rules apply to Dragon Fury as to every other game on the site.',
            'Support is still available 24/7 through the Play Now form, WhatsApp or support@99sweepstakes.com.',
          ],
        },
      },
      {
        id: 'names-you-may-see',
        heading: 'V-Blink, VBlink, VBlink 777 and Dragon Fury: one game',
        paragraphs: [
          'The old name is written several ways: V-Blink on the site, VBlink as many players type it, and VBlink 777 as a common former-name search. On 99Sweepstakes all of these point to Dragon Fury, which is why the game page mentions the former name.',
          'If you see another spelling elsewhere, do not assume it is a new game. Check the [list of games on 99Sweepstakes](/games) or ask support before you deposit.',
        ],
      },
      {
        id: 'what-a-download-means',
        heading: 'What people mean by a VBlink download or VBlink APK',
        paragraphs: [
          'A download search usually means someone wants a working way to open the game on a phone. APK stands for Android Package, the file Android phones use to install apps. A file installed outside an app store is trusted only as far as its maker is, so the source matters more than the name on it.',
          'Many download searches still use the old name. We do not host game files on 99Sweepstakes or link to anyone else’s download pages; the team that sets up your account gives you the current way to open it.',
        ],
      },
      {
        id: 'getting-access',
        heading: 'How to get official access through the 99Sweepstakes team',
        paragraphs: ['The official route starts with a person on our team, not a download button:'],
        list: {
          ordered: true,
          items: [
            'Open the [Dragon Fury page](/games/dragon-fury) and tap Play Now, or leave your WhatsApp number in the form there.',
            'Say you want Dragon Fury, mention VBlink if that is the name you know, and tell the team your device, for example an Android phone.',
            'Our team sets up your login and tells you the current way to open the game on your device.',
            'If the team gives you an app or link, use exactly that one, not a file you found elsewhere.',
            'Sign in with the details the team gave you, keep them private, and deposit from $10.',
          ],
        },
        after: [
          'We do not print install steps that could go out of date. New here? Our [step-by-step guide to getting started](/blog/complete-guide-to-sweepstakes-casinos) covers the first login, deposit and redemption in order.',
        ],
      },
      {
        id: 'played-before',
        heading: 'If you played VBlink before',
        paragraphs: [
          'Do not assume that details you used somewhere else under the VBlink name will open Dragon Fury on 99Sweepstakes. Contact support, say you knew the game as VBlink, and follow their instructions. Under the account rules, a good activity record keeps processing smooth, and an account flagged as "at risk" needs a mandatory update.',
        ],
      },
      {
        id: 'unofficial-files',
        heading: 'Unofficial VBlink APK files and how to spot them',
        paragraphs: [
          'Searches for the old name can turn up sites and files that have nothing to do with us. They cannot set up an account here, and we cannot vouch for them. Warning signs include:',
        ],
        list: {
          items: [
            'Promises of free credits, guaranteed wins or a "hack".',
            'Requests for your login details, or offers to sell a ready-made account.',
            'Payment instructions from a download page or from someone you have never dealt with.',
            'VBlink or Dragon Fury branding with no link back to the team that set up your account.',
          ],
        },
        after: [
          'Only act on instructions that come through the Play Now form, WhatsApp or the support email on 99Sweepstakes. If you installed a file from elsewhere, do not enter your login into it; contact support instead. The same approach is covered in our guide on [getting Fire Kirin the official way](/guides/fire-kirin-official-download).',
        ],
      },
      {
        id: 'house-rules',
        heading: 'Deposits and house rules after the rename',
        paragraphs: [
          'One set of house rules covers every game on 99Sweepstakes, Dragon Fury included:',
        ],
        list: {
          items: [
            'The minimum deposit is $10, and your first deposit gets a 100% bonus.',
            '100-50 Rule: every deposit gets a 100% bonus, and winnings are shared 50/50 between you and the game.',
            'No Bonus Rule: no bonus is added, and you can cash out up to 3x your current deposit.',
            'Each redemption request needs a minimum $10 deposit and at least 20–25 minutes of gameplay, with no back-to-back redemptions.',
            'Free plays, jackpots and free spins won inside a game redeem at a 10% rate.',
          ],
        },
        after: [
          'Ask support which bonus rule applies before you pay. The [complete house rules](/rules) list the limits and examples, and [how to cash out sweepstakes games](/guides/how-to-cash-out-sweepstakes-games) explains a redemption request step by step.',
        ],
      },
      {
        id: 'other-games',
        heading: 'Other games and where to go next',
        paragraphs: [
          'Other games were renamed too: [Ultra Thunder](/games/ultra-thunder) was formerly Ultra Panda, [Royal Treasure](/games/royal-treasure) was formerly Golden Treasure, and [Estar](/games/estar) was formerly E-Game.',
          'If fish shooting games are new to you, [our explainer on how fish tables work](/guides/how-fish-table-games-work) covers aiming, bullets and fish values, and [our overview of sweepstakes fish games](/guides/sweepstakes-fish-games) shows which game pages offer them. New to the model? [What a sweepstakes casino is](/guides/what-is-a-sweepstakes-casino) explains it in plain English.',
        ],
      },
      {
        id: 'play-responsibly',
        heading: 'Play responsibly',
        paragraphs: [
          'This is entertainment, not a way to make money. Set a budget, take breaks and stop when it stops being fun. Our [tips for managing your game balance](/blog/top-5-strategies-for-maximizing-sweeps-coins) can help. 99Sweepstakes is for players aged 18+, availability varies by state, and support tools are on our [responsible gaming page](/responsible-gaming).',
        ],
      },
    ],
    faqs: [
      {
        id: 'where-download',
        question: 'Where can I get a VBlink download?',
        answer:
          'On 99Sweepstakes, VBlink is now Dragon Fury, and we do not host game files here. Tap Play Now on the Dragon Fury page or leave your WhatsApp number, and our team sets up your login and tells you the current official way to open the game.',
      },
      {
        id: 'apk-same',
        question: 'Is the VBlink APK the same game as Dragon Fury?',
        answer:
          'A VBlink APK search is looking for the game formerly called V-Blink, which is now listed as Dragon Fury on 99Sweepstakes. Ask our team for access rather than installing a file from another website.',
      },
      {
        id: 'play-online',
        question: 'Can I play VBlink online on 99Sweepstakes?',
        answer:
          'Yes, under its current name, Dragon Fury. Our team sets up your Dragon Fury login and tells you how to open the game on your device. The minimum deposit is $10.',
      },
      {
        id: 'vblink-777',
        question: 'Is VBlink 777 the old name of Dragon Fury?',
        answer:
          'VBlink 777 is a common way players searched for the game formerly called V-Blink. On 99Sweepstakes that game is now Dragon Fury, and its old V-Blink page address redirects to the Dragon Fury page.',
      },
      {
        id: 'android-apk',
        question: 'How do I get a VBlink APK download for Android safely?',
        answer:
          'Tell our team you use Android when you ask for your Dragon Fury login. They will tell you the current way to open the game on your phone. Only follow instructions that reach you through the contact details on 99Sweepstakes.',
      },
      {
        id: 'rules-changed',
        question: 'Did the deposit or cash-out rules change when VBlink became Dragon Fury?',
        answer:
          'No. The same house rules cover every game on 99Sweepstakes, including the $10 minimum deposit, the 100% first deposit bonus and the redemption rules.',
      },
    ],
    relatedGuides: [
      'fire-kirin-official-download',
      'how-fish-table-games-work',
      'sweepstakes-fish-games',
      'what-is-a-sweepstakes-casino',
    ],
    onlyGame: 'dragon-fury',
    relatedGames: ['dragon-fury', 'royal-treasure', 'estar'],
    relatedPosts: [
      'complete-guide-to-sweepstakes-casinos',
      'how-cash-app-withdrawals-work',
      'top-5-strategies-for-maximizing-sweeps-coins',
    ],
    ...feature('vblink-now-dragon-fury'),
    imageAlt:
      'Official Dragon Fury logo, still showing the VBlink artwork, in a white frame with gold coins on a purple background, next to the 99Sweepstakes logo and the title VBlink Is Now Dragon Fury',
  },
];

/** Guides to link from a game page: every guide that lists the game as related. */
export const guidesForGame = (gameSlug: string): Guide[] =>
  guides.filter(
    (g) => g.relatedGames.includes(gameSlug) && (!g.onlyGame || g.onlyGame === gameSlug),
  );

export const getGuideBySlug = (slug: string): Guide | undefined =>
  guides.find((g) => g.slug === slug);

/** Plain text of a guide, used for word counts and tests. */
export const guideWordCount = (g: Guide): number => {
  const strip = (s: string) => s.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
  const parts: string[] = [g.title, g.summary];
  for (const s of g.sections) {
    parts.push(s.heading, ...s.paragraphs, ...(s.list?.items ?? []), ...(s.after ?? []));
  }
  for (const f of g.faqs) parts.push(f.question, f.answer);
  return parts.map(strip).join(' ').split(/\s+/).filter(Boolean).length;
};
