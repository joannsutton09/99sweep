import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Pill } from '@/components/ui/pill';
import { StepCard } from '@/components/ui/step-card';
import { PromoCard } from '@/components/ui/promo-card';
import { SpinWheel } from '@/components/ui/spin-wheel';
import {
  freeSpinHero,
  freeSpinSteps,
  promotionsList,
  sweepstakesTermsText,
} from '@/content/promotions';

export const metadata: Metadata = {
  title: 'Daily Free Spins & Promotions | 99sweepstakes',
  description:
    'Spin the wheel every day for a guaranteed chance to win Gold Coins, Sweeps Coins, and exclusive multipliers. Free daily login bonuses with no purchase necessary.',
  alternates: {
    canonical: 'https://99sweepstakes.com/free-spin',
  },
  openGraph: {
    title: 'Daily Free Spins | 99sweepstakes',
    description:
      'Spin the neon sweepstakes wheel every 24 hours. Unlock welcome bonuses and multiplier streaks.',
    url: 'https://99sweepstakes.com/free-spin',
  },
};

export default function FreeSpinPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Daily Free Spins | 99sweepstakes',
    description: freeSpinHero.subtitle,
    url: 'https://99sweepstakes.com/free-spin',
  };

  return (
    <div className="pb-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Hero Section (Figma 34:1886) */}
      <section className="relative overflow-hidden pt-8 pb-12 text-center">
        {/* Background Glow */}
        <div
          className="pointer-events-none absolute top-10 left-1/2 h-[420px] w-[760px] -translate-x-1/2 rounded-full bg-[var(--primary)] opacity-30 blur-[130px]"
          aria-hidden="true"
        />

        <div className="relative mx-auto max-w-[1140px] px-6">
          <div className="flex justify-center">
            <Pill tint="amber" className="shadow-[0_0_24px_rgba(255,197,46,0.3)]">
              {freeSpinHero.eyebrow}
            </Pill>
          </div>

          <h1 className="mt-4 font-['Outfit'] text-5xl font-black tracking-tight text-[var(--text-strong)] sm:text-6xl lg:text-[64px]">
            {freeSpinHero.title}
          </h1>

          <p className="mx-auto mt-4 max-w-[720px] font-['Inter'] text-lg leading-relaxed text-[var(--text-body)] sm:text-xl">
            {freeSpinHero.subtitle}
          </p>
        </div>
      </section>

      {/* 500px Interactive Wheel (Figma 34:1891) */}
      <section className="mx-auto max-w-[1140px] px-6 pb-16">
        <div className="flex justify-center">
          <SpinWheel />
        </div>
      </section>

      {/* How It Works (Figma 34:1895, H2 32) */}
      <section className="mx-auto max-w-[1140px] px-6 py-12">
        <div className="mb-10 text-center">
          <h2 className="font-['Outfit'] text-3xl font-black text-[var(--text-heading)] sm:text-4xl">
            How It Works
          </h2>
          <p className="mt-2 font-['Inter'] text-base text-[var(--text-body)] sm:text-[17px]">
            Three simple steps to unlock and claim your daily promotional rewards.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {freeSpinSteps.map((step) => (
            <StepCard
              key={step.number}
              number={step.number}
              title={step.title}
              description={step.description}
            />
          ))}
        </div>
      </section>

      {/* Current Promotions (Figma 34:1911) */}
      <section className="mx-auto max-w-[1140px] px-6 py-12">
        <div className="mb-10 text-center">
          <h2 className="font-['Outfit'] text-3xl font-black text-[var(--text-heading)] sm:text-4xl">
            Current Promotions
          </h2>
          <p className="mt-2 font-['Inter'] text-base text-[var(--text-body)] sm:text-[17px]">
            Maximize your coin rewards with recurring community events and welcome offers.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {promotionsList.map((promo) => (
            <PromoCard
              key={promo.id}
              badgeLabel={promo.badgeLabel}
              badgeTint={promo.badgeTint}
              title={promo.title}
              description={promo.description}
            />
          ))}
        </div>
      </section>

      {/* Terms Box (Figma 34:1930, r16, border) */}
      <section className="mx-auto max-w-[1140px] px-6 pt-8">
        <div className="glass-card rounded-[20px] p-6 sm:p-8">
          <h3 className="font-['Outfit'] text-sm font-bold tracking-wider text-[var(--accent)] uppercase">
            PROMOTIONAL SWEEPSTAKES TERMS & CONDITIONS
          </h3>
          <p className="mt-3 font-['Inter'] text-sm leading-[22px] text-[var(--text-body)]">
            {sweepstakesTermsText}
          </p>
          <div className="mt-4">
            <Link
              href="/sweepstakes-rules"
              className="font-['Inter'] text-sm font-bold text-[var(--primary-text)] underline hover:text-white"
            >
              Read Official Sweepstakes Rules & Free Alternate Route of Entry
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
