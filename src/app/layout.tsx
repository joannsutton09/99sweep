import React from 'react';
import type { Metadata } from 'next';
import dynamic from 'next/dynamic';
import { Outfit, Inter } from 'next/font/google';
import './globals.css';
import { pageSeo } from '@/content/seo';
import { Navbar } from '@/components/layout/navbar';
import { Footer } from '@/components/layout/footer';
import { OrganizationJsonLd, WebSiteJsonLd } from '@/components/seo/json-ld';
import { env } from '@/config/env';
import { Analytics } from '@vercel/analytics/next';

const CookieConsentBanner = dynamic(() =>
  import('@/components/compliance/cookie-consent-banner').then((m) => m.CookieConsentBanner),
);
const ToastContainer = dynamic(() =>
  import('@/components/ui/toast-provider').then((m) => m.ToastContainer),
);

const outfit = Outfit({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800', '900'],
  variable: '--font-outfit',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://99sweepstakes.com'),
  title: { default: pageSeo.home.title, template: '%s | 99Sweepstakes' },
  description: pageSeo.home.description,
  applicationName: '99Sweepstakes',
  openGraph: { siteName: '99Sweepstakes', locale: 'en_US', type: 'website' },
  verification: { google: '-36q68PYio1gsdFAdHQebeEeT8UQHpSUkP1AC8iKRIo' },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const preconnectOrigins = [env.UAPI_BASE_URL, env.NEXT_PUBLIC_SUPABASE_URL]
    .map((u) => {
      try {
        return u ? new URL(u).origin : null;
      } catch {
        return null;
      }
    })
    .filter((u): u is string => Boolean(u));

  return (
    <html lang="en" className={`${outfit.variable} ${inter.variable}`}>
      <head>
        {preconnectOrigins.map((origin) => (
          <React.Fragment key={origin}>
            <link rel="preconnect" href={origin} crossOrigin="anonymous" />
            <link rel="dns-prefetch" href={origin} />
          </React.Fragment>
        ))}
      </head>
      <body className="min-h-screen bg-[var(--bg-base)] text-[var(--text-body)] antialiased selection:bg-[var(--primary)] selection:text-white">
        <OrganizationJsonLd />
        <WebSiteJsonLd />
        <a href="#main" className="skip-to-content">
          Skip to main content
        </a>
        <Navbar />
        <main id="main" role="main" tabIndex={-1} className="pt-[110px]">
          {children}
        </main>
        <Footer />
        <CookieConsentBanner />
        <ToastContainer />
        <Analytics />
      </body>
    </html>
  );
}
