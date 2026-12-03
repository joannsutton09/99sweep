import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Verify Your Email | 99Sweepstakes',
  description: 'Verify the email address for your 99Sweepstakes account.',
  alternates: { canonical: 'https://99sweepstakes.com/verify-email' },
  robots: { index: false, follow: true },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
