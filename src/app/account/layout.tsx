import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'My Account | 99Sweepstakes',
  description: 'Manage your 99Sweepstakes account, balance and redemptions.',
  alternates: { canonical: 'https://99sweepstakes.com/account' },
  robots: { index: false, follow: true },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
