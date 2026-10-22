import type { Metadata } from 'next';
import { HomeRoyale } from '@/components/home/royale/home-royale';
import { FaqPageJsonLd } from '@/components/seo/json-ld';
import { homeFaqs } from '@/content/faqs';

export const metadata: Metadata = {
  title: '99sweepstakes – Play 13 Top Sweepstakes Games Online',
  description:
    'Play Fire Kirin, Juwa, Orion Stars, Milky Way, Game Vault and 8 more sweepstakes games on 99sweepstakes. 100% first deposit bonus, simple rules, 24/7 support.',
  alternates: {
    canonical: 'https://99sweepstakes.com',
  },
  openGraph: {
    title: '99sweepstakes – Play 13 Top Sweepstakes Games Online',
    description:
      'Play Fire Kirin, Juwa, Orion Stars, Milky Way, Game Vault and 8 more sweepstakes games on 99sweepstakes. 100% first deposit bonus, simple rules, 24/7 support.',
    url: 'https://99sweepstakes.com',
    siteName: '99sweepstakes',
    type: 'website',
    images: [
      {
        url: 'https://99sweepstakes.com/brand/99-logo-horizontal@2x.png',
        alt: '99sweepstakes – Premium Sweepstakes Games',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: '99sweepstakes – Play 13 Top Sweepstakes Games Online',
    description:
      'Play Fire Kirin, Juwa, Orion Stars, Milky Way, Game Vault and 8 more sweepstakes games on 99sweepstakes. 100% first deposit bonus, simple rules, 24/7 support.',
    images: ['https://99sweepstakes.com/brand/99-logo-horizontal@2x.png'],
  },
};

export default function HomePage() {
  return (
    <>
      <FaqPageJsonLd faqs={homeFaqs} />
      <HomeRoyale />
    </>
  );
}
