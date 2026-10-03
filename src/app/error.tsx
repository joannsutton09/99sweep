'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { AlertTriangle, RotateCcw, Home } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { GlowBackground } from '@/components/ui/glow-background';
import { Pill } from '@/components/ui/pill';

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function GlobalError({ error, reset }: ErrorProps) {
  useEffect(() => {
    // Log the error to console or error-reporting service
    console.error('Unhandled application error:', error);
  }, [error]);

  return (
    <div className="relative flex min-h-[75vh] flex-col items-center justify-center px-6 py-20 text-center">
      <GlowBackground variant="auth" />

      <div className="relative z-10 mx-auto max-w-lg">
        <Pill tint="amber" className="mb-6">
          <AlertTriangle className="mr-1 h-3.5 w-3.5 text-[var(--accent)]" />
          Unexpected Glitch
        </Pill>

        <h1 className="font-['Outfit'] text-4xl font-black tracking-tight text-[var(--text-heading)] sm:text-5xl">
          Something went wrong
        </h1>

        <p className="mt-4 font-['Inter'] text-base leading-relaxed text-[var(--text-body)]">
          An unexpected interruption occurred while loading this page. Our technical team has been
          notified.
        </p>

        {error.digest && (
          <p className="mt-3 font-mono text-xs text-[var(--text-muted)]">
            Error Digest: {error.digest}
          </p>
        )}

        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <Button onClick={() => reset()} variant="primary-gradient" size="lg" className="gap-2">
            <RotateCcw className="h-4 w-4" />
            Try Again
          </Button>

          <Button href="/" variant="secondary-outline" size="lg" className="gap-2">
            <Home className="h-4 w-4" />
            Return Home
          </Button>
        </div>

        <div className="mt-12 text-xs text-[var(--text-muted)]">
          Persistent issue? Reach out to our{' '}
          <Link href="/contact" className="text-[var(--primary-text)] underline hover:text-white">
            Support Desk
          </Link>
          .
        </div>
      </div>
    </div>
  );
}
