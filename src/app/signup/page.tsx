'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Navbar } from '@/components/layout/navbar';
import { AuthCard } from '@/components/auth/auth-card';
import { TextField } from '@/components/auth/text-field';
import { PasswordField } from '@/components/auth/password-field';
import { PasswordStrength } from '@/components/auth/password-strength';
import { DateField } from '@/components/auth/date-field';
import { Checkbox } from '@/components/auth/checkbox';
import { SocialAuthButton } from '@/components/auth/social-auth-button';
import { AuthDivider } from '@/components/auth/auth-divider';
import { Button } from '@/components/ui/button';
import { GlowBackground } from '@/components/ui/glow-background';
import { signupSchema } from '@/lib/auth-schemas';
import { useAuth } from '@/lib/auth-client';

export default function SignupPage() {
  const router = useRouter();
  const { signup } = useAuth();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(false);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    const result = signupSchema.safeParse({
      fullName,
      email,
      password,
      confirmPassword,
      dateOfBirth,
      agreeTerms,
    });

    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.issues.forEach((issue) => {
        const key = issue.path[0] as string;
        if (key && !fieldErrors[key]) {
          fieldErrors[key] = issue.message;
        }
      });
      setErrors(fieldErrors);
      return;
    }

    setIsLoading(true);

    setTimeout(() => {
      signup(fullName, email, dateOfBirth);
      setIsLoading(false);
      router.push('/verify-email');
    }, 600);
  };

  return (
    <div className="relative min-h-screen bg-[var(--bg-base)] text-white flex flex-col justify-between selection:bg-[var(--primary)] selection:text-white overflow-hidden">
      {/* Glows behind Auth Card */}
      <GlowBackground variant="auth" />

      {/* Reduced Navbar with minimal auth variant */}
      <Navbar variant="auth" />

      <main className="flex-1 flex items-center justify-center px-4 py-32 z-10">
        <AuthCard
          title="Create Your Account"
          subtitle="Join 50,000+ players winning daily"
          width="signup"
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            <TextField
              label="Full Name"
              type="text"
              placeholder="John Doe"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              error={errors.fullName}
              required
            />

            <TextField
              label="Email Address"
              type="email"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={errors.email}
              required
            />

            <div>
              <PasswordField
                label="Password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                error={errors.password}
                required
              />
              {/* Live 4-level Strength Meter */}
              <div className="mt-2.5">
                <PasswordStrength password={password} />
              </div>
            </div>

            <PasswordField
              label="Confirm Password"
              placeholder="••••••••"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              error={errors.confirmPassword}
              required
            />

            <DateField
              label="Date of Birth"
              value={dateOfBirth}
              onChange={(val) => setDateOfBirth(val)}
              error={errors.dateOfBirth}
            />

            <div className="pt-1">
              <Checkbox
                id="signup-terms"
                checked={agreeTerms}
                onChange={setAgreeTerms}
                error={errors.agreeTerms}
                label={
                  <span>
                    I agree to the{' '}
                    <Link href="/terms" className="font-semibold text-white underline hover:text-[var(--primary)]">
                      Terms of Service
                    </Link>{' '}
                    and{' '}
                    <Link href="/privacy" className="font-semibold text-white underline hover:text-[var(--primary)]">
                      Privacy Policy
                    </Link>
                  </span>
                }
              />
            </div>

            <div className="pt-3">
              <Button
                type="submit"
                variant="primary-gradient"
                size="md"
                disabled={isLoading}
                className="w-full justify-center py-3.5 font-extrabold shadow-cta-glow rounded-[14px]"
              >
                {isLoading ? 'Creating Account...' : 'Create Account'}
              </Button>
            </div>
          </form>

          <AuthDivider label="or sign up with" />

          {/* Social Auth Buttons */}
          <div className="flex items-center justify-center gap-4">
            <SocialAuthButton
              provider="google"
              onClick={() => {
                signup('Google Player', 'google.user@example.com', '01 / 01 / 2000');
                router.push('/account');
              }}
            />
            <SocialAuthButton
              provider="apple"
              onClick={() => {
                signup('Apple Player', 'apple.user@example.com', '01 / 01 / 2000');
                router.push('/account');
              }}
            />
            <SocialAuthButton
              provider="facebook"
              onClick={() => {
                signup('Facebook Player', 'facebook.user@example.com', '01 / 01 / 2000');
                router.push('/account');
              }}
            />
          </div>

          {/* Footer Navigation */}
          <div className="mt-8 text-center font-['Inter'] text-[13px] text-[var(--text-body)]">
            Already have an account?{' '}
            <Link
              href="/login"
              className="font-bold text-[var(--primary)] hover:underline ml-1"
            >
              Sign In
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
