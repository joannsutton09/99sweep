import React from 'react';
import type { Metadata } from 'next';
import { buildMetadata, breadcrumbItems, absoluteUrl, featureImage } from '@/lib/seo';
import { pageSeo } from '@/content/seo';
import { BreadcrumbJsonLd, FaqPageJsonLd, SITE_ORIGIN, WEBSITE_ID } from '@/components/seo/json-ld';
import { AffiliatesView } from '@/components/affiliate/affiliates-view';
import { GuidesStrip } from '@/components/guides/guides-strip';
import {
  AFFILIATE_IMAGE,
  AFFILIATE_IMAGE_ALT,
  affiliateFaqs,
  affiliateHero,
} from '@/content/affiliate';

export const metadata: Metadata = buildMetadata({
  ...pageSeo.affiliates,
  image: featureImage('affiliates').og,
  imageAlt: AFFILIATE_IMAGE_ALT,
  imageWidth: 1200,
  imageHeight: 630,
});

function AffiliateWebPageJsonLd() {
  const url = absoluteUrl('/affiliates');
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': url,
    name: 'Sweepstakes Affiliate Program | 99Sweepstakes',
    description: affiliateHero.description,
    url,
    isPartOf: { '@id': WEBSITE_ID },
    primaryImageOfPage: {
      '@type': 'ImageObject',
      url: SITE_ORIGIN + AFFILIATE_IMAGE,
      width: 1200,
      height: 630,
    },
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

export default function AffiliatesPage() {
  return (
    <div className="pb-24">
      <BreadcrumbJsonLd items={breadcrumbItems([pageSeo.affiliates])} />
      <AffiliateWebPageJsonLd />
      <FaqPageJsonLd faqs={affiliateFaqs} />
      <AffiliatesView
        guidesSlot={
          <GuidesStrip
            heading="Player guides"
            intro="Want to understand the site before you recommend it? [Browse all sweepstakes guides](/guides) or open one below: each explains a game type or a single platform in plain English."
          />
        }
      />
    </div>
  );
}
