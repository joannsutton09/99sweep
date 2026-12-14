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
import { homeGames, gamePageHref } from '@/content/home-games';
import { guides, GUIDES_PATH } from '@/content/guides';
import { homeFaqs } from '@/content/faqs';
import { StickyCtaBar } from '@/components/layout/sticky-cta-bar';
import { GameTile, GameBadge } from './game-tile';

// Hero points: only claims the site already makes (see trust/bonuses below and src/content/rules.ts).
const heroPoints = [
  { icon: Gift, label: '100% first deposit bonus' },
  { icon: Zap, label: 'Fast cash-outs' },
  { icon: Headphones, label: '24/7 support' },
  { icon: UserPlus, label: 'We set up your login' },
];

// Official logos shown in the first screen so visitors instantly see which games they can get.
const heroLogos = homeGames.slice(0, 6);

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
    text: 'Share 99Sweepstakes with friends through our Refer & Earn program.',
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
      {/* 1. HERO — simple text + icons + one CTA */}
      <section className="simple-hero relative mx-auto flex max-w-[880px] flex-col items-center px-5 pt-6 pb-10 text-center sm:px-6 sm:pt-12 lg:pt-20 lg:pb-16">
        <span className="simple-hero-badge mb-4 inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-bold">
          <BadgeCheck className="h-4 w-4" aria-hidden /> Official game agent
        </span>
        <h1 className="font-['Outfit'] text-[34px] leading-[1.08] font-black tracking-tight text-white sm:text-5xl lg:text-[60px]">
          99Sweepstakes: play <span className="royale-text-gradient">sweepstakes games</span> online
        </h1>
        <p className="text-royale-muted mt-3 max-w-[600px] text-[16px] leading-relaxed sm:mt-4 sm:text-lg">
          At 99Sweepstakes you get Fire Kirin, Juwa, Orion Stars, Milky Way and more in one place.
          Pick a game and our team sets up your login, with a 100% bonus on your first deposit.
        </p>
        <ul
          aria-label="Popular games"
          className="mt-4 flex flex-wrap justify-center gap-2 sm:mt-5 sm:gap-3"
        >
          {heroLogos.map((g) => (
            <li key={g.id}>
              <Link
                href={gamePageHref(g)}
                data-track-cta={`Hero logo: ${g.name}`}
                data-track-location="Home Hero"
                className="block rounded-xl"
                title={g.name}
              >
                <GameTile
                  game={g}
                  sizes="64px"
                  priority
                  className="w-[44px] rounded-xl sm:w-[64px]"
                />
                <span className="sr-only">{g.name}</span>
              </Link>
            </li>
          ))}
        </ul>
        <ul className="mt-4 grid w-full max-w-[720px] grid-cols-2 gap-2 sm:mt-8 sm:grid-cols-4 sm:gap-3">
          {heroPoints.map(({ icon: Icon, label }) => (
            <li
              key={label}
              className="simple-hero-point flex items-center gap-2 rounded-2xl px-2.5 py-2 text-left sm:flex-col sm:gap-2 sm:py-4 sm:text-center"
            >
              <span className="simple-hero-ic grid h-8 w-8 shrink-0 place-items-center rounded-xl sm:h-9 sm:w-9">
                <Icon className="h-5 w-5" strokeWidth={2} aria-hidden />
              </span>
              <span className="font-['Outfit'] text-[14px] leading-tight font-bold text-white sm:text-[15px]">
                {label}
              </span>
            </li>
          ))}
        </ul>
        <div id="home-hero-cta" className="flex w-full flex-col items-center">
          <a
            href="#games"
            data-track-cta="Get My Game Login"
            data-track-location="Home Hero"
            className="royale-btn-gold mt-6 min-h-[52px] w-full max-w-[360px] justify-center py-4 text-xl sm:mt-8 sm:w-auto sm:px-12"
          >
            <Play className="h-5 w-5 fill-current" aria-hidden /> Get My Game Login
          </a>
          <Link
            href="/games"
            data-track-cta="Browse games"
            data-track-location="Home Hero"
            className="simple-hero-link mt-2 inline-flex min-h-[44px] items-center text-[15px] font-bold underline-offset-4 hover:underline"
          >
            Browse games →
          </Link>
        </div>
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
            All 99Sweepstakes games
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
                <Link
                  href={gamePageHref(g)}
                  data-track-cta="Play Now"
                  data-track-location={`Home Games Grid: ${g.name}`}
                  className="royale-btn-gold min-h-[44px] justify-center py-2.5"
                >
                  <Play className="h-4 w-4 fill-current" aria-hidden /> Play Now
                </Link>
                <Link
                  href={gamePageHref(g)}
                  className="royale-btn-ghost min-h-[44px] justify-center py-2 text-sm"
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
              className="text-royale-gold inline-flex min-h-[44px] items-center text-sm font-bold underline-offset-4 hover:underline"
            >
              Read the bonus rules →
            </Link>
          </div>
          <ul className="grid items-start gap-4 md:grid-cols-3">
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
              Start on 99Sweepstakes in three steps
            </h2>
          </div>
          <ol className="grid items-start gap-4 md:grid-cols-3">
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
            <a
              href="#games"
              data-track-cta="Pick your game"
              data-track-location="Home How It Works"
              className="royale-btn-gold min-h-[48px] px-8 py-3.5 text-lg"
            >
              <Play className="h-5 w-5 fill-current" aria-hidden /> Pick your game
            </a>
          </div>
        </section>
      </div>
      {/* 6. GUIDES — crawlable links to every guide from the home page */}
      <section id="guides" className="mx-auto max-w-[1180px] px-4 py-16 sm:px-6">
        <div className="mb-8 text-center">
          <Eyebrow>Guides</Eyebrow>
          <h2 className="mt-2 font-['Outfit'] text-3xl font-black text-white sm:text-4xl">
            Sweepstakes game guides
          </h2>
        </div>
        <ul className="grid items-start gap-4 md:grid-cols-2 lg:grid-cols-3">
          {guides.map((g) => (
            <li key={g.slug} className="royale-card rounded-2xl p-5">
              <Link href={`${GUIDES_PATH}/${g.slug}`} className="block">
                <h3 className="font-['Outfit'] text-lg font-extrabold text-white">{g.title}</h3>
                <p className="text-royale-muted mt-1 text-sm">{g.summary}</p>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-center">
          <Link href={GUIDES_PATH} className="text-royale-gold font-bold underline">
            All guides
          </Link>
          {' · '}
          <Link href="/blog" className="text-royale-gold font-bold underline">
            Blog
          </Link>
        </p>
      </section>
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

      <StickyCtaBar
        primaryHref="#games"
        primaryLabel="Pick a Game"
        watchId="home-hero-cta"
        secondary="contact"
        location="Home"
      />
    </div>
  );
}
