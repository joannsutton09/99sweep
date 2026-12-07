'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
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
import { toast } from '@/components/ui/toast-provider';

export default function SignupPage() {
  const router = useRouter();
  const { signup, signupWithApi } = useAuth();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [referralCode, setReferralCode] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const ref = new URLSearchParams(window.location.search).get('ref');
    if (ref) setReferralCode(ref);
  }, []);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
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

    const authRes = await signupWithApi(
      fullName,
      email,
      password,
      dateOfBirth,
      referralCode.trim().toUpperCase() || undefined,
    );
    setIsLoading(false);
    if (!authRes.ok) {
      const msg = authRes.error || 'Unable to create account.';
      setErrors({ form: msg });
      toast.error(msg);
      return;
    }
    toast.success(
      authRes.needsEmailVerification
        ? 'Account created! Check your email to verify.'
        : 'Account created! Welcome to 99Sweepstakes.',
    );
    router.push(authRes.needsEmailVerification ? '/verify-email' : '/account');
  };

  return (
    <div className="relative flex min-h-[calc(100vh-110px)] flex-col justify-between overflow-hidden pb-12 text-white selection:bg-[var(--primary)] selection:text-white">
      {/* Glows behind Auth Card */}
      <GlowBackground variant="auth" />

      <main className="z-10 flex flex-1 items-center justify-center px-4 py-8">
        <AuthCard
          title="Create Your Account"
          subtitle="Join 50,000+ players winning daily"
          width="signup"
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            {errors.form && (
              <div className="rounded-xl border border-[var(--danger)]/30 bg-[var(--danger)]/10 p-3 text-center text-sm font-semibold text-[var(--danger-text)]">
                {errors.form}
              </div>
            )}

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

            <TextField
              label="Affiliate / Referral Code (Optional)"
              type="text"
              placeholder="e.g. partner123"
              value={referralCode}
              onChange={(e) => setReferralCode(e.target.value)}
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
                    <Link
                      href="/terms"
                      className="font-semibold text-white underline hover:text-[var(--primary-text)]"
                    >
                      Terms of Service
                    </Link>{' '}
                    and{' '}
                    <Link
                      href="/privacy"
                      className="font-semibold text-white underline hover:text-[var(--primary-text)]"
                    >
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
                size="lg"
                disabled={isLoading}
                className="w-full justify-center"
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
          <div className="mt-8 text-center font-['Inter'] text-[15px] text-[var(--text-body)]">
            Already have an account?{' '}
            <Link
              href="/login"
              className="ml-1 font-bold text-[var(--primary-text)] hover:underline"
            >
              Sign In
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
