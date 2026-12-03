import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: { absolute: 'Create Your Account | 99Sweepstakes' },
  description: 'Create a free 99Sweepstakes account and get a 100% bonus on your first deposit.',
  alternates: { canonical: 'https://99sweepstakes.com/signup' },
  robots: { index: false, follow: true },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
