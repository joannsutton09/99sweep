import type { Metadata } from 'next';
import { Outfit, Inter } from 'next/font/google';
import './globals.css';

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
  title: '99sweepstakes – Play Premium Sweepstakes Games',
  description:
    'The fastest-paying sweepstakes platform. 60+ premium games, instant crypto payouts, and daily jackpots up to $18,500.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${outfit.variable} ${inter.variable}`}>
      <body className="min-h-screen bg-[var(--bg-base)] text-[var(--text-body)] antialiased selection:bg-[var(--primary)] selection:text-white">
        <a href="#main" className="skip-to-content">
          Skip to main content
        </a>
        <header id="site-header" role="banner">
          {/* Phase 1 will replace with full Navbar component */}
        </header>
        <main id="main" role="main" tabIndex={-1}>
          {children}
        </main>
        <footer id="site-footer" role="contentinfo">
          {/* Phase 1 will replace with full Footer component */}
        </footer>
      </body>
    </html>
  );
}
