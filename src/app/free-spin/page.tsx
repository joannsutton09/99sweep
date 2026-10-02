import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Navbar } from '@/components/layout/navbar';
import { Footer } from '@/components/layout/footer';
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
  openGraph: {
    title: 'Daily Free Spins | 99sweepstakes',
    description:
      'Spin the neon sweepstakes wheel every 24 hours. Unlock welcome bonuses and multiplier streaks.',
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
    <div className="min-h-screen bg-[var(--bg-base)] text-white flex flex-col justify-between selection:bg-[var(--primary)] selection:text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <Navbar />

      <main className="flex-1 pb-24 pt-28">
        {/* Hero Section (Figma 34:1886) */}
        <section className="relative pt-8 pb-12 text-center overflow-hidden">
          {/* Background Glow */}
          <div
            className="pointer-events-none absolute left-1/2 top-10 -translate-x-1/2 w-[600px] h-[350px] opacity-20 blur-[130px] rounded-full bg-[var(--accent)]"
            aria-hidden="true"
          />

          <div className="relative mx-auto max-w-[1140px] px-6">
            <div className="flex justify-center">
              <Pill tint="amber">
                {freeSpinHero.eyebrow}
              </Pill>
            </div>

            <h1 className="mt-4 font-['Outfit'] text-4xl sm:text-5xl lg:text-[56px] font-black tracking-tight text-[var(--text-heading)]">
              {freeSpinHero.title}
            </h1>

            <p className="mt-4 mx-auto max-w-[720px] font-['Inter'] text-base sm:text-lg leading-relaxed text-[var(--text-body)]">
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
          <div className="text-center mb-10">
            <h2 className="font-['Outfit'] text-3xl font-black text-[var(--text-heading)]">
              How It Works
            </h2>
            <p className="mt-2 font-['Inter'] text-sm sm:text-base text-[var(--text-body)]">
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
          <div className="text-center mb-10">
            <h2 className="font-['Outfit'] text-3xl font-black text-[var(--text-heading)]">
              Current Promotions
            </h2>
            <p className="mt-2 font-['Inter'] text-sm sm:text-base text-[var(--text-body)]">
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
          <div className="rounded-[16px] border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8">
            <h3 className="font-['Outfit'] text-xs font-bold tracking-wider text-[var(--text-body)] uppercase">
              PROMOTIONAL SWEEPSTAKES TERMS & CONDITIONS
            </h3>
            <p className="mt-3 font-['Inter'] text-xs leading-[20px] text-[var(--text-muted)]">
              {sweepstakesTermsText}
            </p>
            <div className="mt-4">
              <Link
                href="/sweepstakes-rules"
                className="font-['Inter'] text-xs font-bold text-[var(--primary)] underline hover:text-white"
              >
                Read Official Sweepstakes Rules & Free Alternate Route of Entry
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
