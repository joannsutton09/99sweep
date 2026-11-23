import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: { absolute: 'Sign In | 99Sweepstakes' },
  description: 'Sign in to your 99Sweepstakes account to play sweepstakes games online.',
  alternates: { canonical: 'https://99sweepstakes.com/login' },
  robots: { index: false, follow: true },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
