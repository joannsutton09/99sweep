import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Home, Compass } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { GlowBackground } from '@/components/ui/glow-background';
import { Pill } from '@/components/ui/pill';

export const metadata: Metadata = {
  title: { absolute: '404 - Page Not Found | 99Sweepstakes' },
  robots: {
    index: false,
    follow: false,
  },
};

export default function NotFound() {
  return (
    <div className="relative flex min-h-[75vh] flex-col items-center justify-center px-6 py-20 text-center">
      <GlowBackground variant="auth" />

      <div className="relative z-10 mx-auto max-w-lg">
        <Pill tint="purple" className="mb-6">
          Error 404
        </Pill>

        <h1 className="font-['Outfit'] text-5xl font-black tracking-tight text-[var(--text-heading)] sm:text-6xl">
          Lost in the Neon?
        </h1>

        <p className="mt-4 font-['Inter'] text-base leading-relaxed text-[var(--text-body)]">
          The page or game you are searching for might have moved, been renamed, or does not exist
          in this universe.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <Button href="/" variant="primary-gradient" size="lg" className="gap-2">
            <Home className="h-4 w-4" />
            Return Home
          </Button>

          <Button href="/games" variant="secondary-outline" size="lg" className="gap-2">
            <Compass className="h-4 w-4" />
            Explore Games
          </Button>
        </div>

        <div className="mt-12 text-xs text-[var(--text-muted)]">
          Need assistance? Visit our{' '}
          <Link href="/contact" className="text-[var(--primary-text)] underline hover:text-white">
            Support Desk
          </Link>
          .
        </div>
      </div>
    </div>
  );
}
