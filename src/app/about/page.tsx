import React from 'react';
import type { Metadata } from 'next';
import { Navbar } from '@/components/layout/navbar';
import { Footer } from '@/components/layout/footer';
import { Pill } from '@/components/ui/pill';
import { GlassCard } from '@/components/ui/glass-card';
import { Accordion } from '@/components/ui/accordion';
import { CtaBanner } from '@/components/ui/cta-banner';
import { seoSectionContent } from '@/content/site';
import { homeFaqs } from '@/content/faqs';

export const metadata: Metadata = {
  title: 'About Us & Understanding Sweepstakes | 99sweepstakes',
  description:
    'Learn how 99sweepstakes operates under the promotional sweepstakes model across 45+ US states. Provably fair RNG, dual virtual currency, and secure real cash redemptions.',
  openGraph: {
    title: 'About 99sweepstakes | Legal Sweepstakes Casino',
    description:
      'Discover how sweepstakes gaming works. 60+ games, no purchase necessary, and instant crypto and Cash App redemptions.',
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
    <div className="min-h-screen bg-[var(--bg-base)] text-white flex flex-col justify-between selection:bg-[var(--primary)] selection:text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <Navbar />

      <main className="flex-1 pb-24 pt-28">
        {/* SEO Header & Understanding Sweepstakes Section (Figma 85:194) */}
        <section className="relative pt-8 pb-16 overflow-hidden">
          {/* Radial Glow */}
          <div
            className="pointer-events-none absolute left-1/2 top-10 -translate-x-1/2 w-[700px] h-[350px] opacity-15 blur-[140px] rounded-full bg-[var(--primary)]"
            aria-hidden="true"
          />

          <div className="relative mx-auto max-w-[1140px] px-6">
            <div className="text-center">
              <Pill tint="purple">
                {seoSectionContent.eyebrow}
              </Pill>

              <h1 className="mt-4 font-['Outfit'] text-4xl sm:text-5xl lg:text-[56px] font-black tracking-tight text-[var(--text-heading)]">
                {seoSectionContent.title}
              </h1>
            </div>

            {/* Clean SEO Narrative Text Block (8.6) */}
            <div className="mx-auto mt-8 max-w-[840px] space-y-6 font-['Inter'] text-[15px] sm:text-[16px] leading-[1.8] text-[var(--text-body)] text-center">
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
                  className="bg-[#12121E] p-7 sm:p-8 flex flex-col justify-between"
                >
                  <div>
                    <h3 className="font-['Outfit'] text-[20px] font-extrabold text-[var(--text-heading)]">
                      {card.title}
                    </h3>
                    <p className="mt-3 font-['Inter'] text-[14px] leading-relaxed text-[var(--text-body)]">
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
          <div className="text-center mb-10">
            <Pill tint="purple">
              Help Desk
            </Pill>
            <h2 className="mt-3 font-['Outfit'] text-3xl sm:text-4xl font-black text-[var(--text-heading)]">
              Frequently Asked Questions
            </h2>
            <p className="mt-2 font-['Inter'] text-sm sm:text-base text-[var(--text-body)]">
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
      </main>

      <Footer />
    </div>
  );
}
