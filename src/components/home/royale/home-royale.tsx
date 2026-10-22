import Link from 'next/link';
import {
  BadgeCheck,
  Zap,
  Headphones,
  Gamepad2,
  UserPlus,
  Trophy,
  Gift,
  Users,
  Play,
  ChevronDown,
} from 'lucide-react';
import { homeGames, gamePageHref, homeHeroIntro } from '@/content/home-games';
import { homeFaqs } from '@/content/faqs';
import { ChatHero } from './chat-hero';
import { MobileStickyBar } from './mobile-sticky-bar';
import { GameTile, GameBadge } from './game-tile';

const trust = [
  {
    icon: BadgeCheck,
    title: 'Official Agent',
    text: 'Get your account straight from the official agent.',
  },
  {
    icon: Zap,
    title: 'Fast Deposits & Cashouts',
    text: 'Redemptions are processed promptly by our team.',
  },
  { icon: Headphones, title: '24/7 Support', text: 'Our support team is here around the clock.' },
];

// Only bonuses already stated on the site (see src/content/rules.ts & site.ts).
const bonuses = [
  {
    icon: Gift,
    tag: 'New players',
    title: '100% First Deposit Bonus',
    text: 'Top up and get a 100% bonus on your first deposit.',
  },
  {
    icon: Trophy,
    tag: 'Every deposit',
    title: '100-50 Rule Bonus',
    text: 'Every deposit receives a 100% bonus under the 100-50 Rule.',
  },
  {
    icon: Users,
    tag: 'Refer & Earn',
    title: 'Refer a Friend',
    text: 'Share 99sweepstakes with friends through our Refer & Earn program.',
  },
];

const steps = [
  {
    icon: Gamepad2,
    title: 'Pick a game',
    text: 'Choose your game — Juwa, Orion Stars, Fire Kirin and more.',
  },
  {
    icon: UserPlus,
    title: 'Get your account',
    text: 'Message us or leave your details and we set up your game account.',
  },
  {
    icon: Trophy,
    title: 'Start playing',
    text: 'Deposit, claim your bonus and play by the simple house rules.',
  },
];

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <span className="text-royale-gold font-['Outfit'] text-xs font-bold tracking-[3px] uppercase">
      {children}
    </span>
  );
}

