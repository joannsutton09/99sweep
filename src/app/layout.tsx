import type { Metadata } from 'next';
import { Outfit, Inter } from 'next/font/google';
import './globals.css';
import { pageSeo } from '@/content/seo';
import { AppShell } from '@/components/layout/app-shell';
import { OrganizationJsonLd, WebSiteJsonLd } from '@/components/seo/json-ld';
import { AnalyticsBootstrap } from '@/components/analytics/analytics-bootstrap';
import { ToastContainer } from '@/components/ui/toast';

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
  return (
    <html lang="en" className={`${outfit.variable} ${inter.variable}`}>
      <body className="min-h-screen bg-[var(--bg-base)] text-[var(--text-body)] antialiased selection:bg-[var(--primary)] selection:text-white">
        <OrganizationJsonLd />
        <WebSiteJsonLd />
        <a href="#main" className="skip-to-content">
          Skip to main content
        </a>
        <AppShell>{children}</AppShell>
        <ToastContainer />
        <AnalyticsBootstrap />
      </body>
    </html>
  );
}
