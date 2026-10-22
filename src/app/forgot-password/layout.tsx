import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Reset Your Password | 99sweepstakes',
  description: 'Reset the password for your 99sweepstakes account.',
  alternates: { canonical: 'https://99sweepstakes.com/forgot-password' },
  robots: { index: false, follow: true },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
