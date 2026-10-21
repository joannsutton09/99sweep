'use client';

import React from 'react';
import Link from 'next/link';
import { Zap, ShieldCheck, Gift, Check } from 'lucide-react';
import { Pill } from '@/components/ui/pill';
import { Button } from '@/components/ui/button';
import { HighlightIcon } from '@/components/ui/highlight-icon';
import { SectionHeader } from '@/components/ui/section-header';
import { StatsTicker } from '@/components/ui/stat-pill';
import { GameCard } from '@/components/game/game-card';
import { GlassCard } from '@/components/ui/glass-card';
import { StepCard } from '@/components/ui/step-card';
import { FeatureCard } from '@/components/ui/feature-card';
import { TestimonialCard } from '@/components/ui/testimonial-card';
import { MetricCard } from '@/components/ui/metric-card';
import { Accordion } from '@/components/ui/accordion';
import { CtaBanner } from '@/components/ui/cta-banner';
import { GlowBackground } from '@/components/ui/glow-background';
import { track } from '@/lib/analytics';

import {
  heroContent,
  statsTickerData,
  trendingHeader,
  moreGamesHeader,
  seoSectionContent,
  howToPlayContent,
  trustContent,
  testimonialsContent,
  referralSectionContent,
  ctaBannerContent,
} from '@/content/site';
import { homeFaqs } from '@/content/faqs';
import { gamesCatalogue } from '@/content/games-data';
import { GameLogo } from '@/components/game/game-art';
import { RulesSummary } from '@/components/rules/rules-summary';

