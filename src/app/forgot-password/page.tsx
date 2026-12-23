'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { AuthCard } from '@/components/auth/auth-card';
import { TextField } from '@/components/auth/text-field';
import { Button } from '@/components/ui/button';
import { GlowBackground } from '@/components/ui/glow-background';
import { forgotPasswordSchema } from '@/lib/auth-schemas';
import { useAuth } from '@/lib/auth-client';

export default function ForgotPasswordPage() {
  const { resetPassword } = useAuth();
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | undefined>();
  const [isSent, setIsSent] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(undefined);

    const result = forgotPasswordSchema.safeParse({ email });
    if (!result.success) {
      setError(result.error.issues[0]?.message);
      return;
    }

    setIsLoading(true);
    const res = await resetPassword(email);
    setIsLoading(false);
    if (!res.ok) {
      setError(res.error || 'Could not send reset email.');
      return;
    }
    setIsSent(true);
  };

  return (
    <div className="relative flex min-h-[calc(100vh-110px)] flex-col justify-between overflow-hidden pb-12 text-white selection:bg-[var(--primary)] selection:text-white">
      <GlowBackground variant="auth" />

      <main className="z-10 flex flex-1 items-center justify-center px-4 py-8">
        <AuthCard
          title="Reset Password"
          subtitle="Enter your email to receive recovery instructions"
          width="login"
        >
          {isSent ? (
            <div className="py-4 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[var(--success)]/30 bg-[var(--success)]/15 text-xl font-black text-[var(--success)]">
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
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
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
                size="lg"
                disabled={isLoading}
                className="w-full justify-center"
              >
                {isLoading ? 'Sending Instructions...' : 'Send Reset Link'}
              </Button>

              <div className="pt-2 text-center font-['Inter'] text-[15px] text-[var(--text-body)]">
                Remember your password?{' '}
                <Link
                  href="/login"
                  className="ml-1 font-bold text-[var(--primary-text)] hover:underline"
                >
                  Sign In
                </Link>
              </div>
            </form>
          )}
        </AuthCard>
      </main>

      <footer className="z-10 py-6 text-center font-['Inter'] text-sm text-[var(--text-muted)]">
        © 2026 99sweepstakes.com. All rights reserved.
      </footer>
    </div>
  );
}
