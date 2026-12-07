'use client';

import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import {
  Infinity as InfinityIcon,
  LineChart,
  Zap,
  FolderOpen,
  Headphones,
  ArrowUpRight,
  Quote,
} from 'lucide-react';
import { Pill } from '@/components/ui/pill';
import { Button } from '@/components/ui/button';
import { StepCard } from '@/components/ui/step-card';
import { GlassCard } from '@/components/ui/glass-card';
import { StarRating } from '@/components/ui/star-rating';
import { Accordion } from '@/components/ui/accordion';

const Calculator = dynamic(
  () => import('@/components/ui/calculator').then((m) => m.Calculator),
  { ssr: false },
);
const AffiliateLeadModal = dynamic(
  () => import('@/components/affiliate/affiliate-lead-modal').then((m) => m.AffiliateLeadModal),
  { ssr: false },
);
const AffiliateDashboard = dynamic(
  () => import('@/components/affiliate/affiliate-dashboard').then((m) => m.AffiliateDashboard),
  { ssr: false },
);
import {
  affiliateHero,
  affiliateSteps,
  affiliateBenefits,
  affiliateTestimonial,
} from '@/content/affiliate';
import { publishedAffiliateFaqs } from '@/content/faqs';

const ICONS_MAP: Record<string, React.ReactNode> = {
  infinity: <InfinityIcon className="h-6 w-6" />,
  'chart-line': <LineChart className="h-6 w-6" />,
  zap: <Zap className="h-6 w-6" />,
  folder: <FolderOpen className="h-6 w-6" />,
  headset: <Headphones className="h-6 w-6" />,
  'arrow-up': <ArrowUpRight className="h-6 w-6" />,
};

export const AffiliatesView: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <>
      {/* Hero Section (Figma 34:1999, 420h) */}
      <section className="relative overflow-hidden pt-8 pb-16 text-center">
        <div className="relative mx-auto max-w-[1140px] px-6">
          <div className="flex justify-center">
            <Pill tint="green">{affiliateHero.eyebrow}</Pill>
          </div>

          <h1 className="mt-4 font-['Outfit'] text-5xl font-black tracking-tight text-[var(--text-strong)] sm:text-6xl lg:text-[64px]">
            {affiliateHero.title}
          </h1>

          <p className="mx-auto mt-4 max-w-[680px] font-['Inter'] text-lg leading-relaxed text-[var(--text-body)] sm:text-xl">
            {affiliateHero.description}
          </p>

          <div className="mt-8 flex justify-center">
            <Button
              variant="success-green"
              size="lg"
              onClick={() => setIsModalOpen(true)}
              className="shadow-[0_0_36px_rgba(25,211,154,0.45)]"
            >
              {affiliateHero.ctaText}
            </Button>
          </div>
        </div>
      </section>

      {/* Affiliate Partner Dashboard (visible once logged-in user activates link) */}
      <AffiliateDashboard />

      {/* How It Works (Figma 34:2008) */}
      <section className="mx-auto max-w-[1140px] px-6 py-12">
        <div className="mb-10 text-center">
          <h2 className="font-['Outfit'] text-3xl font-black text-[var(--text-heading)] sm:text-4xl">
            How It Works
          </h2>
          <p className="mt-2 font-['Inter'] text-base text-[var(--text-body)] sm:text-[17px]">
            Start earning passive income in three streamlined steps.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {affiliateSteps.map((step) => (
            <StepCard
              key={step.number}
              number={step.number}
              title={step.title}
              description={step.description}
            />
          ))}
        </div>
      </section>

      {/* Program Benefits (Figma 34:2024, 3x2 grid) */}
      <section className="mx-auto max-w-[1140px] px-6 py-12">
        <div className="mb-10 text-center">
          <h2 className="font-['Outfit'] text-3xl font-black text-[var(--text-heading)] sm:text-4xl">
            Program Benefits
          </h2>
          <p className="mt-2 font-['Inter'] text-base text-[var(--text-body)] sm:text-[17px]">
            Industry-leading affiliate tools and zero-cap lifetime earning mechanics.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {affiliateBenefits.map((benefit) => (
            <GlassCard
              key={benefit.id}
              radius={24}
              hoverable
              className="flex flex-col items-start p-8"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[var(--tint-green-border-promo)] bg-[var(--tint-green-bg-promo)] text-[var(--success)] shadow-[0_0_20px_rgba(25,211,154,0.3)]">
                {ICONS_MAP[benefit.iconName] || <Zap className="h-6 w-6" />}
              </div>
              <h3 className="mt-6 font-['Outfit'] text-xl font-bold text-[var(--text-heading)]">
                {benefit.title}
              </h3>
              <p className="mt-2 font-['Inter'] text-[15px] leading-relaxed text-[var(--text-body)]">
                {benefit.description}
              </p>
            </GlassCard>
          ))}
        </div>
      </section>

      {/* Calculator + Testimonial Split (Figma 34:2064, two 550px cards, gap 40) */}
      <section className="mx-auto max-w-[1140px] px-6 py-12">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-2">
          {/* Calculator Card */}
          <Calculator className="h-full" />

          {/* Testimonial Card */}
          <GlassCard radius={24} className="flex flex-col justify-between p-8 sm:p-10">
            <div>
              <div className="flex items-center justify-between">
                <StarRating rating={affiliateTestimonial.rating} size={15} />
                <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--tint-amber-border)] bg-[var(--tint-amber-bg-promo)] text-[var(--accent)]">
                  <Quote className="h-5 w-5" />
                </div>
              </div>

              <blockquote className="mt-6 font-['Inter'] text-lg leading-relaxed text-[var(--text-heading)] italic sm:text-xl">
                &ldquo;{affiliateTestimonial.quote}&rdquo;
              </blockquote>
            </div>

            <div className="mt-8 border-t border-[var(--border)] pt-6">
              <h4 className="font-['Outfit'] text-lg font-bold text-white">
                {affiliateTestimonial.author}
              </h4>
              <p className="mt-1 font-['Inter'] text-sm font-semibold text-[var(--success)]">
                {affiliateTestimonial.role}
              </p>
            </div>
          </GlassCard>
        </div>
      </section>

      {/* Affiliate Program FAQ (Figma 34:2090, 2-column grid of 4 expandable rows) */}
      <section className="mx-auto max-w-[1140px] px-6 py-12">
        <div className="mb-10 text-center">
          <h2 className="font-['Outfit'] text-3xl font-black text-[var(--text-heading)] sm:text-4xl">
            Affiliate Program FAQ
          </h2>
          <p className="mt-2 font-['Inter'] text-base text-[var(--text-body)] sm:text-[17px]">
            Everything you need to know about tracking, commissions, and payouts.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {publishedAffiliateFaqs().map((faq) => (
            <Accordion
              key={faq.id}
              items={[
                {
                  id: faq.id,
                  question: faq.question,
                  answer: faq.answer,
                  isDraft: faq.isDraft,
                },
              ]}
            />
          ))}
        </div>
      </section>

      {/* Affiliate Lead Modal */}
      <AffiliateLeadModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </>
  );
};
