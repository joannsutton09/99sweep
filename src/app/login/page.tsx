'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Navbar } from '@/components/layout/navbar';
import { AuthCard } from '@/components/auth/auth-card';
import { TextField } from '@/components/auth/text-field';
import { PasswordField } from '@/components/auth/password-field';
import { SocialAuthButton } from '@/components/auth/social-auth-button';
import { AuthDivider } from '@/components/auth/auth-divider';
import { Button } from '@/components/ui/button';
import { GlowBackground } from '@/components/ui/glow-background';
import { loginSchema } from '@/lib/auth-schemas';
import { useAuth } from '@/lib/auth-client';

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string; form?: string }>({});
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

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

    setTimeout(() => {
      login(email);
      setIsLoading(false);
      router.push('/account');
    }, 600);
  };

  return (
    <div className="relative min-h-screen bg-[var(--bg-base)] text-white flex flex-col justify-between selection:bg-[var(--primary)] selection:text-white overflow-hidden">
      {/* Glow Spotlight behind Auth Card (Figma 34:2345) */}
      <GlowBackground variant="auth" />

      {/* Reduced Navbar with minimal auth variant */}
      <Navbar variant="auth" />

      <main className="flex-1 flex items-center justify-center px-4 py-32 z-10">
        <AuthCard
          title="Welcome Back"
          subtitle="Sign in to continue playing"
          width="login"
        >
          <form onSubmit={handleSubmit} className="space-y-5">
            {errors.form && (
              <div className="rounded-xl border border-[var(--danger)]/30 bg-[var(--danger)]/10 p-3 text-center text-xs font-semibold text-[var(--danger)]">
                {errors.form}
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
                size="md"
                disabled={isLoading}
                className="w-full justify-center py-3.5 font-extrabold shadow-cta-glow rounded-[14px]"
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
          <div className="mt-8 text-center font-['Inter'] text-[13px] text-[var(--text-body)]">
            Don&apos;t have an account?{' '}
            <Link
              href="/signup"
              className="font-bold text-[var(--primary)] hover:underline ml-1"
            >
              Sign Up
            </Link>
          </div>
        </AuthCard>
      </main>

      <footer className="py-6 text-center font-['Inter'] text-xs text-[var(--text-muted)] z-10">
        © 2026 99sweepstakes.com. All rights reserved.
      </footer>
    </div>
  );
}
