import React from 'react';
import type { Metadata } from 'next';
import { ShieldAlert, Mail } from 'lucide-react';
import { Logo } from '@/components/ui/logo';
import { GlassCard } from '@/components/ui/glass-card';
import { Button } from '@/components/ui/button';

export const metadata: Metadata = {
  title: { absolute: 'Service Not Available | 99Sweepstakes' },
  description: '99Sweepstakes promotional sweepstakes are unavailable in your jurisdiction.',
  alternates: { canonical: 'https://99sweepstakes.com/not-available' },
  robots: {
    index: false,
    follow: false,
  },
};

export default function NotAvailablePage() {
  return (
    <div className="flex min-h-screen flex-col justify-between bg-[var(--bg-base)] px-4 py-12 text-white selection:bg-[var(--primary)] selection:text-white">
      <div className="flex justify-center">
        <Logo size={48} showWordmark={true} />
      </div>

      <main className="flex flex-1 items-center justify-center py-12">
        <GlassCard
          radius={32}
          borderStrong
          className="w-full max-w-lg bg-[var(--surface-overlay)] p-8 text-center shadow-2xl sm:p-12"
        >
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-[var(--danger)]/30 bg-[var(--danger)]/15 text-[var(--danger)]">
            <ShieldAlert className="h-8 w-8" />
          </div>

          <h1 className="mt-6 font-['Outfit'] text-2xl font-black text-white sm:text-3xl">
            Territory Restricted
          </h1>

          <p className="mt-3 font-['Inter'] text-base leading-relaxed text-[var(--text-body)]">
            Due to state-specific gaming regulations and promotional sweepstakes laws, 99Sweepstakes
            services, coin distributions, and prize redemptions are currently not available in your
            territory or jurisdiction.
          </p>

          <div className="mt-6 rounded-xl border border-[var(--border)] bg-[var(--surface-raised)] p-4 text-left font-['Inter'] text-sm text-[var(--text-body)]">
            <p>
              <strong>Territory Compliance:</strong> In accordance with our Official Sweepstakes
              Rules and applicable US regulations, access from restricted territories is prohibited.
            </p>
          </div>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button href="/sweepstakes-rules" variant="secondary-outline" size="md">
              View Eligibility Rules
            </Button>
            <Button
              href="mailto:support@99sweepstakes.com"
              variant="primary-solid"
              size="md"
              className="flex items-center gap-2"
            >
              <Mail className="h-4 w-4" />
              Contact Support
            </Button>
          </div>
        </GlassCard>
      </main>

      <footer className="text-center font-['Inter'] text-xs text-[var(--text-muted)]">
        © 2026 99sweepstakes.com. All rights reserved.
      </footer>
    </div>
  );
}
