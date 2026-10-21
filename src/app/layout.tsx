import type { Metadata } from 'next';
import { Outfit, Inter } from 'next/font/google';
import './globals.css';
import { Navbar } from '@/components/layout/navbar';
import { Footer } from '@/components/layout/footer';
import { CookieConsentBanner } from '@/components/compliance/cookie-consent-banner';
import { OrganizationJsonLd, WebSiteJsonLd } from '@/components/seo/json-ld';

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
  title: '99sweepstakes – Play 13 Top Sweepstakes Games Online',
  description:
    'Play Fire Kirin, Juwa, Orion Stars, Milky Way, Game Vault and 8 more sweepstakes games on 99sweepstakes. 100% first deposit bonus, simple rules, 24/7 support.',
  applicationName: '99sweepstakes',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${outfit.variable} ${inter.variable}`}>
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
      </body>
    </html>
  );
}
