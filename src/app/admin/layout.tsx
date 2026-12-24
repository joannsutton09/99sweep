import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Staff & Admin Console | 99Sweepstakes',
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
