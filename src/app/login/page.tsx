'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AuthCard } from '@/components/auth/auth-card';
import { TextField } from '@/components/auth/text-field';
import { PasswordField } from '@/components/auth/password-field';
import { SocialAuthButton } from '@/components/auth/social-auth-button';
import { AuthDivider } from '@/components/auth/auth-divider';
import { Button } from '@/components/ui/button';
import { GlowBackground } from '@/components/ui/glow-background';
import { loginSchema } from '@/lib/auth-schemas';
import { useAuth } from '@/lib/auth-client';
import { toast } from '@/components/ui/toast-provider';

export default function LoginPage() {
  const router = useRouter();
  const { login, loginWithApi } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string; form?: string }>({});
  const [isLoading, setIsLoading] = useState(false);
  const [needsVerification, setNeedsVerification] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [resendMessage, setResendMessage] = useState<string | null>(null);

  const handleResendConfirmation = async () => {
    if (!email.trim() || isResending) return;
    setIsResending(true);
    setResendMessage(null);
    try {
      const res = await fetch('/api/auth/resend-confirmation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json?.success) {
        const msg = json.message || 'Confirmation email sent! Please check your inbox.';
        setResendMessage(msg);
        toast.success(msg);
      } else {
        const msg = json?.error || json?.message || 'Could not resend confirmation email.';
        setErrors((prev) => ({ ...prev, form: msg }));
        toast.error(msg);
      }
    } catch {
      toast.error('Network error resending confirmation email.');
    } finally {
      setIsResending(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setNeedsVerification(false);
    setResendMessage(null);

    const result = loginSchema.safeParse({ email, password });
    if (!result.success) {
      const fieldErrors: { email?: string; password?: string } = {};
      result.error.issues.forEach((issue) => {
        if (issue.path[0] === 'email') fieldErrors.email = issue.message;
        if (issue.path[0] === 'password') fieldErrors.password = issue.message;
      });
      setErrors(fieldErrors);
      return;
    }

    setIsLoading(true);

    const authRes = await loginWithApi(email, password);
    setIsLoading(false);
    if (!authRes.ok) {
      const msg = authRes.error || 'Sign in failed.';
      setErrors({ form: msg });
      if (authRes.code === 'EMAIL_NOT_CONFIRMED') {
        setNeedsVerification(true);
      }
      toast.error(msg);
      return;
    }
    toast.success('Signed in successfully!');
    const nextPath =
      typeof window !== 'undefined'
        ? new URLSearchParams(window.location.search).get('next') || '/account'
        : '/account';
    router.push(nextPath.startsWith('/') ? nextPath : '/account');
  };

  return (
    <div className="relative flex min-h-[calc(100vh-110px)] flex-col justify-between overflow-hidden pb-12 text-white selection:bg-[var(--primary)] selection:text-white">
      {/* Glow Spotlight behind Auth Card (Figma 34:2345) */}
      <GlowBackground variant="auth" />

      <main className="z-10 flex flex-1 items-center justify-center px-4 py-8">
        <AuthCard title="Welcome Back" subtitle="Sign in to continue playing" width="login">
          <form onSubmit={handleSubmit} className="space-y-5">
            {errors.form && (
              <div className="rounded-xl border border-[var(--danger)]/30 bg-[var(--danger)]/10 p-3 text-center text-sm font-semibold text-[var(--danger-text)]">
                <p>{errors.form}</p>
                {needsVerification && (
                  <button
                    type="button"
                    disabled={isResending}
                    onClick={handleResendConfirmation}
                    className="mt-2.5 inline-flex items-center justify-center rounded-full border border-[var(--accent)]/50 bg-[var(--accent)]/15 px-4 py-1.5 text-xs font-extrabold text-[var(--accent)] transition-colors hover:bg-[var(--accent)]/25 disabled:opacity-50"
                  >
                    {isResending ? 'Sending Confirmation...' : 'Resend Confirmation Email'}
                  </button>
                )}
              </div>
            )}
            {resendMessage && (
              <div className="rounded-xl border border-[var(--success)]/30 bg-[var(--success)]/10 p-3 text-center text-xs font-semibold text-[var(--success)]">
                {resendMessage}
              </div>
            )}

            <TextField
              label="Email Address"
              type="email"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={errors.email}
              required
            />

            <PasswordField
              label="Password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={errors.password}
              showForgotPassword
              forgotPasswordHref="/forgot-password"
              required
            />

            <div className="pt-2">
              <Button
                type="submit"
                variant="primary-gradient"
                size="lg"
                disabled={isLoading}
                className="w-full justify-center"
              >
                {isLoading ? 'Signing In...' : 'Sign In'}
              </Button>
            </div>
          </form>

          <AuthDivider label="or continue with" />

          {/* Social Auth Buttons */}
          <div className="flex items-center justify-center gap-4">
            <SocialAuthButton
              provider="google"
              onClick={() => {
                login('google.user@example.com', 'Google Player');
                router.push('/account');
              }}
            />
            <SocialAuthButton
              provider="apple"
              onClick={() => {
                login('apple.user@example.com', 'Apple Player');
                router.push('/account');
              }}
            />
            <SocialAuthButton
              provider="facebook"
              onClick={() => {
                login('facebook.user@example.com', 'Facebook Player');
                router.push('/account');
              }}
            />
          </div>

          {/* Footer Navigation */}
          <div className="mt-8 text-center font-['Inter'] text-[15px] text-[var(--text-body)]">
            Don&apos;t have an account?{' '}
            <Link
              href="/signup"
              className="ml-1 font-bold text-[var(--primary-text)] hover:underline"
            >
              Sign Up
            </Link>
          </div>
        </AuthCard>
      </main>

      <footer className="z-10 py-6 text-center font-['Inter'] text-sm text-[var(--text-muted)]">
        © 2026 99sweepstakes.com. All rights reserved.
      </footer>
    </div>
  );
}