export function HomeView() {
  return (
    <div className="relative min-h-screen overflow-hidden text-[var(--text-body)]">
      {/* Background Soft Radial Glows */}
      <GlowBackground variant="home" />

      {/* ========================================================
          1. HERO SECTION (34:638)
      ======================================================== */}
      <section className="relative z-10 mx-auto max-w-[1140px] px-6 pt-8 pb-16 lg:pt-14 lg:pb-24">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left Column: Headline, Copy, CTAs */}
          <div className="flex flex-col items-start lg:col-span-6">
            <Pill
              tint="purple"
              hasDot
              dotColor="green"
              className="mb-6 shadow-[0_0_24px_rgba(124,61,255,0.35)]"
            >
              {heroContent.statusTag}
            </Pill>

            <h1 className="font-['Outfit'] text-5xl leading-[1.08] font-black tracking-tight text-[var(--text-strong)] sm:text-6xl lg:text-[68px]">
              {heroContent.h1White} <br />
              <span className="text-gradient-brand">{heroContent.h1Gradient}</span>
            </h1>

            <p className="mt-5 max-w-[520px] font-['Inter'] text-lg leading-[28px] text-[var(--text-body)] sm:text-xl sm:leading-[32px]">
              {heroContent.description}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Button
                href="/signup"
                variant="primary-gradient"
                size="lg"
                onClick={() =>
                  track('cta_click', { cta: 'Start Playing Free', location: 'Hero Home' })
                }
              >
                {heroContent.ctaPrimary}
              </Button>
              <Button href="#how-to-play" variant="secondary-outline" size="lg">
                {heroContent.ctaSecondary}
              </Button>
            </div>
          </div>

          {/* Right Column: client game logos */}
          <div className="lg:col-span-6">
            <div className="grid grid-cols-3 gap-3 sm:gap-4">
              {gamesCatalogue.slice(0, 9).map((game, i) => (
                <Link
                  key={game.slug}
                  href={`/games/${game.slug}`}
                  className="block rounded-2xl border border-white/15 shadow-[0_8px_24px_rgba(4,5,14,0.5)] transition-transform hover:-translate-y-1 hover:shadow-[0_0_30px_rgba(124,61,255,0.45)]"
                >
                  <GameLogo
                    src={game.logo}
                    alt={game.logoAlt}
                    priority={i < 3}
                    sizes="(max-width: 1024px) 30vw, 180px"
                    className="rounded-2xl"
                  />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================
          2. LIVE STATS TICKER (34:700)
      ======================================================== */}
      <section className="relative z-10 px-6 py-4">
        <StatsTicker stats={statsTickerData} />
      </section>

      {/* ========================================================
          3. ALL 13 GAMES
      ======================================================== */}
      <section
        id="games"
        className="relative z-10 mx-auto max-w-[1140px] scroll-mt-24 px-6 pt-24 pb-16"
      >
        <SectionHeader
          eyebrow={trendingHeader.eyebrow}
          title={trendingHeader.title}
          subtitle={trendingHeader.subtitle}
          align="center"
        />

        <div className="grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
          {gamesCatalogue.map((game) => (
            <GameCard key={game.slug} game={game} variant="home-grid" />
          ))}
        </div>

        <div className="mt-12 flex flex-wrap justify-center gap-4">
          <Button
            href="/games"
            variant="primary-gradient"
            size="lg"
            onClick={() =>
              track('cta_click', { cta: 'View All Games', location: 'Home Games Grid' })
            }
          >
            {moreGamesHeader.cta}
          </Button>
          <Button href="/rules" variant="secondary-outline" size="lg">
            Read the Game Rules
          </Button>
        </div>
      </section>

      {/* ========================================================
          4. RULES SUMMARY
      ======================================================== */}
      <section className="relative z-10 mx-auto max-w-[1140px] px-6 py-8">
        <RulesSummary heading="Game Rules at a Glance" />
      </section>

      {/* ========================================================
          5. SEO – WHAT ARE SWEEPSTAKES CASINOS (34:915)
      ======================================================== */}
      <section className="relative z-10 mx-auto max-w-[1140px] px-6 py-20">
        <div className="mx-auto max-w-3xl text-center">
          <span className="font-['Outfit'] text-[13px] font-bold tracking-[3px] text-[var(--primary-text)] uppercase">
            {seoSectionContent.eyebrow}
          </span>
          <h2 className="mt-3 font-['Outfit'] text-3xl font-black text-[var(--text-heading)] sm:text-4xl sm:text-[42px]">
            {seoSectionContent.title}
          </h2>
          <div className="mt-6 flex flex-col gap-4 font-['Inter'] text-[17px] leading-[1.75] text-[var(--text-body)]">
            {seoSectionContent.paragraphs.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </div>
        </div>

        {/* 3 Highlight Cards */}
        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-3">
          {seoSectionContent.highlightCards.map((card) => (
            <GlassCard
              key={card.id}
              isSolid
              radius={16}
              hoverable
              className="flex flex-col p-8 transition-transform"
            >
              <HighlightIcon id={card.id} />
              <h3 className="font-['Outfit'] text-[20px] font-extrabold text-[var(--text-heading)]">
                {card.title}
              </h3>
              <p className="mt-3 font-['Inter'] text-[15px] leading-relaxed text-[var(--text-body)]">
                {card.description}
              </p>
            </GlassCard>
          ))}
        </div>
      </section>

      {/* ========================================================
          6. HOW TO PLAY & WIN (34:930)
      ======================================================== */}
      <section
        id="how-to-play"
        className="relative z-10 mx-auto max-w-[1140px] scroll-mt-24 px-6 py-16"
      >
        <SectionHeader
          eyebrow={howToPlayContent.eyebrow}
          title={howToPlayContent.title}
          subtitle={howToPlayContent.intro}
          align="center"
        />

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {howToPlayContent.steps.map((st) => (
            <StepCard
              key={st.step}
              step={st.step}
              title={st.title}
              description={st.description}
              isSolid
            />
          ))}
        </div>

        <p className="mx-auto mt-12 max-w-3xl text-center font-['Inter'] text-base leading-relaxed text-[var(--text-body)]">
          {howToPlayContent.closing}
        </p>
      </section>

      {/* ========================================================
          7. WHY PLAYERS TRUST US (34:953)
      ======================================================== */}
      <section className="relative z-10 mx-auto max-w-[1140px] px-6 py-16">
        <SectionHeader
          eyebrow={trustContent.eyebrow}
          title={trustContent.title}
          subtitle={trustContent.subtitle}
          align="center"
        />

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
          <FeatureCard
            icon={<Zap className="h-6 w-6 text-[var(--accent)]" />}
            title={trustContent.features[0].title}
            description={trustContent.features[0].description}
            iconVariant="amber"
          />
          <FeatureCard
            icon={<ShieldCheck className="h-6 w-6 text-[var(--primary-text)]" />}
            title={trustContent.features[1].title}
            description={trustContent.features[1].description}
            iconVariant="purple"
          />
          <FeatureCard
            icon={<Gift className="h-6 w-6 text-[var(--success)]" />}
            title={trustContent.features[2].title}
            description={trustContent.features[2].description}
            iconVariant="green"
          />
        </div>
      </section>

      {/* ========================================================
          8. TESTIMONIALS (34:982)
      ======================================================== */}
      <section className="relative z-10 mx-auto max-w-[1140px] px-6 py-16">
        <SectionHeader
          eyebrow={testimonialsContent.eyebrow}
          title={testimonialsContent.title}
          subtitle={testimonialsContent.subtitle}
          align="center"
        />

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
          {testimonialsContent.items.map((item) => (
            <TestimonialCard
              key={item.id}
              quote={item.quote}
              author={item.author}
              role={item.role}
              rating={item.rating}
              isHighlighted={item.isHighlighted}
            />
          ))}
        </div>
      </section>

      {/* ========================================================
          9. REFERRAL / AFFILIATE TEASER (34:1068)
      ======================================================== */}
      <section className="relative z-10 mx-auto max-w-[1140px] px-6 py-16">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12">
          {/* Left Column: Teaser & Bullets */}
          <div className="flex flex-col items-start lg:col-span-6">
            <Pill tint="green" size="sm" className="mb-4">
              {referralSectionContent.badge}
            </Pill>
            <h2 className="font-['Outfit'] text-3xl leading-tight font-black text-[var(--text-heading)] sm:text-4xl lg:text-[44px]">
              {referralSectionContent.title}
            </h2>
            <p className="mt-4 font-['Inter'] text-base leading-relaxed text-[var(--text-body)] sm:text-[17px]">
              {referralSectionContent.description}
            </p>

            <ul className="mt-6 flex flex-col gap-3">
              {referralSectionContent.bullets.map((bullet, idx) => (
                <li
                  key={idx}
                  className="flex items-center gap-3 text-[15px] text-[var(--text-heading)]"
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[var(--tint-green-border)] bg-[var(--tint-green-bg)] text-[var(--success)]">
                    <Check className="h-3 w-3 stroke-[3]" />
                  </span>
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>

            <div className="mt-8">
              <Button
                href="/affiliates"
                variant="success-green"
                size="lg"
                onClick={() =>
                  track('cta_click', { cta: 'Join Affiliate Program', location: 'Home Referral' })
                }
              >
                {referralSectionContent.cta}
              </Button>
            </div>
          </div>

          {/* Right Column: 2x2 Metric Cards */}
          <div className="grid auto-rows-fr grid-cols-2 gap-4 lg:col-span-6">
            {referralSectionContent.metrics.map((m) => (
              <MetricCard
                key={m.id}
                value={m.value}
                label={m.label}
                icon={m.icon}
                className="h-full"
              />
            ))}
          </div>
        </div>
      </section>

      {/* ========================================================
          10. FAQ ACCORDION (34:1125)
      ======================================================== */}
      <section className="relative z-10 mx-auto max-w-[1140px] px-6 py-16">
        <SectionHeader
          eyebrow="Help Desk"
          title="Frequently Asked Questions"
          subtitle="Got questions? We've got answers."
          align="center"
        />

        <Accordion items={homeFaqs} />
      </section>

      {/* ========================================================
          11. FINAL CTA BANNER (34:1169)
      ======================================================== */}
      <section className="relative z-10 px-6 py-16">
        <CtaBanner
          title={ctaBannerContent.title}
          subtitle={ctaBannerContent.subtitle}
          buttonText={ctaBannerContent.ctaText}
          buttonHref={ctaBannerContent.ctaHref}
        />
      </section>
    </div>
  );
}
