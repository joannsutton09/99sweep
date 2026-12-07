export const dynamic = 'force-static';
export const revalidate = 3600;

import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { buildMetadata, breadcrumbItems } from '@/lib/seo';
import { pageSeo, SITE_URL } from '@/content/seo';
import {
  BreadcrumbJsonLd,
  BRAND_FACEBOOK_URL,
  BRAND_LINKEDIN_URL,
  FaqPageJsonLd,
  ORGANIZATION_ID,
  WEBSITE_ID,
} from '@/components/seo/json-ld';
import { Breadcrumbs } from '@/components/ui/breadcrumbs';
import { Pill } from '@/components/ui/pill';
import { GlassCard } from '@/components/ui/glass-card';
import { HighlightIcon } from '@/components/ui/highlight-icon';
import { Accordion } from '@/components/ui/accordion';
import { CtaBanner } from '@/components/ui/cta-banner';
import { seoSectionContent } from '@/content/site';
import { gamesCatalogue } from '@/content/games-data';
import { aboutContact, aboutFaqs, aboutIntro, aboutOffers } from '@/content/about';
import { author, AUTHOR_PATH, AUTHOR_PERSON_ID } from '@/content/authors';
import { editorialPolicy } from '@/content/editorial';
import { AuthorAvatar } from '@/components/author/author-box';

export const metadata: Metadata = buildMetadata({ ...pageSeo.about });

