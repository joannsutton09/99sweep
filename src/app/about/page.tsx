import React from 'react';
import type { Metadata } from 'next';
import { Pill } from '@/components/ui/pill';
import { GlassCard } from '@/components/ui/glass-card';
import { HighlightIcon } from '@/components/ui/highlight-icon';
import { Accordion } from '@/components/ui/accordion';
import { CtaBanner } from '@/components/ui/cta-banner';
import { seoSectionContent } from '@/content/site';
import { homeFaqs } from '@/content/faqs';

import { FaqPageJsonLd } from '@/components/seo/json-ld';

export const metadata: Metadata = {
  title: 'About Us & Understanding Sweepstakes | 99sweepstakes',
  description:
    'Learn how 99sweepstakes operates under the promotional sweepstakes model across 45+ US states. Provably fair RNG, dual virtual currency, and secure real cash redemptions.',
  alternates: {
    canonical: 'https://99sweepstakes.com/about',
  },
  openGraph: {
    title: 'About 99sweepstakes | Legal Sweepstakes Casino',
    description:
      'Discover how sweepstakes gaming works. 60+ games, no purchase necessary, and instant crypto and Cash App redemptions.',
    url: 'https://99sweepstakes.com/about',
  },
};

export default function AboutPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    name: 'About 99sweepstakes',
    description:
      'Sweepstakes casinos offer a legal and exciting way to play casino-style games online across the United States.',
    url: 'https://99sweepstakes.com/about',
  };

  return (
    <div className="pb-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <FaqPageJsonLd faqs={homeFaqs} />

      {/* SEO Header & Understanding Sweepstakes Section (Figma 85:194) */}
      <section className="relative overflow-hidden pt-8 pb-16">
        {/* Radial Glow */}
        <div
          className="pointer-events-none absolute top-10 left-1/2 h-[440px] w-[860px] -translate-x-1/2 rounded-full bg-[var(--primary)] opacity-35 blur-[140px]"
          aria-hidden="true"
        />

        <div className="relative mx-auto max-w-[1140px] px-6">
          <div className="text-center">
            <Pill tint="purple">{seoSectionContent.eyebrow}</Pill>

            <h1 className="mt-4 font-['Outfit'] text-5xl font-black tracking-tight text-[var(--text-strong)] sm:text-6xl lg:text-[64px]">
              {seoSectionContent.title}
            </h1>
          </div>

          {/* Clean SEO Narrative Text Block (8.6) */}
          <div className="mx-auto mt-8 max-w-[840px] space-y-6 text-center font-['Inter'] text-[17px] leading-[1.75] text-[var(--text-body)] sm:text-[18px]">
            {seoSectionContent.paragraphs.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </div>

          {/* 3 Highlight Cards (Figma 34:919 / 85:194) */}
          <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-3">
            {seoSectionContent.highlightCards.map((card) => (
              <GlassCard
                key={card.id}
                radius={16}
                hoverable
                isSolid
                className="flex flex-col justify-between border-t-4 border-t-[var(--primary-hover)] p-7 sm:p-8"
              >
                <div>
                  <HighlightIcon id={card.id} />
                  <h3 className="font-['Outfit'] text-[20px] font-extrabold text-[var(--text-heading)]">
                    {card.title}
                  </h3>
                  <p className="mt-3 font-['Inter'] text-[15px] leading-relaxed text-[var(--text-body)]">
                    {card.description}
                  </p>
                </div>
              </GlassCard>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section (Figma 85:209) */}
      <section className="mx-auto max-w-[1140px] px-6 py-12">
        <div className="mb-10 text-center">
          <Pill tint="purple">Help Desk</Pill>
          <h2 className="mt-3 font-['Outfit'] text-3xl font-black text-[var(--text-heading)] sm:text-4xl">
            Frequently Asked Questions
          </h2>
          <p className="mt-2 font-['Inter'] text-base text-[var(--text-body)] sm:text-[17px]">
            Got questions? We&apos;ve got answers.
          </p>
        </div>

        <div className="mx-auto max-w-[840px]">
          <Accordion
            items={homeFaqs.map((faq) => ({
              id: faq.id,
              question: faq.question,
              answer: faq.answer,
              isDraft: faq.isDraft,
            }))}
          />
        </div>
      </section>

      {/* CTA Banner */}
      <section className="mx-auto max-w-[1140px] px-6 pt-12">
        <CtaBanner
          title="Ready to Play?"
          subtitle="Join 50,000+ active players winning daily jackpots. No downloads required."
          buttonText="Create Free Account"
          buttonHref="/signup"
        />
      </section>
    </div>
  );
}
