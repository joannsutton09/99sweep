'use client';

import React, { useState } from 'react';
import { Mail, CheckCircle2 } from 'lucide-react';
import { Navbar } from '@/components/layout/navbar';
import { AuthCard } from '@/components/auth/auth-card';
import { Button } from '@/components/ui/button';
import { GlowBackground } from '@/components/ui/glow-background';
import { useAuth } from '@/lib/auth-client';

export default function VerifyEmailPage() {
  const { user } = useAuth();
  const [isResent, setIsResent] = useState(false);

  const handleResend = () => {
    setIsResent(true);
    setTimeout(() => setIsResent(false), 4000);
  };

  return (
    <div className="relative min-h-screen bg-[var(--bg-base)] text-white flex flex-col justify-between selection:bg-[var(--primary)] selection:text-white overflow-hidden">
      <GlowBackground variant="auth" />
      <Navbar variant="auth" />

      <main className="flex-1 flex items-center justify-center px-4 py-32 z-10">
        <AuthCard
          title="Verify Your Email"
          subtitle="Check your inbox to activate your account"
          width="login"
        >
          <div className="py-2 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--primary)]/15 border border-[var(--primary)]/30 text-[var(--primary)]">
              <Mail className="h-8 w-8" />
            </div>

            <p className="mt-5 font-['Inter'] text-[14px] leading-relaxed text-[var(--text-body)]">
              We sent a verification link to{' '}
              <strong className="text-white">{user?.email || 'your email address'}</strong>. Click
              the link in your message to unlock your{' '}
              <span className="font-bold text-[var(--accent)]">500 Gold Coins + 5 Sweeps Coins</span>{' '}
              welcome bonus.
            </p>

            {isResent && (
              <div className="mt-4 flex items-center justify-center gap-1.5 rounded-lg bg-[var(--success)]/10 border border-[var(--success)]/20 p-2 text-xs font-semibold text-[var(--success)]">
                <CheckCircle2 className="h-4 w-4" />
                <span>Verification email resent!</span>
              </div>
            )}

            <div className="mt-8 flex flex-col gap-3">
              <Button href="/account" variant="primary-gradient" size="md">
                Enter Account Dashboard
              </Button>

              <Button
                variant="secondary-outline"
                size="md"
                onClick={handleResend}
                disabled={isResent}
              >
                Resend Email
              </Button>
            </div>
          </div>
        </AuthCard>
      </main>

      <footer className="py-6 text-center font-['Inter'] text-xs text-[var(--text-muted)] z-10">
        © 2026 99sweepstakes.com. All rights reserved.
      </footer>
    </div>
  );
}