export default function AboutPage() {
  const pageUrl = `${SITE_URL}/about`;
  // The full Organization entity is rendered once, sitewide, in the root layout;
  // this page points to it by @id so there is a single brand entity.
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    '@id': `${pageUrl}#webpage`,
    name: pageSeo.about.title,
    description: pageSeo.about.description,
    url: pageUrl,
    inLanguage: 'en-US',
    isPartOf: { '@id': WEBSITE_ID },
    about: { '@id': ORGANIZATION_ID },
    mainEntity: { '@id': ORGANIZATION_ID },
    mentions: { '@id': AUTHOR_PERSON_ID },
  };

  return (
    <div className="pb-24">
      <BreadcrumbJsonLd items={breadcrumbItems([pageSeo.about])} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <FaqPageJsonLd faqs={aboutFaqs} />

      <div className="mx-auto max-w-[1140px] px-6 pt-4">
        <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'About 99Sweepstakes' }]} />
      </div>

      {/* Brand entity: who we are */}
      <section className="relative overflow-hidden pt-4 pb-12">
        <div className="relative mx-auto max-w-[1140px] px-6 text-center">
          <Pill tint="purple">{aboutIntro.eyebrow}</Pill>
          <h1 className="mt-4 font-['Outfit'] text-5xl font-black tracking-tight text-[var(--text-strong)] sm:text-6xl lg:text-[64px]">
            {aboutIntro.h1}
          </h1>
          <p className="mx-auto mt-6 max-w-[840px] font-['Inter'] text-[17px] leading-[1.75] text-[var(--text-body)] sm:text-[18px]">
            {aboutIntro.lead}
          </p>
        </div>
      </section>

      {/* What 99Sweepstakes offers */}
      <section className="mx-auto max-w-[1140px] px-6 py-8">
        <h2 className="text-center font-['Outfit'] text-3xl font-black text-[var(--text-heading)] sm:text-4xl">
          What 99Sweepstakes Offers
        </h2>
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          {aboutOffers.map((offer) => (
            <GlassCard
              key={offer.title}
              radius={16}
              isSolid
              className="flex flex-col justify-between border-t-4 border-t-[var(--primary-hover)] p-7"
            >
              <div>
                <h3 className="font-['Outfit'] text-[20px] font-extrabold text-[var(--text-heading)]">
                  {offer.title}
                </h3>
                <p className="mt-3 font-['Inter'] text-[15px] leading-relaxed text-[var(--text-body)]">
                  {offer.text}
                </p>
              </div>
              <Link
                href={offer.href}
                className="mt-5 font-['Inter'] text-[15px] font-semibold text-[var(--primary-text)] underline-offset-4 hover:underline"
              >
                {offer.linkLabel} →
              </Link>
            </GlassCard>
          ))}
        </div>

        <h3 className="mt-12 text-center font-['Outfit'] text-[22px] font-extrabold text-[var(--text-heading)]">
          Our game pages
        </h3>
        <ul className="mx-auto mt-5 flex max-w-[900px] flex-wrap justify-center gap-2.5">
          {gamesCatalogue.map((g) => (
            <li key={g.slug}>
              <Link
                href={`/games/${g.slug}`}
                className="inline-block rounded-full border border-[var(--border)] px-4 py-1.5 font-['Inter'] text-[14px] text-[var(--text-body)] transition-colors hover:text-white"
              >
                {g.title}
                {g.formerly ? ` (${g.formerly})` : ''}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Who's behind 99Sweepstakes */}
      <section className="mx-auto max-w-[1140px] px-6 py-8" id="who-we-are">
        <GlassCard radius={16} isSolid className="mx-auto max-w-[840px] p-7 sm:p-9">
          <h2 className="font-['Outfit'] text-3xl font-black text-[var(--text-heading)]">
            Who&apos;s behind 99Sweepstakes
          </h2>
          <div className="mt-5 flex items-start gap-4">
            <AuthorAvatar />
            <div>
              <p className="font-['Outfit'] text-lg font-extrabold text-white">
                <Link href={AUTHOR_PATH} className="hover:underline">
                  {author.name}
                </Link>
              </p>
              <p className="font-['Inter'] text-sm font-semibold text-[var(--accent)]">
                {author.jobTitle}
              </p>
              <p className="mt-3 font-['Inter'] text-[16px] leading-relaxed text-[var(--text-body)]">
                {author.shortBio}
              </p>
              <Link
                href={AUTHOR_PATH}
                className="mt-3 inline-block font-['Inter'] text-[15px] font-semibold text-[var(--primary-text)] hover:underline"
              >
                Read Olivia&apos;s full profile →
              </Link>
            </div>
          </div>
        </GlassCard>
      </section>

      {/* Editorial policy */}
      <section className="mx-auto max-w-[1140px] scroll-mt-32 px-6 py-8" id="editorial-policy">
        <GlassCard radius={16} isSolid className="mx-auto max-w-[840px] p-7 sm:p-9">
          <h2 className="font-['Outfit'] text-3xl font-black text-[var(--text-heading)]">
            How we write and review
          </h2>
          <ul className="mt-5 list-disc space-y-2 pl-6 font-['Inter'] text-[16px] leading-relaxed text-[var(--text-body)]">
            {editorialPolicy.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </GlassCard>
      </section>

      {/* Contact and official website */}
      <section className="mx-auto max-w-[1140px] px-6 py-8">
        <GlassCard radius={16} isSolid className="mx-auto max-w-[840px] p-7 text-center sm:p-9">
          <h2 className="font-['Outfit'] text-3xl font-black text-[var(--text-heading)]">
            Contact 99Sweepstakes
          </h2>
          <p className="mt-4 font-['Inter'] text-[16px] leading-relaxed text-[var(--text-body)]">
            Our support team is available 24/7. Email{' '}
            <a
              href={`mailto:${aboutContact.email}`}
              className="font-semibold text-[var(--primary-text)] hover:underline"
            >
              {aboutContact.email}
            </a>{' '}
            for account, bonus and technical questions, or{' '}
            <a
              href={`mailto:${aboutContact.affiliatesEmail}`}
              className="font-semibold text-[var(--primary-text)] hover:underline"
            >
              {aboutContact.affiliatesEmail}
            </a>{' '}
            for affiliate questions. Media and partnership requests go to{' '}
            <a
              href="mailto:press@99sweepstakes.com"
              className="font-semibold text-[var(--primary-text)] hover:underline"
            >
              press@99sweepstakes.com
            </a>
            , and article questions to{' '}
            <Link
              href={AUTHOR_PATH}
              className="font-semibold text-[var(--primary-text)] hover:underline"
            >
              Olivia
            </Link>{' '}
            at{' '}
            <a
              href="mailto:olivia@99sweepstakes.com"
              className="font-semibold text-[var(--primary-text)] hover:underline"
            >
              olivia@99sweepstakes.com
            </a>
            . All contacts are on the{' '}
            <Link
              href="/contact"
              className="font-semibold text-[var(--primary-text)] hover:underline"
            >
              contact page
            </Link>
            .
          </p>
          <p className="mt-4 font-['Inter'] text-[16px] leading-relaxed text-[var(--text-body)]">
            Official website:{' '}
            <a
              href={aboutContact.website}
              className="font-semibold text-[var(--primary-text)] hover:underline"
            >
              99sweepstakes.com
            </a>
            . This is the only website of 99Sweepstakes.
          </p>
          <p className="mt-4 font-['Inter'] text-[16px] leading-relaxed text-[var(--text-body)]">
            Find us on{' '}
            <a
              href={BRAND_FACEBOOK_URL}
              target="_blank"
              rel="noopener me"
              className="font-semibold text-[var(--primary-text)] hover:underline"
            >
              Facebook
            </a>{' '}
            and{' '}
            <a
              href={BRAND_LINKEDIN_URL}
              target="_blank"
              rel="noopener me"
              className="font-semibold text-[var(--primary-text)] hover:underline"
            >
              LinkedIn
            </a>
            . Legal details:{' '}
            <Link
              href="/impressum"
              className="font-semibold text-[var(--primary-text)] hover:underline"
            >
              Impressum
            </Link>
            .
          </p>
        </GlassCard>
      </section>

      {/* Understanding sweepstakes */}
      <section className="mx-auto max-w-[1140px] px-6 py-12">
        <div className="text-center">
          <Pill tint="purple">{seoSectionContent.eyebrow}</Pill>
          <h2 className="mt-4 font-['Outfit'] text-3xl font-black tracking-tight text-[var(--text-heading)] sm:text-4xl">
            {seoSectionContent.title}
          </h2>
        </div>
        <div className="mx-auto mt-8 max-w-[840px] space-y-6 text-center font-['Inter'] text-[17px] leading-[1.75] text-[var(--text-body)] sm:text-[18px]">
          {seoSectionContent.paragraphs.map((p, idx) => (
            <p key={idx}>{p}</p>
          ))}
        </div>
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
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-[1140px] px-6 py-12">
        <div className="mb-10 text-center">
          <Pill tint="purple">Help Desk</Pill>
          <h2 className="mt-3 font-['Outfit'] text-3xl font-black text-[var(--text-heading)] sm:text-4xl">
            99Sweepstakes FAQs
          </h2>
        </div>
        <div className="mx-auto max-w-[840px]">
          <Accordion
            items={aboutFaqs.map((faq) => ({
              id: faq.id,
              question: faq.question,
              answer: faq.answer,
            }))}
          />
        </div>
      </section>

      <section className="mx-auto max-w-[1140px] px-6 pt-12">
        <CtaBanner
          title="Ready to Play?"
          subtitle="Create your account, get a 100% first deposit bonus and pick your game."
          buttonText="Create Free Account"
          buttonHref="/signup"
        />
      </section>
    </div>
  );
}
