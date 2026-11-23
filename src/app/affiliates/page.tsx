import React from 'react';
import type { Metadata } from 'next';
import { buildMetadata } from '@/lib/seo';
import { pageSeo } from '@/content/seo';
import { BreadcrumbJsonLd } from '@/components/seo/json-ld';
import { breadcrumbItems } from '@/lib/seo';
import { AffiliatesView } from '@/components/affiliate/affiliates-view';
import { FaqPageJsonLd } from '@/components/seo/json-ld';
import { affiliateHero } from '@/content/affiliate';
import { publishedAffiliateFaqs } from '@/content/faqs';

export const metadata: Metadata = buildMetadata({ ...pageSeo.affiliates });

export default function AffiliatesPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Affiliate Program | 99Sweepstakes',
    description: affiliateHero.description,
    url: 'https://99sweepstakes.com/affiliates',
  };

  return (
    <div className="pb-24">
      <BreadcrumbJsonLd items={breadcrumbItems([pageSeo.affiliates])} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <FaqPageJsonLd faqs={publishedAffiliateFaqs()} />
      <AffiliatesView />
    </div>
  );
}
