'use client';

import React, { useState } from 'react';
import { Pill } from '@/components/ui/pill';
import { Button } from '@/components/ui/button';
import { StepCard } from '@/components/ui/step-card';
import { Breadcrumbs } from '@/components/ui/breadcrumbs';
import { FeatureImage } from '@/components/ui/feature-image';
import { GuideText } from '@/components/guides/guide-text';
import { AffiliateLeadModal } from '@/components/affiliate/affiliate-lead-modal';
import { ReferralDashboard } from '@/components/affiliate/referral-dashboard';
import { useAuth } from '@/lib/auth-client';
import { useSiteSettings } from '@/lib/use-site-settings';
import {
  AFFILIATE_IMAGE,
  AFFILIATE_IMAGE_ALT,
  affiliateHero,
  affiliateIntro,
  affiliateSteps,
  affiliateSections,
  affiliateFaqs,
} from '@/content/affiliate';

const linkClass = 'font-bold text-[var(--accent)] underline';

export const AffiliatesView: React.FC<{ guidesSlot?: React.ReactNode }> = ({ guidesSlot }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [applying, setApplying] = useState(false);
  const { user, isLoggedIn, updateLocalProfile } = useAuth();
  const siteSettings = useSiteSettings();

  const handleApplyClick = async () => {
    if (!isLoggedIn) {
      setIsModalOpen(true);
      return;
    }
    setApplying(true);
    await fetch('/api/affiliates/apply', { method: 'POST' }).catch(() => {});
    updateLocalProfile({ isAffiliate: true });
    setApplying(false);
  };

  if (isLoggedIn && user?.isAffiliate) {
    return (
      <>
        <div className="mx-auto max-w-[1140px] px-6 pt-4">
          <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Affiliate Dashboard' }]} />
        </div>
        <div className="py-6 text-center">
          <Pill tint="green">AFFILIATE PARTNER DASHBOARD</Pill>
          <h1 className="mt-3 font-['Outfit'] text-4xl font-black text-white sm:text-5xl">
            Your Referral &amp; Affiliate Hub
          </h1>
          <p className="mx-auto mt-2 max-w-[640px] text-sm text-[var(--text-body)]">
            Share your 7-character code or link below and track every deposit-qualified reward.
          </p>
        </div>
        <ReferralDashboard />
      </>
    );
  }

  return (
    <>
      <div className="mx-auto max-w-[1140px] px-6 pt-4">
        <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Affiliates' }]} />
      </div>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-4 pb-10 text-center">
        <div className="relative mx-auto max-w-[1140px] px-6">
          <div className="flex justify-center">
            <Pill tint="green">{affiliateHero.eyebrow}</Pill>
          </div>

          <h1 className="mt-4 font-['Outfit'] text-5xl font-black tracking-tight text-[var(--text-strong)] sm:text-6xl lg:text-[64px]">
            {siteSettings.affiliateHeroTitle || affiliateHero.title}
          </h1>

          <p className="mx-auto mt-4 max-w-[760px] font-['Inter'] text-lg leading-relaxed text-[var(--text-body)] sm:text-xl">
            {siteSettings.affiliateHeroDescription || affiliateHero.description}
          </p>

          <div className="mx-auto mt-5 max-w-[860px] space-y-4 text-left font-['Inter'] text-[17px] leading-relaxed text-[var(--text-body)]">
            {affiliateIntro.map((p) => (
              <p key={p}>
                <GuideText text={p} linkClassName={linkClass} />
              </p>
            ))}
          </div>

          <div className="mt-8 flex justify-center">
            <Button
              variant="success-green"
              size="lg"
              disabled={applying}
              onClick={() => void handleApplyClick()}
              className="shadow-[0_0_36px_rgba(25,211,154,0.45)]"
            >
              {applying ? 'Activating Affiliate Account...' : affiliateHero.ctaText}
            </Button>
          </div>

          <FeatureImage
            src={AFFILIATE_IMAGE}
            alt={AFFILIATE_IMAGE_ALT}
            priority
            sizes="(max-width: 1140px) calc(100vw - 48px), 1092px"
            className="mt-10 text-left"
          />
        </div>
      </section>

      {/* How It Works */}
      <section className="mx-auto max-w-[1140px] px-6 py-10">
        <div className="mb-10 text-center">
          <h2 className="font-['Outfit'] text-3xl font-black text-[var(--text-heading)] sm:text-4xl">
            How It Works
          </h2>
          <p className="mt-2 font-['Inter'] text-base text-[var(--text-body)] sm:text-[17px]">
            Three steps from applying to sharing 99Sweepstakes with your audience.
          </p>
        </div>

        <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-3">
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

      {/* Explanatory sections */}
      <div className="mx-auto max-w-[900px] px-6">
        {affiliateSections.map((s) => (
          <section
            key={s.id}
            id={s.id}
            aria-labelledby={s.heading ? s.id + '-heading' : undefined}
            className={s.heading ? 'mt-10 scroll-mt-32' : 'mt-4'}
          >
            {s.heading && (
              <h2
                id={s.id + '-heading'}
                className="font-['Outfit'] text-2xl font-extrabold text-[var(--text-heading)] sm:text-3xl"
              >
                {s.heading}
              </h2>
            )}
            <div className="mt-3 space-y-3 font-['Inter'] text-[16px] leading-relaxed text-[var(--text-body)]">
              {s.paragraphs.map((p) => (
                <p key={p}>
                  <GuideText text={p} linkClassName={linkClass} />
                </p>
              ))}
            </div>
            {s.bullets && (
              <ul className="mt-3 list-disc space-y-2 pl-6 font-['Inter'] text-[16px] leading-relaxed text-[var(--text-body)]">
                {s.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>

      {/* Affiliate Program FAQ: always visible, matches FAQPage schema */}
      <section
        id="affiliate-faq"
        aria-labelledby="affiliate-faq-heading"
        className="mx-auto mt-16 max-w-[1140px] scroll-mt-32 px-6"
      >
        <h2
          id="affiliate-faq-heading"
          className="font-['Outfit'] text-3xl font-black text-[var(--text-heading)] sm:text-4xl"
        >
          Affiliate Program FAQ
        </h2>
        <dl className="mt-6 grid items-start gap-4 md:grid-cols-2">
          {affiliateFaqs.map((f) => (
            <div
              key={f.id}
              className="border-royale-border bg-royale-surface rounded-2xl border px-5 py-4"
            >
              <dt className="font-['Outfit'] font-bold text-white">{f.question}</dt>
              <dd className="text-royale-muted mt-2 text-[15px] leading-relaxed">{f.answer}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Guides Strip (hidden for active affiliates) */}
      {guidesSlot}

      {/* Affiliate Lead Modal */}
      <AffiliateLeadModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </>
  );
};
