'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Mail, CheckCircle2 } from 'lucide-react';
import { AuthCard } from '@/components/auth/auth-card';
import { Button } from '@/components/ui/button';
import { GlowBackground } from '@/components/ui/glow-background';
import { useAuth } from '@/lib/auth-client';

export default function VerifyEmailPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [isResent, setIsResent] = useState(false);
  const [verifiedMsg, setVerifiedMsg] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.location.hash) return;
    const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''));
    const accessToken = hashParams.get('access_token');
    const refreshToken = hashParams.get('refresh_token') || undefined;
    if (!accessToken) return;

    fetch('/api/auth/session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ access_token: accessToken, refresh_token: refreshToken }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((res) => {
        if (res?.success && res?.user) {
          localStorage.setItem('99_current_user', JSON.stringify(res.user));
          window.dispatchEvent(new Event('auth-changed'));
          setVerifiedMsg('Email verified! Redirecting to your account...');
          window.history.replaceState({}, '', '/verify-email');
          setTimeout(() => router.push('/account'), 900);
        }
      })
      .catch(() => null);
  }, [router]);

  const handleResend = () => {
    setIsResent(true);
    setTimeout(() => setIsResent(false), 4000);
  };

  return (
    <div className="relative flex min-h-[calc(100vh-110px)] flex-col justify-between overflow-hidden pb-12 text-white selection:bg-[var(--primary)] selection:text-white">
      <GlowBackground variant="auth" />

      <main className="z-10 flex flex-1 items-center justify-center px-4 py-8">
        <AuthCard
          title="Verify Your Email"
          subtitle="Check your inbox to activate your account"
          width="login"
        >
          <div className="py-2 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-[var(--primary)]/30 bg-[var(--primary)]/15 text-[var(--primary-text)]">
              <Mail className="h-8 w-8" />
            </div>

            <p className="mt-5 font-['Inter'] text-[14px] leading-relaxed text-[var(--text-body)]">
              We sent a verification link to{' '}
              <strong className="text-white">{user?.email || 'your email address'}</strong>. Click
              the link in your message to verify your email address.
            </p>

            {verifiedMsg && (
              <div className="mt-4 flex items-center justify-center gap-1.5 rounded-lg border border-[var(--success)]/30 bg-[var(--success)]/15 p-2.5 text-sm font-semibold text-[var(--success)]">
                <CheckCircle2 className="h-4 w-4" />
                <span>{verifiedMsg}</span>
              </div>
            )}

            {isResent && (
              <div className="mt-4 flex items-center justify-center gap-1.5 rounded-lg border border-[var(--success)]/20 bg-[var(--success)]/10 p-2 text-sm font-semibold text-[var(--success)]">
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

      <footer className="z-10 py-6 text-center font-['Inter'] text-sm text-[var(--text-muted)]">
        © 2026 99sweepstakes.com. All rights reserved.
      </footer>
    </div>
  );
}
