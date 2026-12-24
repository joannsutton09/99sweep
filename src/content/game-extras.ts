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
  /** Last real edit of this page's unique copy (YYYY-MM-DD): visible date, schema and sitemap lastmod. */
  dateModified?: string;
  /** Optional visible 1200x630 feature image (WebP) shown under the game hero. */
  heroImage?: string;
  heroImageAlt?: string;
  /** 1200x630 Open Graph image (public path); falls back to the game logo tile. */
  ogImage?: string;
  ogImageAlt?: string;
}

export const gameExtras: Record<string, GameExtras> = {
  'fire-kirin': {
    dateModified: '2026-12-09',
    ogImage: '/images/feature/game-fire-kirin-og.jpg',
    ogImageAlt:
      'Official Fire Kirin logo in a gold frame on a purple background, with the title Fire Kirin 777 Login on 99sweepstakes',
    intro:
      'Fire Kirin play online on 99Sweepstakes starts with a login our team sets up for you. Fire Kirin, which many players search for as Fire Kirin 777, is a well-known fish table game platform, with shooting-style fish games and slots in the same lobby. You deposit from $10 and play under the same published house rules as every other game on the site.',
    steps: [
      {
        title: 'Ask for your Fire Kirin 777 login',
        text: 'Tap Play Now on this page or leave your WhatsApp number. That starts your Fire Kirin set-up.',
      },
      {
        title: 'Get your details and access',
        text: 'Our team sends your login and the current way to open Fire Kirin, so you do not need to hunt for an unofficial page.',
      },
      {
        title: 'Confirm your first deposit',
        text: 'The minimum is $10 and a 100% bonus applies on your first deposit. Ask support which bonus rule applies before you pay.',
      },
    ],
    sections: [
      {
        heading: 'What Fire Kirin is',
        paragraphs: [
          'Fire Kirin is one of the best-known fish table game platforms. Its lobby pairs an online fish game, where you aim and fire at fish on screen, with slots, so you can switch between a hands-on game and a spin-and-watch game. Many players also look for it as Fire Kirin 777; on 99Sweepstakes that is the same Fire Kirin platform this page is about.',
          'If fish tables are new to you, our guide to [fish table games online](/guides/how-fish-table-games-work) explains aiming, bullets and fish values before you spend anything. To see which platforms offer fish tables, browse our [sweepstakes fish games overview](/guides/sweepstakes-fish-games).',
        ],
      },
      {
        heading: 'Getting your login on 99Sweepstakes',
        paragraphs: [
          'You do not create a Fire Kirin account by yourself on this site. There is no public sign-up form that issues a Fire Kirin 777 login on its own. You tap Play Now or leave your WhatsApp number on this page, our team sets up your login and tells you the current way to open the game, and support can also be reached at support@99sweepstakes.com. Support is available 24/7.',
          'Because a person handles the set-up, that first message is the best moment to ask how to add your first deposit and which bonus rule applies. The full deposit walkthrough is in [Fire Kirin: how to add money](/guides/fire-kirin-how-to-add-money).',
        ],
      },
      {
        heading: 'If you cannot sign in',
        paragraphs: [
          'If your Fire Kirin 777 login does not work, or you are unsure which details belong to Fire Kirin, message support and name the game. Use the form on this page or email support@99sweepstakes.com. Do not try to fix a failed login by following a page or file you found in a search result; only the team that set up your account can confirm the current access path.',
          'Treat your login like any other password. Do not share it, do not post screenshots that show it, and do not hand it to someone who offers to manage your account for you. If you think someone else has your details, tell support straight away. The system rules note that an account flagged as "at risk" needs a mandatory update and that a good activity record keeps processing smooth, so a private login helps your account stay in good standing.',
        ],
      },
      {
        heading: 'Unofficial copycat sites',
        paragraphs: [
          'Searches for a Fire Kirin 777 login, or for a way to play Fire Kirin 777 online, often turn up unofficial pages and files. None of them can give you an account on 99Sweepstakes, and we cannot vouch for what they ask you to install or where they tell you to send money.',
          'One habit keeps you safe: only follow access or payment instructions that reach you through the Play Now form, the WhatsApp contact or the support email listed on 99Sweepstakes. If a stranger sends you a link, or a payment instruction looks unusual, stop and contact support before you install or send anything.',
          'Searching for the Fire Kirin APK or a Fire Kirin 777 download for Android? Our [official Fire Kirin download guide](/guides/fire-kirin-official-download) explains how to get the app or link safely through our team and how to spot unofficial APK sites.',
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
        heading: 'What a Fire Kirin session looks like',
        paragraphs: [
          'In a fish game, each shot uses credits from your balance, whether it hits or not. That makes a session a series of small decisions: which fish to aim at, how strong a shot to use and when to stop. Keeping an eye on your balance matters more here than in a slot, because it changes with every bullet. Start with small shots and keep the redemption rules in mind.',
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
        id: 'fk-777-login',
        question: 'How do I get a Fire Kirin 777 login on 99Sweepstakes?',
        answer:
          'Tap Play Now on this page or leave your WhatsApp number. Our team sets up your Fire Kirin 777 login and tells you the current way to open the game. You can also email support@99sweepstakes.com. Support is available 24/7.',
      },
      {
        id: 'fk-777-same',
        question: 'Is Fire Kirin 777 the same as Fire Kirin?',
        answer:
          'Yes. Fire Kirin 777 is the name many players use when they search for Fire Kirin. On 99Sweepstakes it is the same fish table game platform this page describes, with fish games and slots in one lobby.',
      },
      {
        id: 'fk-cannot-signin',
        question: 'What should I do if I cannot sign in to Fire Kirin?',
        answer:
          'Message support and name Fire Kirin. Use the form on this page or email support@99sweepstakes.com. Do not try to fix a failed login through an unofficial page or file you found in search results.',
      },
      {
        id: 'fk-other-sites',
        question: 'Should I use a Fire Kirin login page I found on another website?',
        answer:
          'We cannot vouch for pages or files from other sites, and they cannot set up a 99Sweepstakes account for you. Only follow access or payment instructions that reach you through the contact details listed on 99Sweepstakes.',
      },
      {
        id: 'fk-add-money',
        question: 'How do I add money to Fire Kirin?',
        answer:
          'Our team confirms how to add funds when your account is set up. The minimum deposit is $10 and a 100% bonus applies on your first deposit. Ask support which bonus rule applies before you pay. The Fire Kirin how-to-add-money guide covers the steps.',
      },
    ],
    guides: [
      'fire-kirin-official-download',
      'fire-kirin-how-to-add-money',
      'how-fish-table-games-work',
      'what-is-a-sweepstakes-casino',
    ],
  },
  'orion-stars': {
    dateModified: '2026-12-24',
    ogImage: '/images/feature/game-orion-stars-og.jpg',
    ogImageAlt:
      'Official Orion Stars logo in a white card with a gold border on a purple background with stars and coin icons, and the title Play Orion Stars Online on 99sweepstakes',
    heroImage: '/images/feature/game-orion-stars.webp',
    heroImageAlt:
      'Official Orion Stars logo in a white card with a gold border on a purple background with stars and coin icons, next to the heading Play Orion Stars Online on 99sweepstakes',
    intro:
      'Want to play Orion Stars online? On 99Sweepstakes our team sets up your Orion Stars login for you, so you can get into its space-themed lobby of fish games, slots and arcade-style titles. Many players know the platform as Orion Stars 777; it is the same game this page covers. Deposits start at $10, your first deposit gets a 100% bonus, and the same published house rules apply as on every other game here.',
    steps: [
      {
        title: 'Request your Orion Stars login',
        text: 'Tap Play Now on this page, or sign in to create your Orion Stars account, and our team starts your Orion Stars set-up.',
      },
      {
        title: 'Receive your login and access details',
        text: 'Our team sends your login together with the current way to open Orion Stars on your device.',
      },
      {
        title: 'Deposit from $10 and play',
        text: 'Your first deposit gets a 100% bonus. Choose a fish game, a slot or an arcade title, and keep the redemption rules in mind.',
      },
    ],
    sections: [
      {
        heading: 'Play Orion Stars online on 99Sweepstakes',
        paragraphs: [
          'To play Orion Stars online through 99Sweepstakes, start from this page: tap Play Now, or sign in to create your Orion Stars account, and our team sets up your login. Once it is ready, you receive your login and the current way to open the game, then make your first deposit and start playing.',
          'There is no need to compare dozens of sites that use the Orion Stars name. The person who sets up your account is also the person who can answer your questions before you pay: how to open the game, which bonus rule applies to your deposit, and how redemptions work. Support is available 24/7, and you can also reach the team at support@99sweepstakes.com.',
        ],
      },
      {
        heading: 'Orion Stars 777: the same platform',
        paragraphs: [
          'Many players search for Orion Stars 777 instead of plain Orion Stars. On 99Sweepstakes the two names point to the same space-themed lobby, so if you arrived here looking for Orion Stars 777, you are in the right place. The set-up is identical whichever name you use: our team creates your login and tells you how to open the game.',
          'When you contact the team, it helps to say which name you know the game by, so there is no confusion about which platform you want. If you play more than one game on this site, keep a note of which login belongs to which platform.',
        ],
      },
      {
        heading: 'What is in the Orion Stars lobby',
        paragraphs: [
          'The Orion Stars game is built around a space theme and mixes three kinds of games: fish games, where you aim and fire at targets on screen, slots, where each spin is decided for you, and arcade-style titles. Having all three in one lobby means you can change pace without asking for a new login.',
          'If you have never played a fish game, [our fish table guide](/guides/how-fish-table-games-work) covers aiming, shot strength and why every shot uses credits, hit or miss. To compare Orion Stars with the other platforms that offer fish tables, see our [guide to sweepstakes fish games](/guides/sweepstakes-fish-games).',
        ],
      },
      {
        heading: 'Choosing between fish games, slots and arcade titles',
        paragraphs: [
          'Fish games are the hands-on choice: you decide which targets to chase and how much each shot costs, so your balance moves with every decision. Slots are simpler: you set a stake and spin. Arcade-style titles sit in between. A sensible way to start is a short session on one type, watching how quickly your balance changes, before trying the others.',
          'Because every shot in a fish game spends credits, a fish session can use a balance faster than a slot session at the same pace. If you would rather relax, a slot lets you set a stake and watch the reels. Neither type changes the house rules, so the choice is purely about how you like to play.',
        ],
      },
      {
        heading: 'Playing Orion Stars online with no download hunt',
        paragraphs: [
          'People who search for playing Orion Stars online with no download usually want to start without spending time looking for files. On 99Sweepstakes you do not need to search for anything yourself: when your login is ready, our team tells you the current way to open Orion Stars on your device, whether that is a phone, a tablet or a computer.',
          'Be careful with pages, files or messages from strangers that promise Orion Stars access. Only use the account options on this page and the support contact listed on this site. If a link or payment request looks unusual, ask support before you open or send anything.',
        ],
      },
      {
        heading: 'How your Orion Stars account is set up here',
        paragraphs: [
          'Your Orion Stars login on this site is set up for you: you start with Play Now or by signing in to create your account, our team sets up the login and tells you how to add your first deposit, and support is available 24/7 if anything is unclear. New to how this works overall? Start with [what a sweepstakes casino is](/guides/what-is-a-sweepstakes-casino).',
          'Keep your login details to yourself. Our [house rules for accounts and redemptions](/rules) say that an account flagged as "at risk" must be updated, and that keeping a good activity record helps processing stay smooth.',
        ],
      },
      {
        heading: 'If you cannot sign in to Orion Stars',
        paragraphs: [
          'If your Orion Stars login stops working, contact support, which is available 24/7, and say that the problem is with Orion Stars. Describe what the screen shows. Only the team that created your account can check it or send you new details, so do not try a login offered by another website.',
        ],
      },
      {
        heading: 'Deposits, bonuses and redemptions on Orion Stars',
        paragraphs: [
          'The minimum deposit is $10, and your first deposit gets a 100% bonus. After that you play under the 100-50 Rule, where every deposit receives a 100% bonus and winnings are shared 50/50 between you and the game, or under the No Bonus Rule, where you can cash out up to 3x your deposit. Ask support which rule applies before you pay.',
          'Each redemption request needs a minimum $10 deposit and at least 20-25 minutes of gameplay, and back-to-back redemptions are not allowed. If you reach the maximum redemption limit, your next redemption is allowed after 24 hours. Free plays, jackpots and free spins won in the game redeem at 10%. Every limit is written out with examples on [the full rules page](/rules).',
          'For the request itself, [our step-by-step cash-out guide](/guides/how-to-cash-out-sweepstakes-games) walks through it in order, and [the redemption limits quick reference](/blog/how-cash-app-withdrawals-work) keeps the numbers on one screen. If you like planning a session in advance, [these five balance habits](/blog/top-5-strategies-for-maximizing-sweeps-coins) show how to work around the limits.',
        ],
      },
      {
        heading: 'Rules that apply to Orion Stars',
        paragraphs: [
          'Orion Stars follows the same house rules as every game on 99Sweepstakes. There is no separate Orion Stars rulebook, so anything you learn about deposits, bonuses and redemptions here carries over to every other platform on the site.',
          'Orion Stars is a form of entertainment for players aged 18 and over, and availability varies by state. Set a budget before you deposit, take breaks, and see our [responsible gaming information](/responsible-gaming) if you want help keeping play in check.',
        ],
      },
      {
        heading: 'Similar platforms to try',
        paragraphs: [
          'If you like fish games, [Fire Kirin](/games/fire-kirin) is a well-known fish table platform and [Juwa 2.0](/games/juwa2) also mixes fish games with slots. The galaxy-themed [Milky Way lobby](/games/milky-way) is another space-style option, and the [Game Vault 999 page](/games/game-vault) explains how that platform works. Because the rules are identical across the site, you can compare them purely on look and feel. The [all games](/games) page lists every platform we offer.',
        ],
      },
    ],
    faqs: [
      {
        id: 'orion-play-online',
        question: 'How can I play Orion Stars online?',
        answer:
          'Tap Play Now on this page, or sign in to create your Orion Stars account. Our team sets up your Orion Stars login and tells you the current way to open the game. You then make your first deposit, from $10, and start playing.',
      },
      {
        id: 'orion-777-same',
        question: 'Is Orion Stars 777 the same as Orion Stars?',
        answer:
          'Yes. Orion Stars 777 is a name many players use for the same space-themed platform. On 99Sweepstakes it is set up in the same way, by our team.',
      },
      {
        id: 'orion-login',
        question: 'How do I get an Orion Stars login on 99Sweepstakes?',
        answer:
          'Tap Play Now on this page, or sign in to create your Orion Stars account. Our team sets up your Orion Stars login and explains how to add your first deposit.',
      },
      {
        id: 'orion-lobby',
        question: 'What kinds of games are in the Orion Stars lobby?',
        answer:
          'Orion Stars has fish games, slots and arcade-style titles in one space-themed lobby, so you can switch between them with the same login.',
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
          'Each redemption request needs a minimum $10 deposit and at least 20-25 minutes of gameplay, and back-to-back redemptions are not allowed. If you reach the maximum redemption limit, your next redemption is allowed after 24 hours.',
      },
      {
        id: 'orion-rules',
        question: 'Are the Orion Stars rules different from other games?',
        answer:
          'No. The house rules are the same for every game on 99Sweepstakes. Only the games themselves, such as the fish games and slots, differ between platforms.',
      },
    ],
    guides: [
      'how-fish-table-games-work',
      'sweepstakes-fish-games',
      'how-to-cash-out-sweepstakes-games',
      'what-is-a-sweepstakes-casino',
    ],
  },
  juwa: {
    dateModified: '2026-12-03',
    ogImage: '/images/feature/game-juwa-og.jpg',
    ogImageAlt:
      'Official Juwa (Fabulous Juwa City) logo in a gold frame on a purple background, with the title Juwa 777 Login on 99sweepstakes',
    intro:
      'Looking for a Juwa login? On 99Sweepstakes you do not sign up on your own: our team sets up your Juwa account for you and tells you the current way to open the game. Juwa, which many players call Juwa 777, is the original "Fabulous Juwa City" platform, with sweepstakes slots and fish games in one lobby. Deposits start at $10, and the same published house rules apply as on every other game here.',
    steps: [
      {
        title: 'Request your Juwa login',
        text: 'Tap Play Now or leave your WhatsApp number on this page and say you want Juwa, the original version, not Juwa 2.0.',
      },
      {
        title: 'Get your details and access',
        text: 'Our team sends your login and the current way to open Juwa, so you do not need to hunt for a Juwa 777 download.',
      },
      {
        title: 'Make your first deposit',
        text: 'The minimum is $10 and a 100% bonus applies on your first deposit. Check which bonus rule applies before you pay.',
      },
    ],
    sections: [
      {
        heading: 'How the Juwa login works on 99Sweepstakes',
        paragraphs: [
          'A Juwa login here is not something you create through a public sign-up form. When you tap Play Now or leave your WhatsApp number on this page, the request reaches our team with Juwa named as the game. The team sets up your account and sends your login details together with the current way to open the game. Each login is set up for the game you choose, so if you play more than one platform, keep a note of which details belong to Juwa.',
          'Because a person handles the set-up, that first message is also the best moment to ask questions: which bonus rule suits the deposit you have in mind, how redemptions work, or how to open the game on your device. Support is available 24/7.',
        ],
      },
      {
        heading: 'Juwa 777 download: what you actually need',
        paragraphs: [
          'Juwa 777 is simply the name many players use for the original Juwa. Searches for a "Juwa 777 download" turn up plenty of unofficial pages and files, and none of them can give you an account on 99Sweepstakes. You do not need any of them: once your login is ready, our team tells you the current way to access Juwa.',
          'One habit keeps you safe: only follow access instructions that reach you through the Play Now form, the WhatsApp contact or the support email listed on 99Sweepstakes. If a stranger sends you a download link, or a payment instruction looks unusual, stop and contact support before you install or send anything.',
        ],
      },
      {
        heading: 'Keeping your Juwa login safe',
        paragraphs: [
          'Treat your Juwa login like any other password. Do not share it, do not post screenshots that show it, and do not hand it to someone who offers to manage your account for you. If you think someone else has your details, tell support straight away. The system rules note that an account flagged as "at risk" needs a mandatory update and that a good activity record keeps processing smooth, so a private login helps your account stay in good standing.',
        ],
      },
      {
        heading: 'If you cannot get into Juwa',
        paragraphs: [
          'If your login does not work, or you are unsure which details belong to Juwa, message support and name the game. Say clearly whether you are trying to open Juwa or Juwa 2.0, because they are separate games and each login is set up for one of them. You can reach the team 24/7 through the form on this page or at support@99sweepstakes.com.',
        ],
      },
      {
        heading: 'What you play once you are logged in',
        paragraphs: [
          'Juwa is a long-time favourite for sweepstakes slots and fish games. Slots are spin-and-watch: you choose a stake and each result is decided for you. Fish games are hands-on: every shot uses credits whether it hits or not, so your balance moves with each decision. If you have never played one, read [our explainer on fish table games](/guides/how-fish-table-games-work) before your first session and start with small stakes. Our [overview of online fish games on 99Sweepstakes](/guides/sweepstakes-fish-games) lists the other platforms with fish tables.',
        ],
      },
      {
        heading: 'Deposits, bonus and redemptions on Juwa',
        paragraphs: [
          'Juwa has no separate rule book. The minimum deposit is $10, a 100% bonus applies on your first deposit, and you play under either the 100-50 Rule or the No Bonus Rule. Each redemption request needs a minimum $10 deposit and at least 20–25 minutes of gameplay, and back-to-back redemptions are not allowed. The cash-out limits are on the [house rules page](/rules), and [this plain-English walk-through of redemptions](/blog/how-cash-app-withdrawals-work) explains how a cash-out request goes.',
        ],
      },
      {
        heading: 'Juwa or Juwa 2.0?',
        paragraphs: [
          'Juwa 2.0 is the refreshed version, with an updated lobby and a new lineup of slots and fish games. If you are unsure which one to ask for, [our Juwa 777 vs Juwa 2.0 comparison](/guides/juwa-777-vs-juwa-2) sets them side by side. Prefer the newer app? Request it on the [Juwa 2.0 page](/games/juwa2) instead. You can also browse [every sweepstakes game we offer](/games), including the fish table platform [Fire Kirin](/games/fire-kirin).',
        ],
      },
      {
        heading: 'Play within your limits',
        paragraphs: [
          'Juwa is for players aged 18 and over, and availability varies by state. Set a budget before you log in and treat each session as entertainment, not income. [Responsible gaming tools and advice](/responsible-gaming) are always available, and if this kind of site is new to you, [what a sweepstakes casino is](/guides/what-is-a-sweepstakes-casino) explains the basics.',
        ],
      },
    ],
    faqs: [
      {
        id: 'juwa-get-login',
        question: 'How do I get a Juwa login?',
        answer:
          'Tap Play Now on this page or leave your WhatsApp number and ask for Juwa. Our team sets up your Juwa account and sends your login together with the current way to open the game.',
      },
      {
        id: 'juwa-signup-form',
        question: 'Can I register for Juwa myself on 99Sweepstakes?',
        answer:
          'No. There is no self-service sign-up for Juwa on this site. Our team creates the account for you after you request it through Play Now or WhatsApp.',
      },
      {
        id: 'juwa-777-download',
        question: 'Do I need a Juwa 777 download before I can play?',
        answer:
          'You do not need to find one yourself. Once your login is ready, our team tells you the current way to access Juwa. Do not install files from links sent by strangers.',
      },
      {
        id: 'juwa-login-problem',
        question: 'What should I do if my Juwa login stops working?',
        answer:
          'Contact support, which is available 24/7 through the form on this page or at support@99sweepstakes.com. Mention that the problem is with Juwa, not Juwa 2.0, so the team checks the right account.',
      },
      {
        id: 'juwa-first-deposit',
        question: 'What happens after I get my Juwa login?',
        answer:
          'You make your first deposit, from a minimum of $10, and a 100% bonus applies. You then play under the 100-50 Rule or the No Bonus Rule, as explained on the rules page.',
      },
    ],
    guides: [
      'juwa-777-vs-juwa-2',
      'how-fish-table-games-work',
      'sweepstakes-fish-games',
      'what-is-a-sweepstakes-casino',
    ],
  },
  juwa2: {
    dateModified: '2026-12-03',
    ogImage: '/images/feature/game-juwa2-og.jpg',
    ogImageAlt:
      'Official Juwa 2.0 logo in a gold frame on a purple background, with the title Juwa 2.0 and the Juwa APK',
    intro:
      'Searching for the Juwa APK? Juwa 2.0 is the refreshed version of Juwa, with an updated lobby and a new lineup of slots and fish games, and it is the version players usually mean when they look for the Juwa app. On 99Sweepstakes our team sets up your Juwa 2.0 login and tells you how to access the app. Deposits start at $10 and one published set of house rules applies.',
    steps: [
      {
        title: 'Ask for Juwa 2.0',
        text: 'Tap Play Now or leave your WhatsApp number on this page and say you want Juwa 2.0, the refreshed version.',
      },
      {
        title: 'Get your login and app instructions',
        text: 'Our team sets up your account and tells you how to access the Juwa 2.0 app, so there is no need to search for an APK.',
      },
      {
        title: 'Fund your account and explore',
        text: 'The minimum deposit is $10 and a 100% bonus applies on your first deposit. Try a slot and a fish game at small stakes first.',
      },
    ],
    sections: [
      {
        heading: 'What the Juwa APK is',
        paragraphs: [
          'APK is the file format Android apps are installed from. When players search for the "Juwa APK", they are usually looking for a way to put Juwa 2.0 on their phone, because the refreshed version is commonly played through an app.',
          'An APK that does not come from an app store comes from whoever published the file, so where you get it matters. Unofficial download pages may offer altered or outdated files, and none of them can set up a Juwa 2.0 account for you on 99Sweepstakes.',
        ],
      },
      {
        heading: 'Getting the Juwa 2.0 app through 99Sweepstakes',
        paragraphs: [
          'You do not have to track down the app yourself. Tap Play Now or leave your WhatsApp number on this page, name Juwa 2.0, and our team sets up your login and tells you how to access the app. Use that first conversation for questions too, for example how to open the app on your device or which bonus rule suits the deposit you plan to make. Support is available 24/7.',
        ],
      },
      {
        heading: 'A short APK safety checklist',
        paragraphs: [
          'Only follow app instructions that reach you through the Play Now form, the WhatsApp contact or the support email listed on 99Sweepstakes. Do not install APK files sent by strangers or posted in comments and groups, even when they carry the Juwa name or logo.',
          'Keep your Juwa 2.0 login to yourself, and if a payment instruction looks unusual, stop and contact support at support@99sweepstakes.com before you send anything.',
        ],
      },
      {
        heading: 'What is new in Juwa 2.0',
        paragraphs: [
          'Juwa 2.0 keeps the slots-plus-fish-games mix of the original Juwa but comes with an updated lobby and a new lineup of games. If you played the original, you will recognise the two game types in a refreshed layout. If you are new, the lobby lets you move between slots and fish games with the same login.',
        ],
      },
      {
        heading: 'Your first session in the Juwa 2.0 lobby',
        paragraphs: [
          'Slots and fish games use your balance in different ways. A slot spin costs the stake you choose and the result is decided for you. In a fish game, every shot costs credits whether it hits or not, so your balance moves with each decision. A short session on each type at small stakes shows you how quickly your balance changes. [The fish table guide](/guides/how-fish-table-games-work) covers aiming and shot strength, and [these balance management tips](/blog/top-5-strategies-for-maximizing-sweeps-coins) help you pace a session.',
        ],
      },
      {
        heading: 'Juwa 2.0 rules on 99Sweepstakes',
        paragraphs: [
          'The app is new; the rules are not. Juwa 2.0 follows the same house rules as every game here: a $10 minimum deposit, a 100% bonus on your first deposit, the 100-50 Rule or the No Bonus Rule, and redemptions that need a minimum $10 deposit and at least 20–25 minutes of gameplay. Free plays, jackpots and free spins won inside the app redeem at 10%. Read the [complete sweepstakes game rules](/rules) before your first deposit, and the [step-by-step guide for new players](/blog/complete-guide-to-sweepstakes-casinos) shows the order of login, deposit and redemption.',
        ],
      },
      {
        heading: 'Juwa 2.0 or the original Juwa?',
        paragraphs: [
          'If you already prefer the classic lobby, request that login on the [original Juwa 777 page](/games/juwa) instead. For a full side-by-side of both versions, read [what separates Juwa 777 from Juwa 2.0](/guides/juwa-777-vs-juwa-2). Other platforms that mix fish games with slots, such as [Orion Stars](/games/orion-stars) and [Fire Kirin](/games/fire-kirin), are listed on the [sweepstakes games page](/games).',
        ],
      },
      {
        heading: 'Before you install anything',
        paragraphs: [
          'Juwa 2.0 is for players aged 18 and over, and availability varies by state. Decide your budget before you open the app and treat it as entertainment, not a way to make money. Our [responsible gaming page](/responsible-gaming) has tools and advice, and [this sweepstakes casino explainer](/guides/what-is-a-sweepstakes-casino) covers the basics if the model is new to you.',
        ],
      },
    ],
    faqs: [
      {
        id: 'juwa-apk-what',
        question: 'What is the Juwa APK?',
        answer:
          'APK is the file format Android apps are installed from. People searching for the Juwa APK usually want the Juwa 2.0 app. On 99Sweepstakes our team tells you how to access the app once your login is set up.',
      },
      {
        id: 'juwa-apk-other-sites',
        question: 'Should I download a Juwa APK from another website?',
        answer:
          'We cannot vouch for files from other sites, and they cannot set up a 99Sweepstakes account for you. Only use the app instructions you receive through the contact details listed on 99Sweepstakes.',
      },
      {
        id: 'juwa2-login',
        question: 'How do I get a Juwa 2.0 login?',
        answer:
          'Tap Play Now on this page or leave your WhatsApp number and ask for Juwa 2.0. Our team sets up your login and explains how to access the app.',
      },
      {
        id: 'juwa2-whats-new',
        question: 'What is new in Juwa 2.0?',
        answer:
          'Juwa 2.0 is the refreshed version of Juwa, with an updated lobby and a new lineup of slots and fish games.',
      },
      {
        id: 'juwa2-free-plays',
        question: 'How are free plays and jackpots won in Juwa 2.0 redeemed?',
        answer:
          'Free plays, jackpots and free spins won inside a game are redeemable at a 10% rate, the same as on every game on 99Sweepstakes. For example, $100 won with free play can be cashed out as $10.',
      },
    ],
    guides: [
      'juwa-777-vs-juwa-2',
      'how-fish-table-games-work',
      'sweepstakes-fish-games',
      'what-is-a-sweepstakes-casino',
    ],
  },

  'milky-way': {
    dateModified: '2026-12-04',
    ogImage: '/images/feature/game-milky-way-og.jpg',
    ogImageAlt:
      'Official Milky Way logo in a gold frame on a purple background, with the title Milky Way 777 on 99sweepstakes',
    intro:
      'Milky Way 777 is the name many players use for Milky Way, a galaxy-themed sweepstakes platform with colourful slots and fish games. On 99Sweepstakes our team sets up your login, you deposit from $10, and you play under the same published house rules as every other game on the site.',
    steps: [
      {
        title: 'Ask for your Milky Way 777 login',
        text: 'Tap Play Now on this page or leave your WhatsApp number. That starts your Milky Way set-up.',
      },
      {
        title: 'Get your details and access',
        text: 'Our team sends your login and the current way to open Milky Way, so you do not need to hunt for an unofficial Milky Way 777 download or APK.',
      },
      {
        title: 'Confirm your first deposit',
        text: 'The minimum is $10 and a 100% bonus applies on your first deposit. Ask support which bonus rule applies before you pay.',
      },
    ],
    sections: [
      {
        heading: 'What Milky Way 777 is',
        paragraphs: [
          'Milky Way is a galaxy-themed sweepstakes platform. Its lobby pairs colourful slots, where each spin is decided for you, with fish games, where you aim and fire at targets on screen. Players often search for it as Milky Way 777, and some listings write the name as one word; on 99Sweepstakes those searches point to the same Milky Way platform this page is about.',
          'If fish tables are new to you, [how fish table games work](/guides/how-fish-table-games-work) explains aiming, bullets and fish values before you spend anything. To see which platforms offer fish tables, browse our [sweepstakes fish games overview](/guides/sweepstakes-fish-games).',
        ],
      },
      {
        heading: 'Getting your login on 99Sweepstakes',
        paragraphs: [
          'You do not create a Milky Way account by yourself on this site. There is no public sign-up form that issues a Milky Way 777 login on its own. You tap Play Now or leave your WhatsApp number on this page, our team sets up your login and tells you the current way to open the game, and support can also be reached at support@99sweepstakes.com. Support is available 24/7.',
          'Because a person handles the set-up, that first message is the best moment to ask how to add your first deposit and which bonus rule applies.',
        ],
      },
      {
        heading: 'Downloads, APKs and unofficial sites',
        paragraphs: [
          'Searches for a Milky Way 777 APK or a Milky Way 777 download often turn up unofficial pages and files. None of them can give you an account on 99Sweepstakes, and we cannot vouch for what they ask you to install or where they tell you to send money.',
          'One habit keeps you safe: only follow access or payment instructions that reach you through the Play Now form, the WhatsApp contact or the support email listed on 99Sweepstakes. If a stranger sends you a link, or a payment instruction looks unusual, stop and contact support before you install or send anything. Our [Fire Kirin download safety guide](/guides/fire-kirin-official-download) shows the same warning signs for fish game APKs in general.',
        ],
      },
      {
        heading: 'If you cannot sign in',
        paragraphs: [
          'If your Milky Way 777 login does not work, or you are unsure which details belong to Milky Way, message support and name the game. Use the form on this page or email support@99sweepstakes.com. Do not try to fix a failed login by following a page or file you found in a search result; only the team that set up your account can confirm the current access path.',
          'Treat your login like any other password. Do not share it, do not post screenshots that show it, and do not hand it to someone who offers to manage your account for you. If you think someone else has your details, tell support straight away. The system rules note that an account flagged as "at risk" needs a mandatory update and that a good activity record keeps processing smooth, so a private login helps your account stay in good standing.',
        ],
      },
      {
        heading: 'Before your first deposit',
        paragraphs: [
          'The minimum deposit is $10, and the 100% bonus on your first deposit is explained on the [game rules](/rules) page along with the 100-50 Rule, the No Bonus Rule and the cash-out limits. Ask support which rule applies to your deposit before you pay.',
          'Milky Way is for players aged 18 and over, and availability varies by state. New to the whole model? Read [what a sweepstakes casino is](/guides/what-is-a-sweepstakes-casino).',
        ],
      },
      {
        heading: 'What a Milky Way session looks like',
        paragraphs: [
          'Slots are the simpler choice: you set a stake and each result is decided for you. In a fish game, each shot uses credits from your balance, whether it hits or not, so your balance moves with every decision. Start with small stakes, watch how quickly the balance changes, and keep the redemption rules in mind.',
        ],
      },
      {
        heading: 'Other platforms on the site',
        paragraphs: [
          'The same house rules apply whichever game you choose, so you can compare platforms on look and feel rather than on terms. [Fire Kirin](/games/fire-kirin), [Orion Stars](/games/orion-stars) and [Juwa 2.0](/games/juwa2) also offer fish games alongside slots, and the [all games](/games) page lists every platform.',
        ],
      },
    ],
    faqs: [
      {
        id: 'mw-777-login',
        question: 'How do I get a Milky Way 777 login on 99Sweepstakes?',
        answer:
          'Tap Play Now on this page or leave your WhatsApp number. Our team sets up your Milky Way 777 login and tells you the current way to open the game. You can also email support@99sweepstakes.com. Support is available 24/7.',
      },
      {
        id: 'mw-777-same',
        question: 'Is Milky Way 777 the same as Milky Way?',
        answer:
          'Yes. Milky Way 777 is the name many players use when they search for Milky Way. On 99Sweepstakes it is the same galaxy-themed platform this page describes, with slots and fish games in one lobby.',
      },
      {
        id: 'mw-apk',
        question: 'Should I download a Milky Way 777 APK from another website?',
        answer:
          'We cannot vouch for pages or files from other sites, and they cannot set up a 99Sweepstakes account for you. Only follow access or payment instructions that reach you through the contact details listed on 99Sweepstakes.',
      },
      {
        id: 'mw-cannot-signin',
        question: 'What should I do if I cannot sign in to Milky Way?',
        answer:
          'Message support and name Milky Way. Use the form on this page or email support@99sweepstakes.com. Do not try to fix a failed login through an unofficial page or file you found in search results.',
      },
      {
        id: 'mw-add-money',
        question: 'How do I add money to Milky Way?',
        answer:
          'Our team confirms how to add funds when your account is set up. The minimum deposit is $10 and a 100% bonus applies on your first deposit. Ask support which bonus rule applies before you pay.',
      },
    ],
    guides: [
      'how-fish-table-games-work',
      'sweepstakes-fish-games',
      'what-is-a-sweepstakes-casino',
    ],
  },

  'ultra-thunder': {
    dateModified: '2026-12-05',
    ogImage: '/images/feature/game-ultra-thunder-og.jpg',
    ogImageAlt:
      'Official Ultra Panda logo artwork used for Ultra Thunder, in a gold frame on a purple background, with the title Ultra Panda Login and Ultra Thunder on 99sweepstakes',
    intro:
      'Ultra Thunder is the game many players still search for as Ultra Panda, Ultra Panda 777 or the Ultra Panda club. On 99Sweepstakes your Ultra Panda login now opens Ultra Thunder: our team sets up your access, you deposit from $10, and you play fish shooting games and slots under the same published house rules as every other game on the site.',
    steps: [
      {
        title: 'Request your Ultra Thunder login',
        text: 'Tap Play Now on this page or leave your WhatsApp number. Mention Ultra Panda if that is the name you know; it is the same game.',
      },
      {
        title: 'Receive your details from the team',
        text: 'Our team sends your login and the current way to open Ultra Thunder, so there is no need to look for an Ultra Panda download on another website.',
      },
      {
        title: 'Make your first deposit and play',
        text: 'The minimum deposit is $10 and a 100% bonus applies on your first deposit. Ask support which bonus rule applies before you pay, then start with small stakes.',
      },
    ],
    sections: [
      {
        heading: 'Ultra Panda online, under its new name',
        paragraphs: [
          'Ultra Thunder is a sweepstakes platform with fish shooting games and slot titles in one bright lobby. On 99Sweepstakes it used to be listed as Ultra Panda, and the old page address now forwards here, so a search for Ultra Panda online or an old bookmark ends up on this page.',
          'Only the name and the page address changed. If you want the full story of what moved and what stayed the same, our guide [Ultra Panda Is Now Ultra Thunder](/guides/ultra-panda-now-ultra-thunder) covers the rename step by step. This page is about getting access and playing.',
        ],
      },
      {
        heading: 'How the Ultra Panda login works here',
        paragraphs: [
          'There is no self-service sign-up that creates an Ultra Thunder account on this site. You ask for access with Play Now or your WhatsApp number, a member of our team sets up your login, and you receive the details together with the current way to open the game. Support is available 24/7 and can also be reached at support@99sweepstakes.com.',
          'If you already had an Ultra Panda login through 99Sweepstakes, tell support the name you used before. The team can confirm whether your existing details still work or set up new ones for Ultra Thunder.',
        ],
      },
      {
        heading: 'Ultra Panda downloads and copycat pages',
        paragraphs: [
          'Searching for an Ultra Panda download or APK brings up many pages that are not connected to 99Sweepstakes. They cannot create an account for you here, and we cannot vouch for the files they offer or the payment details they show.',
          'Keep it simple: only act on access or payment instructions that come through the Play Now form, the WhatsApp contact or the support email listed on this site. If someone messages you a link or asks you to pay in an unusual way, stop and check with support first.',
        ],
      },
      {
        heading: 'Login not working?',
        paragraphs: [
          'Message support, say whether you know the game as Ultra Panda or Ultra Thunder, and describe what happens when you try to sign in. Use the form on this page or email support@99sweepstakes.com. Do not try to fix a failed login with a page or file from a search result; only the team that set up your account can confirm the current access path.',
          'Keep your details private and never share screenshots that show them. The [system rules](/rules) say that an account flagged as "at risk" needs a mandatory update and that a good activity record keeps processing smooth, so a login only you use helps your account stay in good standing.',
        ],
      },
      {
        heading: 'Fish games and slots in the lobby',
        paragraphs: [
          'The lobby mixes two kinds of play. In a slot, you pick a stake and each spin is decided for you. In a fish shooting game, you aim and fire at targets, and every shot uses credits whether it hits or not, so your balance moves with each decision. If fish tables are new to you, read [how fish table games work](/guides/how-fish-table-games-work) before your first session.',
        ],
      },
      {
        heading: 'Deposits, bonus and redemptions',
        paragraphs: [
          'Ultra Thunder uses the same house rules as every game on 99Sweepstakes: a 100% bonus on your first deposit, the 100-50 Rule or the No Bonus Rule, at least 20-25 minutes of gameplay before a redemption, and no back-to-back redemptions. The full details, including cash-out limits, are on the [game rules page](/rules).',
          'For a plain explanation of how a cash-out request works, see [our guide to cashing out](/guides/how-to-cash-out-sweepstakes-games). Ultra Thunder is for players aged 18 and over, availability varies by state, and our [responsible gaming](/responsible-gaming) page lists tools for keeping play in check.',
        ],
      },
      {
        heading: 'Other renamed games',
        paragraphs: [
          'Ultra Thunder is not the only platform with a new name on 99Sweepstakes. [Dragon Fury](/games/dragon-fury) was formerly V-Blink, [Royal Treasure](/games/royal-treasure) was formerly Golden Treasure and [Estar](/games/estar) was formerly E-Game. New to the model as a whole? Start with [what a sweepstakes casino is](/guides/what-is-a-sweepstakes-casino), or browse [every game on the site](/games).',
        ],
      },
    ],
    faqs: [
      {
        id: 'ut-ultra-panda-login',
        question: 'How do I get an Ultra Panda login on 99Sweepstakes?',
        answer:
          'Tap Play Now on this page or leave your WhatsApp number. Our team sets up your login for Ultra Thunder, the new name of Ultra Panda, and tells you the current way to open the game. You can also email support@99sweepstakes.com. Support is available 24/7.',
      },
      {
        id: 'ut-same-game',
        question: 'Is Ultra Thunder the same game as Ultra Panda 777?',
        answer:
          'Yes. On 99Sweepstakes, Ultra Thunder is the new name of the game players know as Ultra Panda, Ultra Panda 777 or the Ultra Panda club. The fish shooting games and slots are still in the lobby, and the same house rules apply.',
      },
      {
        id: 'ut-old-login',
        question: 'Does my old Ultra Panda login still work?',
        answer:
          'Ask support and mention the name you used before. The team can confirm whether your existing details still work or set up new access for Ultra Thunder.',
      },
      {
        id: 'ut-download',
        question: 'Should I install an Ultra Panda download from another website?',
        answer:
          'We cannot vouch for pages or files from other websites, and they cannot set up a 99Sweepstakes account for you. Only follow access or payment instructions that come through the contact details listed on 99Sweepstakes.',
      },
      {
        id: 'ut-deposit',
        question: 'What is the minimum deposit for Ultra Thunder?',
        answer:
          'The minimum deposit is $10, and a 100% bonus applies on your first deposit. Ask support which bonus rule applies before you pay; the full rules are on the game rules page.',
      },
    ],
    guides: [
      'ultra-panda-now-ultra-thunder',
      'how-fish-table-games-work',
      'sweepstakes-fish-games',
      'what-is-a-sweepstakes-casino',
    ],
  },

  'game-vault': {
    dateModified: '2026-12-06',
    ogImage: '/images/feature/game-game-vault-og.jpg',
    ogImageAlt:
      'Official Game Vault logo in a white card with a gold border on a purple background with coin icons, with the title Game Vault 999 Login and Online Play on 99sweepstakes',
    intro:
      'Game Vault 999 online play on 99Sweepstakes starts with a login our team sets up for you. Game Vault, which many players search for as Game Vault 999, is a sweepstakes platform with a large library of slots, fish games and keno-style titles. You ask for access on this page, deposit from $10 and play under the same published house rules as every other game on the site.',
    steps: [
      {
        title: 'Ask for your Game Vault 999 login',
        text: 'Tap Play Now on this page or leave your WhatsApp number. Say Game Vault 999 if that is the name you searched for; it is the same platform.',
      },
      {
        title: 'Get your login and access details',
        text: 'A member of our team sets up your Game Vault login and sends it with the current way to open the game, so you never need a login from a stranger.',
      },
      {
        title: 'Deposit from $10 and start playing',
        text: 'The minimum deposit is $10 and a 100% bonus applies on your first deposit. Check with support which bonus rule you are on before you pay.',
      },
    ],
    sections: [
      {
        heading: 'Game Vault 999 online, in one lobby',
        paragraphs: [
          'Game Vault is listed on 99Sweepstakes under that name with its official logo, and Game Vault 999 is simply the name a lot of players type into search. Once you are logged in, one lobby holds three kinds of game: slots, fish games and keno-style number games, so you can switch between them without a second account.',
          'This page is about getting your login and playing. If you would rather understand the platform first, our [Game Vault 999 guide for new players](/guides/game-vault-999-guide) walks through what is inside, how the rules work in practice and how to plan a first session.',
        ],
      },
      {
        heading: 'How the Game Vault 999 online login works here',
        paragraphs: [
          'There is no self-service registration on this site that creates a Game Vault account by itself. You request access with Play Now or your WhatsApp number, our team creates your login, and you receive your details together with instructions for opening the game. Support is available 24/7 and also answers at support@99sweepstakes.com.',
          'One login covers the whole Game Vault lobby. If you also want to play another platform on the site, ask the team; each game is set up through the same contact, and the same house rules apply to all of them.',
        ],
      },
      {
        heading: 'Forgot your password or cannot sign in?',
        paragraphs: [
          'If your Game Vault 999 login or password stops working, message support through the form on this page or by email, mention Game Vault and describe what you see when you try to sign in. Only the team that set up your account can check it or issue new details, so do not try a password or access file you found in a search result.',
          'Keep your login to yourself and never post screenshots that show it. Under the [system rules](/rules), an account flagged as "at risk" needs a mandatory update, and a good activity record keeps processing smooth, so an account only you use is the easiest one to keep in good standing.',
        ],
      },
      {
        heading: 'Download pages and login sellers',
        paragraphs: [
          'Searching for a Game Vault 999 download or a free login turns up many sites and social accounts that have nothing to do with 99Sweepstakes. They cannot set up an account on this site, and we cannot vouch for their files, their logins or the payment details they show.',
          'The safe route is short: only act on access or payment instructions that reach you through the Play Now form, the WhatsApp contact or the support email listed here. If anyone sends you a link or asks you to pay in an unusual way, stop and check with support before you send anything.',
        ],
      },
      {
        heading: 'Slots, fish games and keno-style titles',
        paragraphs: [
          'Each part of the Game Vault lobby plays differently. Slots are the simplest: you choose a stake and the reels decide the result. Keno-style titles ask you to pick numbers before a draw. Fish games are hands-on: you aim at targets crossing the screen, and every shot uses credits whether it lands or not, so your balance moves faster than it does on a slot.',
          'If you have never played a fish shooting game, read [how fish table games work](/guides/how-fish-table-games-work) before you try one. Starting on a single title and learning its on-screen information is a calmer way into a large library.',
        ],
      },
      {
        heading: 'Deposits, bonus and redemptions',
        paragraphs: [
          'Game Vault has no separate rule set on 99Sweepstakes. Your first deposit gets a 100% bonus, you then play under the 100-50 Rule or the No Bonus Rule, each redemption needs at least 20-25 minutes of gameplay, and back-to-back redemptions are not allowed. Cash-out limits and examples are on our [house rules page](/rules).',
          'To see how a redemption request goes, step by step, read [how cashing out works](/guides/how-to-cash-out-sweepstakes-games). Game Vault is for players aged 18 and over, availability varies by state, and the [responsible gaming](/responsible-gaming) page has tools for setting limits before you play.',
        ],
      },
      {
        heading: 'Other platforms you can play',
        paragraphs: [
          'If you want a different lobby, [Orion Stars](/games/orion-stars), the galaxy-themed [Milky Way](/games/milky-way) and [Fire Kirin](/games/fire-kirin), known for its fish table games, are set up the same way, through our team, under the same rules. New to the whole model? [What a sweepstakes casino is](/guides/what-is-a-sweepstakes-casino) explains it in plain English, or [browse all sweepstakes games](/games) on the site.',
        ],
      },
    ],
    faqs: [
      {
        id: 'gv-login',
        question: 'How do I get a Game Vault 999 login on 99Sweepstakes?',
        answer:
          'Tap Play Now on this page or leave your WhatsApp number. Our team sets up your Game Vault login and tells you the current way to open the game. You can also email support@99sweepstakes.com; support is available 24/7.',
      },
      {
        id: 'gv-online',
        question: 'Can I play Game Vault 999 online after I get my login?',
        answer:
          'Yes. Your login opens the Game Vault lobby with its slots, fish games and keno-style titles. The team that sets up your account tells you the current way to access it.',
      },
      {
        id: 'gv-password',
        question: 'What should I do if I forget my Game Vault password?',
        answer:
          'Contact support through the form on this page or at support@99sweepstakes.com and mention Game Vault. Only the team that set up your account can check it or issue new details.',
      },
      {
        id: 'gv-download',
        question: 'Should I use a Game Vault 999 download or login from another website?',
        answer:
          'No. Other websites cannot set up a 99Sweepstakes account for you, and we cannot vouch for their files or logins. Only follow access or payment instructions that come through the contact details listed on 99Sweepstakes.',
      },
      {
        id: 'gv-deposit',
        question: 'What is the minimum deposit for Game Vault?',
        answer:
          'The minimum deposit is $10, and a 100% bonus applies on your first deposit. Ask support which bonus rule applies before you pay; the full rules are on the house rules page.',
      },
    ],
    guides: [
      'game-vault-999-guide',
      'how-fish-table-games-work',
      'sweepstakes-fish-games',
      'what-is-a-sweepstakes-casino',
    ],
  },

  'dragon-fury': {
    dateModified: '2026-12-23',
    ogImage: '/images/feature/game-dragon-fury-og.jpg',
    ogImageAlt:
      'Official Dragon Fury game logo, still shown with the VBlink artwork, in a white card with a gold border on a purple background with coin icons, and the title Dragon Fury Login, Formerly VBlink 777, on 99sweepstakes',
    intro:
      'A Dragon Fury login on 99Sweepstakes is what a VBlink 777 login used to be. Dragon Fury is the new name of the game formerly called V-Blink (often typed as VBlink), the fast, colourful sweepstakes platform with slots and fish games. Our team sets up your access, you deposit from $10, and you play under the same published house rules as every other game on the site.',
    steps: [
      {
        title: 'Ask for your Dragon Fury login',
        text: 'Tap Play Now on this page or leave your WhatsApp number. If you searched for a VBlink login, say so; it is the same game under its new name.',
      },
      {
        title: 'Receive your login from our team',
        text: 'A member of the 99Sweepstakes team creates your Dragon Fury account and sends your details with the current way to open the game.',
      },
      {
        title: 'Make a $10 deposit and play',
        text: 'The minimum deposit is $10 and your first deposit gets a 100% bonus. Ask support which bonus rule you are on before you pay.',
      },
    ],
    sections: [
      {
        heading: 'VBlink 777 is now Dragon Fury',
        paragraphs: [
          'Dragon Fury is listed on 99Sweepstakes under its current name and official logo, with V-Blink shown once as the former name. If you remember the game as VBlink or VBlink 777, you are in the right place: the fast, colourful slots and fish games are still here, and the old V-Blink page address on this site now redirects to this page. If you still search under the old name, our guide on [how VBlink became Dragon Fury](/guides/vblink-now-dragon-fury) explains the rename and how official access works.',
        ],
      },
      {
        heading: 'How the Dragon Fury login works',
        paragraphs: [
          'You cannot create a Dragon Fury account by yourself on this site, and the same applies if you came here looking for a VBlink 777 login or typed Dragon Fury 777: all three point to this one game. You request access with Play Now or your WhatsApp number, our team sets up your login, and you receive your details along with instructions for opening the game. Support is available 24/7, and you can also write to support@99sweepstakes.com.',
          'Your login covers the whole Dragon Fury lobby, so slots and fish games sit behind one account. If you want to try another platform as well, ask the same team; each game is set up through the same contact.',
        ],
      },
      {
        heading: 'Had a VBlink account before?',
        paragraphs: [
          'Do not assume that details you used somewhere else under the VBlink name will open Dragon Fury on 99Sweepstakes. Tell support the name you knew the game by and they will confirm what you need and set up your Dragon Fury login if you do not have one yet.',
        ],
      },
      {
        heading: 'If your Dragon Fury login does not work',
        paragraphs: [
          'If you cannot sign in, message support through the form on this page or by email, mention Dragon Fury (or VBlink, if that is how you know it) and describe what you see. Only the team that set up your account can check it or send new details.',
          'Keep your login private and never share screenshots that show it. Under the [system rules](/rules), an account flagged as "at risk" needs a mandatory update and a good activity record keeps processing smooth, so an account only you use is the simplest one to keep in good standing.',
        ],
      },
      {
        heading: 'Copycat pages and unofficial files',
        paragraphs: [
          'Searching for the old VBlink name brings up many sites, files and social accounts that have nothing to do with 99Sweepstakes. They cannot set up an account on this site, and we cannot vouch for what they ask you to install or where they ask you to send money.',
          'Stick to one habit: only act on access or payment instructions that reach you through the Play Now form, the WhatsApp contact or the support email listed here. If a stranger sends you a link, stop and check with support first.',
        ],
      },
      {
        heading: 'Fast slots and fish games in one lobby',
        paragraphs: [
          'Dragon Fury mixes two kinds of game. Slots are simple: you choose a stake and the reels decide the result. Fish games are hands-on: you aim at targets moving across the screen, and every shot uses credits whether it hits or not, so your balance can move faster than it does on a slot.',
          'If fish shooting games are new to you, our explainer on [how fish table games work](/guides/how-fish-table-games-work) covers the basics before your first session. Trying one title at a time and reading its on-screen information is a calm way to learn a quick-paced lobby.',
        ],
      },
      {
        heading: 'Deposits, bonus and Dragon Fury cash-outs',
        paragraphs: [
          'Dragon Fury uses the same rules as every other game here. Your first deposit gets a 100% bonus, then you play under the 100-50 Rule or the No Bonus Rule, which allows cash-outs of up to 3x your deposit. Each redemption needs at least 20-25 minutes of gameplay, and back-to-back redemptions are not allowed. Limits and worked examples are on the [bonus and cash-out rules page](/rules).',
          'Before you ask for a Dragon Fury cash-out, check three things the rules require: a minimum $10 deposit for that redemption request, enough play time on the account, and no redemption made just before. Free plays, jackpots and free spins won inside the game redeem at 10%, and points over your maximum limit are paid at 10%, so knowing your rule first avoids surprises.',
          'Our walkthrough on [how to cash out sweepstakes games](/guides/how-to-cash-out-sweepstakes-games) explains the request step by step, the [redemption limits quick reference](/blog/how-cash-app-withdrawals-work) lists the numbers in one place, and our [step-by-step start guide](/blog/complete-guide-to-sweepstakes-casinos) walks through a first visit. Dragon Fury is for players aged 18 and over, availability varies by state, and the [responsible gaming tools](/responsible-gaming) help you set limits before you play.',
        ],
      },
      {
        heading: 'Other renamed games on the site',
        paragraphs: [
          'Dragon Fury is one of several platforms listed under a new name. [Ultra Thunder](/games/ultra-thunder) was formerly Ultra Panda, and our guide to [the Ultra Panda name change](/guides/ultra-panda-now-ultra-thunder) explains how a rename works on this site. [Royal Treasure](/games/royal-treasure) was formerly Golden Treasure and [Estar](/games/estar) was formerly E-Game.',
          'Prefer a lobby that never changed its name? [Fire Kirin](/games/fire-kirin), [Orion Stars](/games/orion-stars) and the [Game Vault 999 lobby](/games/game-vault) are set up the same way. New to the model? [What a sweepstakes casino is](/guides/what-is-a-sweepstakes-casino) explains it in plain English, or [see every game we offer](/games).',
        ],
      },
    ],
    faqs: [
      {
        id: 'df-login',
        question: 'How do I get a Dragon Fury login if I knew the game as VBlink 777?',
        answer:
          'Tap Play Now on this page or leave your WhatsApp number and mention VBlink or Dragon Fury. Our team sets up your Dragon Fury login and tells you the current way to open the game. You can also email support@99sweepstakes.com; support is available 24/7.',
      },
      {
        id: 'df-same-game',
        question: 'Is Dragon Fury the same game as VBlink?',
        answer:
          'Yes. Dragon Fury is the new name of the game formerly called V-Blink, also written VBlink. We list it under Dragon Fury with its official logo, and its slots and fish games are still here.',
      },
      {
        id: 'df-old-account',
        question: 'Will an old VBlink login work on Dragon Fury?',
        answer:
          'Do not rely on it. Tell support the name you knew the game by; they will confirm what you need and set up a Dragon Fury login on 99Sweepstakes if you do not have one.',
      },
      {
        id: 'df-cash-out',
        question: 'Can I cash out from Dragon Fury the same way as other games?',
        answer:
          'Yes. Dragon Fury follows the same house rules as every game on 99Sweepstakes: a minimum $10 deposit for each redemption request, at least 20-25 minutes of gameplay first, and no back-to-back redemptions. Your limit depends on whether you play under the 100-50 Rule or the No Bonus Rule.',
      },
      {
        id: 'df-deposit',
        question: 'What is the minimum deposit to play Dragon Fury?',
        answer:
          'The minimum deposit is $10, and your first deposit gets a 100% bonus. Ask support which bonus rule applies before you pay; the full rules are on the rules page.',
      },
    ],
    guides: [
      'ultra-panda-now-ultra-thunder',
      'how-fish-table-games-work',
      'sweepstakes-fish-games',
      'how-to-cash-out-sweepstakes-games',
      'what-is-a-sweepstakes-casino',
    ],
  },
  'royal-treasure': {
    dateModified: '2026-12-10',
    ogImage: '/images/feature/game-royal-treasure-og.jpg',
    ogImageAlt:
      'Official Royal Treasure game logo, still shown with the Golden Treasure artwork, in a white card with a gold border on a purple background with coin icons, and the title Royal Treasure 777 Login and Online Play on 99sweepstakes',
    intro:
      'Royal Treasure 777 on 99Sweepstakes is the treasure-themed sweepstakes platform many players still remember as Golden Treasure 777. The name changed, but the mix of slots and fish games did not. To play Royal Treasure online, you ask our team for a login, deposit from $10 and play under the same published house rules as every other game on the site.',
    steps: [
      {
        title: 'Request a Royal Treasure login',
        text: 'Tap Play Now on this page or leave your WhatsApp number. Mention Golden Treasure if that is the name you know; it is the same game.',
      },
      {
        title: 'Get your details from our team',
        text: 'The 99Sweepstakes team sets up your Royal Treasure account and sends your login with the current way to open the game.',
      },
      {
        title: 'Top up from $10 and start',
        text: 'Your first deposit gets a 100% bonus. Before you pay, ask support whether you are on the 100-50 Rule or the No Bonus Rule.',
      },
    ],
    sections: [
      {
        heading: 'Golden Treasure 777 is now Royal Treasure',
        paragraphs: [
          'Royal Treasure is the current name of the game formerly known as Golden Treasure, often written Golden Treasure 777. We list it under Royal Treasure and show the former name once. The game artwork shown here still carries the Golden Treasure logo, and the old Golden Treasure page addresses on this site now redirect here.',
          'Name changes like this happen on more than one platform. Our guide to [the Ultra Panda to Ultra Thunder rename](/guides/ultra-panda-now-ultra-thunder) uses another game on the site to show what a new name does and does not change for players.',
        ],
      },
      {
        heading: 'Getting your Royal Treasure login',
        paragraphs: [
          'There is no public sign-up form that creates a Royal Treasure account on its own. You ask for access through Play Now or your WhatsApp number, a member of our team sets up your login, and you receive your details with instructions for opening the game. Support is available 24/7, and you can also email support@99sweepstakes.com.',
          'One login opens the whole Royal Treasure lobby, so the slots and the fish games sit behind the same account. Want a second platform too? Ask the same team.',
        ],
      },
      {
        heading: 'Royal Treasure online: slots and fish games',
        paragraphs: [
          'The lobby mixes two styles of play. Slots are the calm option: pick a stake, spin and let the reels settle the result. Fish games are hands-on: targets move across the screen, you aim and fire, and every shot uses credits whether it lands or not, so a balance can move faster on a fish table than on a slot.',
          'New to fish shooting games? [Our fish table explainer](/guides/how-fish-table-games-work) covers aiming, bullets and fish values, and it is worth reading before your first Royal Treasure session.',
        ],
      },
      {
        heading: 'When your Royal Treasure login does not work',
        paragraphs: [
          'If the game will not let you in, contact support through the form on this page or by email, say that you play Royal Treasure (or Golden Treasure, if that is how you first knew it) and describe what you see on screen. Only the team that set up your account can check it or issue new details.',
          'Keep your login to yourself. The [system rules](/rules) say an account flagged as "at risk" needs a mandatory update and a good activity record keeps processing smooth, so an account that only you use is the easiest one to keep in good standing.',
        ],
      },
      {
        heading: 'Old Golden Treasure links, files and lookalike pages',
        paragraphs: [
          'Search for the old name and you will find sites, app files and social accounts that have nothing to do with 99Sweepstakes. They cannot create a Royal Treasure account on this site, and we cannot vouch for what they ask you to install or where they ask you to send money.',
          'The safe habit is simple: only follow access or payment instructions that come through the Play Now form, the WhatsApp contact or the support email listed on this page. If someone you do not know sends you a link, check with support before you open it. Our [guide to spotting unofficial APK sites](/guides/fire-kirin-official-download) lists the usual warning signs.',
        ],
      },
      {
        heading: 'Deposits, bonus and redemptions',
        paragraphs: [
          'Royal Treasure follows the same house rules as every game here. Your first deposit gets a 100% bonus, and after that you play under either the 100-50 Rule or the No Bonus Rule, which allows cash-outs of up to 3x your deposit. Free plays, jackpots and free spins won inside the game redeem at 10%. Each redemption needs at least 20-25 minutes of gameplay, and back-to-back redemptions are not allowed; the [full bonus and redemption rules](/rules) list every limit with examples.',
          'For the redemption side in plain steps, read [how redemptions work at 99Sweepstakes](/blog/how-cash-app-withdrawals-work), and [five habits for making your balance last](/blog/top-5-strategies-for-maximizing-sweeps-coins) shows how to plan a session around those limits.',
        ],
      },
      {
        heading: 'Play within your limits',
        paragraphs: [
          'Royal Treasure is entertainment, not a way to make money. It is for players aged 18 and over, and availability varies by state. Decide your budget before you top up, take breaks between sessions, and use our [responsible gaming tools](/responsible-gaming) if you want help setting limits. If playing stops being fun, stop.',
        ],
      },
      {
        heading: 'Other renamed games and similar lobbies',
        paragraphs: [
          '[Dragon Fury](/games/dragon-fury) was formerly V-Blink, [Ultra Thunder](/games/ultra-thunder) was formerly Ultra Panda, and [Estar](/games/estar) was formerly E-Game. Prefer a lobby that kept its name? [Fire Kirin](/games/fire-kirin) and [Milky Way](/games/milky-way) are set up through the same team.',
          'New to this kind of site? [What a sweepstakes casino is](/guides/what-is-a-sweepstakes-casino) explains the model in plain English, or [browse every game on 99Sweepstakes](/games).',
        ],
      },
    ],
    faqs: [
      {
        id: 'rt-login',
        question: 'How do I get a Royal Treasure 777 login?',
        answer:
          'Tap Play Now on this page or leave your WhatsApp number. Our team sets up your Royal Treasure login and tells you the current way to open the game. You can also email support@99sweepstakes.com; support is available 24/7.',
      },
      {
        id: 'rt-same-game',
        question: 'Is Royal Treasure the same game as Golden Treasure?',
        answer:
          'Yes. Royal Treasure is the new name of the game formerly known as Golden Treasure, or Golden Treasure 777. Its treasure-themed slots and fish games are still here, and the old Golden Treasure page addresses on this site redirect to this page.',
      },
      {
        id: 'rt-source',
        question: 'Where should I get Royal Treasure from?',
        answer:
          'Only from the 99Sweepstakes team. Your login and the current way to open the game come through the Play Now form, WhatsApp or the support email. Do not install files or follow links from sites that use the old Golden Treasure name.',
      },
      {
        id: 'rt-games',
        question: 'What games are in the Royal Treasure lobby?',
        answer:
          'Royal Treasure has a mix of treasure-themed slots and fish games. Fish games use credits on every shot, so read how fish table games work before you try one.',
      },
      {
        id: 'rt-deposit',
        question: 'How much do I need to start playing Royal Treasure online?',
        answer:
          'The minimum deposit is $10, and your first deposit gets a 100% bonus. Ask support which bonus rule applies before you pay; the full rules are on the rules page.',
      },
    ],
    guides: [
      'ultra-panda-now-ultra-thunder',
      'how-fish-table-games-work',
      'sweepstakes-fish-games',
      'what-is-a-sweepstakes-casino',
    ],
  },
  estar: {
    dateModified: '2026-12-12',
    ogImage: '/images/feature/game-estar-og.jpg',
    ogImageAlt:
      'Official Estar game logo, still shown with the E-Game artwork, in a white card with a gold border on a purple background with coin icons, and the title Estar 777 Login and Online Play on 99sweepstakes',
    intro:
      'Estar 777 on 99Sweepstakes is the gold-and-black sweepstakes lobby that many players first met as E-Game, or EGame. Only the name moved on: the slots and fish games are still the heart of it. To play Estar online, ask our team for an Estar login, add from $10 and play under the same published house rules that cover every game on the site.',
    steps: [
      {
        title: 'Ask for your Estar login',
        text: 'Tap Play Now on this page or leave your WhatsApp number. If you know the game as E-Game or EGame, say so; it is the same lobby.',
      },
      {
        title: 'Receive your account details',
        text: 'A member of the 99Sweepstakes team creates your Estar account and sends your login together with the current way to open the game.',
      },
      {
        title: 'Add from $10 and play',
        text: 'Your first deposit gets a 100% bonus. Check with support whether the 100-50 Rule or the No Bonus Rule applies to you before you top up.',
      },
    ],
    sections: [
      {
        heading: 'E-Game is now Estar 777',
        paragraphs: [
          'Estar is the current name of the game formerly known as E-Game, a name you will also see written as EGame. On this site the game is listed as Estar, and the former name appears once so returning players can find it. The logo artwork on this page still shows the E-Game design, and the old E-Game and EGame page addresses here now redirect to this page.',
          'Estar is one of several games on 99Sweepstakes that changed names. To see what a rename means for your account and your bookmarks, read [how a game rename works, using Ultra Panda as the example](/guides/ultra-panda-now-ultra-thunder).',
        ],
      },
      {
        heading: 'How the Estar login works',
        paragraphs: [
          'You cannot create an Estar account on your own through a public sign-up page. Instead, you request access with Play Now or your WhatsApp number, our team sets up the account, and you get your login details along with instructions for opening the game. Support runs 24/7, and support@99sweepstakes.com is there if you prefer email.',
          'A single Estar login covers the whole lobby, slots and fish games alike. If you would like an account on another platform as well, the same team can arrange it.',
        ],
      },
      {
        heading: 'Estar online: slots and fish games in gold and black',
        paragraphs: [
          'The look is sleek gold on black, and the lobby offers two ways to play. Slots are simple: choose your stake, spin and wait for the reels to stop. Fish games ask more of you, because you aim at moving targets and each shot spends credits whether it hits or misses. That is why a fish session can use up a balance quicker than a slot session.',
          'If you have not tried a fish shooter yet, [this walkthrough of fish table basics](/guides/how-fish-table-games-work) explains bullets, aiming and fish values before you play your first Estar round.',
        ],
      },
      {
        heading: 'Trouble signing in to Estar',
        paragraphs: [
          'When your Estar login stops working, reach support through the form on this page or by email. Tell them you play Estar, or E-Game if that is the name on your notes, and describe what the screen shows. Only the team that created your account can check it or send new details, so do not try a login from anywhere else.',
          'It also helps to keep the account to yourself. Our [house rules for accounts and redemptions](/rules) explain that an account flagged as "at risk" must be updated and that a good activity record keeps processing smooth.',
        ],
      },
      {
        heading: 'Copycat Estar and E-Game pages',
        paragraphs: [
          'Searching for Estar 777 or the old E-Game name turns up sites, files and social profiles that are not connected to 99Sweepstakes. None of them can set up an Estar account on this site, and we cannot vouch for anything they ask you to install or pay.',
          'Stick to the contact routes shown on this page: the Play Now form, WhatsApp and the support email. If a stranger sends you an Estar link or payment request, ask support about it before you open it. The red flags in [our APK safety checklist](/guides/fire-kirin-official-download) apply here as well.',
        ],
      },
      {
        heading: 'Deposits, bonus and cashing out',
        paragraphs: [
          'Estar uses the same house rules as every other game here. Your first deposit gets a 100% bonus; after that you play under the 100-50 Rule or the No Bonus Rule, which lets you cash out up to 3x your deposit. Free plays, jackpots and free spins won in the game redeem at 10%. A redemption needs at least 20-25 minutes of gameplay, and back-to-back redemptions are not allowed. Every limit is written out with examples in [the full rules](/rules).',
          'For the request itself, [our step-by-step cash-out guide](/guides/how-to-cash-out-sweepstakes-games) walks through it in order, [the redemption limits quick reference](/blog/how-cash-app-withdrawals-work) keeps the numbers on one screen, and [these five balance habits](/blog/top-5-strategies-for-maximizing-sweeps-coins) help you plan a session around them.',
        ],
      },
      {
        heading: 'Keep Estar fun',
        paragraphs: [
          'Estar is a form of entertainment, not a source of income. Play is for adults aged 18 and over, and availability varies by state. Set your budget before you deposit, take regular breaks and use our [responsible gaming tools](/responsible-gaming) if you want help with limits. When it stops feeling like fun, take a step back.',
        ],
      },
      {
        heading: 'More renamed games and other lobbies',
        paragraphs: [
          'Estar is not the only new name in the catalogue: [Royal Treasure](/games/royal-treasure) was formerly Golden Treasure, [Dragon Fury](/games/dragon-fury) was formerly V-Blink and [Ultra Thunder](/games/ultra-thunder) was formerly Ultra Panda. If you prefer a lobby that kept its name, [Fire Kirin](/games/fire-kirin) and [Game Vault](/games/game-vault) are set up by the same team.',
          'First time on a site like this? [Our sweepstakes casino explainer](/guides/what-is-a-sweepstakes-casino) covers how the model works, or you can [see the full list of games](/games).',
        ],
      },
    ],
    faqs: [
      {
        id: 'es-login',
        question: 'How do I get an Estar 777 login?',
        answer:
          'Tap Play Now on this page or leave your WhatsApp number. Our team creates your Estar account and sends your login with the current way to open the game. You can also email support@99sweepstakes.com; support is available 24/7.',
      },
      {
        id: 'es-same-game',
        question: 'Is Estar the same game as E-Game or EGame?',
        answer:
          'Yes. Estar is the new name of the game formerly known as E-Game, also written EGame. Its slots and fish games are still here, and the old E-Game and EGame page addresses on this site redirect to this page.',
      },
      {
        id: 'es-where-login',
        question: 'Can I use an Estar login page from another website?',
        answer:
          'No. Use only the login our team sends you through the Play Now form, WhatsApp or the support email. Other sites using the Estar or E-Game name cannot create or check an account on 99Sweepstakes.',
      },
      {
        id: 'es-games',
        question: 'What can I play on Estar online?',
        answer:
          'Estar has slots and fish games with a sleek gold-and-black style. In fish games every shot uses credits, so read how fish table games work before you try one.',
      },
      {
        id: 'es-cash-out',
        question: 'What do I need before I cash out on Estar?',
        answer:
          'Each redemption request needs a minimum $10 deposit and at least 20-25 minutes of gameplay, and back-to-back redemptions are not allowed. Your limit depends on the bonus rule you play under; the rules page lists every limit.',
      },
    ],
    guides: [
      'ultra-panda-now-ultra-thunder',
      'how-fish-table-games-work',
      'sweepstakes-fish-games',
      'how-to-cash-out-sweepstakes-games',
      'what-is-a-sweepstakes-casino',
    ],
  },
};
