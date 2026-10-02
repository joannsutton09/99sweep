'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Navbar } from '@/components/layout/navbar';
import { AuthCard } from '@/components/auth/auth-card';
import { TextField } from '@/components/auth/text-field';
import { Button } from '@/components/ui/button';
import { GlowBackground } from '@/components/ui/glow-background';
import { forgotPasswordSchema } from '@/lib/auth-schemas';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | undefined>();
  const [isSent, setIsSent] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(undefined);

    const result = forgotPasswordSchema.safeParse({ email });
    if (!result.success) {
      setError(result.error.issues[0]?.message);
      return;
    }

    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      setIsSent(true);
    }, 600);
  };

  return (
    <div className="relative min-h-screen bg-[var(--bg-base)] text-white flex flex-col justify-between selection:bg-[var(--primary)] selection:text-white overflow-hidden">
      <GlowBackground variant="auth" />
      <Navbar variant="auth" />

      <main className="flex-1 flex items-center justify-center px-4 py-32 z-10">
        <AuthCard
          title="Reset Password"
          subtitle="Enter your email to receive recovery instructions"
          width="login"
        >
          {isSent ? (
            <div className="py-4 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--success)]/15 border border-[var(--success)]/30 text-[var(--success)] font-black text-xl">
                ✓
              </div>
              <h3 className="mt-4 font-['Outfit'] text-xl font-bold text-white">
                Check Your Inbox
              </h3>
              <p className="mt-2 font-['Inter'] text-sm text-[var(--text-body)]">
                We sent a password reset link to <strong className="text-white">{email}</strong>.
              </p>
              <div className="mt-6 flex flex-col gap-3">
                <Button href="/login" variant="primary-solid" size="md">
                  Back to Sign In
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <TextField
                label="Email Address"
                type="email"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                error={error}
                required
              />

              <Button
                type="submit"
                variant="primary-gradient"
                size="md"
                disabled={isLoading}
                className="w-full justify-center py-3.5 font-extrabold shadow-cta-glow rounded-[14px]"
              >
                {isLoading ? 'Sending Instructions...' : 'Send Reset Link'}
              </Button>

              <div className="text-center font-['Inter'] text-[13px] text-[var(--text-body)] pt-2">
                Remember your password?{' '}
                <Link href="/login" className="font-bold text-[var(--primary)] hover:underline ml-1">
                  Sign In
                </Link>
              </div>
            </form>
          )}
        </AuthCard>
      </main>

      <footer className="py-6 text-center font-['Inter'] text-xs text-[var(--text-muted)] z-10">
        © 2026 99sweepstakes.com. All rights reserved.
      </footer>
    </div>
  );
}
