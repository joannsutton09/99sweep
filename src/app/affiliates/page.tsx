import React from 'react';
import type { Metadata } from 'next';
import { Navbar } from '@/components/layout/navbar';
import { Footer } from '@/components/layout/footer';
import { AffiliatesView } from '@/components/affiliate/affiliates-view';
import { affiliateHero } from '@/content/affiliate';

export const metadata: Metadata = {
  title: 'Affiliate Program | Earn 5% Lifetime Commission | 99sweepstakes',
  description:
    'Join the 99sweepstakes VIP Partner Program. Earn an industry-leading 5% lifetime recurring commission on all referred player activity with real-time dashboard analytics and instant payouts.',
  openGraph: {
    title: 'Affiliate Program | 99sweepstakes',
    description:
      'Earn 5% lifetime commission on every referral. Instant payouts, lifetime tracking, and zero earning caps.',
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
    <div className="min-h-screen bg-[var(--bg-base)] text-white flex flex-col justify-between selection:bg-[var(--success)] selection:text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <Navbar />

      <main className="flex-1 pb-24 pt-28">
        <AffiliatesView />
      </main>

      <Footer />
    </div>
  );
}
