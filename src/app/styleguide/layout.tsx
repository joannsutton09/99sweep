import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: { absolute: 'Styleguide | 99Sweepstakes' },
  robots: { index: false, follow: false },
};

export default function StyleguideLayout({ children }: { children: ReactNode }) {
  return children;
}
