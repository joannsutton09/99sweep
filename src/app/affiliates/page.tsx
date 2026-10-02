import React from 'react';
import type { Metadata } from 'next';
import { AffiliatesView } from '@/components/affiliate/affiliates-view';
import { FaqPageJsonLd } from '@/components/seo/json-ld';
import { affiliateHero } from '@/content/affiliate';
import { affiliateFaqs } from '@/content/faqs';

export const metadata: Metadata = {
  title: 'Affiliate Program | Earn 5% Lifetime Commission | 99sweepstakes',
  description:
    'Join the 99sweepstakes VIP Partner Program. Earn an industry-leading 5% lifetime recurring commission on all referred player activity with real-time dashboard analytics and instant payouts.',
  alternates: {
    canonical: 'https://99sweepstakes.com/affiliates',
  },
  openGraph: {
    title: 'Affiliate Program | 99sweepstakes',
    description:
      'Earn 5% lifetime commission on every referral. Instant payouts, lifetime tracking, and zero earning caps.',
    url: 'https://99sweepstakes.com/affiliates',
    siteName: '99sweepstakes',
  },
};

export default function AffiliatesPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Affiliate Program | 99sweepstakes',
    description: affiliateHero.description,
    url: 'https://99sweepstakes.com/affiliates',
  };

  return (
    <div className="pb-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <FaqPageJsonLd faqs={affiliateFaqs} />
      <AffiliatesView />
    </div>
  );
}
