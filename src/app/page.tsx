import type { Metadata } from 'next';
import { HomeView } from '@/components/home/home-view';
import {
  OrganizationJsonLd,
  WebSiteJsonLd,
  FaqPageJsonLd,
} from '@/components/seo/json-ld';
import { homeFaqs } from '@/content/faqs';

export const metadata: Metadata = {
  title: '99sweepstakes – Play Premium Sweepstakes Games',
  description:
    'The fastest-paying sweepstakes platform. 60+ premium games, instant crypto payouts, and daily jackpots up to $18,500.',
  alternates: {
    canonical: 'https://99sweepstakes.com',
  },
  openGraph: {
    title: '99sweepstakes – Play Premium Sweepstakes Games',
    description:
      'The fastest-paying sweepstakes platform. 60+ premium games, instant crypto payouts, and daily jackpots up to $18,500.',
    url: 'https://99sweepstakes.com',
    siteName: '99sweepstakes',
    type: 'website',
    images: [
      {
        url: 'https://99sweepstakes.com/images/hero/hero-card-1.png',
        width: 1200,
        height: 630,
        alt: '99sweepstakes – Premium Sweepstakes Games',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: '99sweepstakes – Play Premium Sweepstakes Games',
    description:
      'The fastest-paying sweepstakes platform. 60+ premium games, instant crypto payouts, and daily jackpots up to $18,500.',
    images: ['https://99sweepstakes.com/images/hero/hero-card-1.png'],
  },
};

export default function HomePage() {
  return (
    <>
      <OrganizationJsonLd />
      <WebSiteJsonLd />
      <FaqPageJsonLd faqs={homeFaqs} />
      <HomeView />
    </>
  );
}
