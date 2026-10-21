import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'My Account | 99sweepstakes',
  description: 'Manage your 99sweepstakes account, balance and redemptions.',
  alternates: { canonical: 'https://99sweepstakes.com/account' },
  robots: { index: false, follow: true },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