export function HomeRoyale() {
  return (
    <div className="royale-home text-royale-text relative -mt-[110px] overflow-hidden pt-[110px] pb-24 lg:pb-0">
      {/* 1. HERO */}
      <section className="relative mx-auto grid max-w-[1180px] gap-4 px-4 pt-2 pb-10 sm:px-6 lg:grid-cols-[0.85fr_1.15fr] lg:items-center lg:gap-12 lg:pt-16 lg:pb-16">
        <div className="flex flex-col items-center text-center sm:items-start sm:text-left">
          <span className="border-royale-gold/40 bg-royale-gold/10 text-royale-gold mb-2 hidden items-center gap-2 rounded-full border px-3 py-1 text-xs font-bold sm:inline-flex">
            <BadgeCheck className="h-4 w-4" aria-hidden /> Official game agent
          </span>
          <h1 className="font-['Outfit'] text-[26px] leading-[1.1] font-black tracking-tight text-white sm:text-5xl lg:text-[52px]">
            <span className="sm:hidden">
              Tap any game to get <span className="royale-text-gradient">free credits</span> and
              start playing
            </span>
            <span className="hidden sm:inline">
              Play <span className="royale-text-gradient">sweepstakes games online</span> in one
              place
            </span>
          </h1>
          <p className="text-royale-muted mt-2 hidden max-w-[520px] text-sm leading-relaxed sm:mt-4 sm:block sm:text-lg">
            {homeHeroIntro}
          </p>
          <div className="mt-6 hidden flex-wrap gap-3 lg:flex">
            <a href="#chat" className="royale-btn-gold px-7 py-3.5 text-lg">
              <Play className="h-5 w-5 fill-current" aria-hidden /> Play Now
            </a>
            <a href="#games" className="royale-btn-ghost px-6 py-3.5">
              Browse all games
            </a>
          </div>
        </div>
        <ChatHero />
      </section>

      {/* 2. TRUST BAR */}
      <section aria-label="Why play with us" className="royale-band">
        <ul className="mx-auto grid max-w-[1180px] grid-cols-1 gap-3 px-4 py-5 sm:grid-cols-3 sm:px-6">
          {trust.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex items-center gap-3">
              <span className="bg-royale-purple/20 text-royale-gold ring-royale-purple/50 grid h-11 w-11 shrink-0 place-items-center rounded-xl ring-1">
                <Icon className="h-5 w-5" aria-hidden />
              </span>
              <div>
                <p className="font-['Outfit'] font-extrabold text-white">{title}</p>
                <p className="text-royale-muted text-sm">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* 3. GAMES GRID */}
      <section id="games" className="mx-auto max-w-[1180px] scroll-mt-28 px-4 py-16 sm:px-6">
        <div className="mb-8 text-center">
          <Eyebrow>Our games</Eyebrow>
          <h2 className="mt-2 font-['Outfit'] text-3xl font-black text-white sm:text-4xl">
            All our sweepstakes games
          </h2>
          <p className="text-royale-muted mt-2">
            Every game follows the same simple{' '}
            <Link href="/rules" className="text-royale-gold underline-offset-4 hover:underline">
              sweepstakes game rules
            </Link>
            .{' '}
            <Link href="/games" className="text-royale-gold underline-offset-4 hover:underline">
              Browse all sweepstakes games
            </Link>
          </p>
        </div>
        <ul className="flex flex-wrap justify-center gap-3 sm:gap-5">
          {homeGames.map((g) => (
            <li
              key={g.id}
              className="royale-card flex w-[calc(50%-0.375rem)] flex-col rounded-2xl p-3 sm:w-[calc(33.333%-0.84rem)] lg:w-[calc(20%-1rem)]"
            >
              <div className="relative">
                <GameTile game={g} sizes="(max-width:640px) 45vw, 260px" />
                {g.badge && (
                  <span className="absolute top-2 left-2">
                    <GameBadge kind={g.badge} />
                  </span>
                )}
              </div>
              <h3 className="mt-3 font-['Outfit'] text-lg leading-tight font-extrabold text-white">
                {g.name}
              </h3>
              <p className="text-royale-muted min-h-[1rem] text-xs">
                {g.formerly ? `formerly ${g.formerly}` : ' '}
              </p>
              <div className="mt-3 flex flex-col gap-2">
                <Link href={gamePageHref(g)} className="royale-btn-gold justify-center py-2.5">
                  <Play className="h-4 w-4 fill-current" aria-hidden /> Play Now
                </Link>
                <Link
                  href={gamePageHref(g)}
                  className="royale-btn-ghost justify-center py-2 text-sm"
                  aria-label={`${g.name} details`}
                >
                  Details
                </Link>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* 4. BONUSES */}
      <section className="mx-auto max-w-[1180px] px-4 pb-16 sm:px-6">
        <div className="royale-bonus-strip rounded-3xl p-5 sm:p-8">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <Eyebrow>Bonuses</Eyebrow>
              <h2 className="mt-2 font-['Outfit'] text-3xl font-black text-white">
                Boost every deposit
              </h2>
            </div>
            <Link
              href="/rules"
              className="text-royale-gold text-sm font-bold underline-offset-4 hover:underline"
            >
              Read the bonus rules →
            </Link>
          </div>
          <ul className="grid gap-4 md:grid-cols-3">
            {bonuses.map(({ icon: Icon, tag, title, text }) => (
              <li
                key={title}
                className="bg-royale-midnight/60 rounded-2xl border border-white/10 p-5"
              >
                <div className="flex items-center justify-between">
                  <Icon className="text-royale-gold h-7 w-7" aria-hidden />
                  <span className="bg-royale-magenta/20 rounded-full px-2.5 py-0.5 text-[11px] font-bold tracking-wide text-[#ff9bd4] uppercase">
                    {tag}
                  </span>
                </div>
                <h3 className="mt-3 font-['Outfit'] text-xl font-extrabold text-white">{title}</h3>
                <p className="text-royale-muted mt-1 text-sm">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 5. HOW IT WORKS */}
      <div className="royale-band-alt pt-16">
        <section
          id="how-it-works"
          className="mx-auto max-w-[1180px] scroll-mt-28 px-4 pb-16 sm:px-6"
        >
          <div className="mb-8 text-center">
            <Eyebrow>How it works</Eyebrow>
            <h2 className="mt-2 font-['Outfit'] text-3xl font-black text-white sm:text-4xl">
              Start in three steps
            </h2>
          </div>
          <ol className="grid gap-4 md:grid-cols-3">
            {steps.map(({ icon: Icon, title, text }, i) => (
              <li key={title} className="royale-card relative rounded-2xl p-6">
                <span className="royale-text-gradient font-['Outfit'] text-5xl font-black">
                  {i + 1}
                </span>
                <Icon
                  className="text-royale-purple-text absolute top-6 right-6 h-7 w-7"
                  aria-hidden
                />
                <h3 className="mt-2 font-['Outfit'] text-xl font-extrabold text-white">{title}</h3>
                <p className="text-royale-muted mt-1 text-sm">{text}</p>
              </li>
            ))}
          </ol>
          <div className="mt-8 flex justify-center">
            <a href="#chat" className="royale-btn-gold px-8 py-3.5 text-lg">
              <Play className="h-5 w-5 fill-current" aria-hidden /> Pick your game
            </a>
          </div>
        </section>
      </div>
      {/* 7. FAQ */}
      <section id="faq" className="mx-auto max-w-[860px] px-4 pb-20 sm:px-6">
        <div className="mb-8 text-center">
          <Eyebrow>FAQ</Eyebrow>
          <h2 className="mt-2 font-['Outfit'] text-3xl font-black text-white sm:text-4xl">
            Questions & answers
          </h2>
        </div>
        <div className="flex flex-col gap-3">
          {homeFaqs.map((f) => (
            <details
              key={f.id}
              className="royale-faq group border-royale-border bg-royale-surface rounded-2xl border px-5"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-['Outfit'] font-bold text-white">
                {f.question}
                <ChevronDown
                  className="text-royale-gold h-5 w-5 shrink-0 transition-transform group-open:rotate-180"
                  aria-hidden
                />
              </summary>
              <p className="text-royale-muted pb-4 text-[15px] leading-relaxed">{f.answer}</p>
            </details>
          ))}
        </div>
      </section>

      <MobileStickyBar />
    </div>
  );
}
