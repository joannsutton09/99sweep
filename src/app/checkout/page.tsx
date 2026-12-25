'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { CreditCard, ShieldCheck, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { GlassCard } from '@/components/ui/glass-card';
import { Button } from '@/components/ui/button';
import { Pill } from '@/components/ui/pill';
import { useAuth } from '@/lib/auth-client';
import {
  COIN_PACKAGES,
  type CoinPackage,
  checkoutPlanLocal,
  depositCustomCreditsLocal,
} from '@/lib/wallet-ledger';

function CheckoutContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const packageId = searchParams.get('packageId');
  const rawCustomAmount = searchParams.get('amount');
  const customAmountNum = rawCustomAmount ? Number(rawCustomAmount) : null;
  const isCustomMode = Boolean(customAmountNum && Number.isFinite(customAmountNum) && customAmountNum >= 5);
  const { user, isLoggedIn, isLoading, isSupabaseEnabled } = useAuth();

  const [plans, setPlans] = useState<CoinPackage[]>(COIN_PACKAGES);
  const [methods, setMethods] = useState<Array<{ code: string; label: string }>>([
    { code: 'card', label: 'Card' },
    { code: 'cashapp', label: 'Cash App' },
    { code: 'chime', label: 'Chime' },
    { code: 'applepay', label: 'Apple Pay' },
  ]);
  const [method, setMethod] = useState<string>('card');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoading && !isLoggedIn) {
      const nextTarget = isCustomMode
        ? `/checkout?amount=${encodeURIComponent(String(customAmountNum))}`
        : `/checkout?packageId=${encodeURIComponent(packageId || 'pkg_starter')}`;
      router.replace(`/login?next=${encodeURIComponent(nextTarget)}`);
    }
  }, [isLoading, isLoggedIn, router, packageId, isCustomMode, customAmountNum]);

  useEffect(() => {
    if (!isLoading && (user?.role === 'admin' || user?.role === 'staff')) {
      router.replace('/admin');
    }
  }, [isLoading, user, router]);

  useEffect(() => {
    fetch('/api/purchase')
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { packages?: CoinPackage[] } | null) => {
        if (d?.packages?.length) setPlans(d.packages);
      })
      .catch(() => {});

    fetch('/api/payments/methods')
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { methods?: Array<{ code: string; label: string }> } | null) => {
        if (d?.methods?.length) {
          setMethods(d.methods);
          setMethod(d.methods[0].code);
        }
      })
      .catch(() => {});
  }, []);

  const selectedPlan = plans.find((p) => p.id === (packageId || 'pkg_starter')) ?? plans[0];
  const displayName = isCustomMode ? 'Custom Wallet Deposit' : selectedPlan.name;
  const amountUsd = isCustomMode ? customAmountNum! : selectedPlan.priceUsd;
  const depositCredits = isCustomMode
    ? customAmountNum!
    : (selectedPlan.depositCredits ?? Math.ceil(selectedPlan.priceUsd));
  const bonusCredits = isCustomMode
    ? 0
    : (selectedPlan.bonusCredits ?? selectedPlan.freeSweepsCoins);
  const totalCredits = depositCredits + bonusCredits;

  const handlePay = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    if (isSupabaseEnabled) {
      const res = await fetch('/api/purchase', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          isCustomMode
            ? { customAmount: amountUsd, paymentMethod: method }
            : { packageId: selectedPlan.id, paymentMethod: method },
        ),
      })
        .then((r) => r.json().catch(() => null))
        .catch(() => null);

      setSubmitting(false);
      if (!res?.success) {
        setError(res?.error || 'Payment failed. Please try again.');
        return;
      }
      if (res.requiresRedirect && res.redirectUrl) {
        window.location.href = res.redirectUrl;
        return;
      }
      setSuccessMsg(
        `Payment confirmed (${res.orderId})! Added ${totalCredits.toFixed(2)} Credits to your wallet.`,
      );
      setTimeout(() => router.push('/account'), 1500);
      return;
    }

    const res = isCustomMode
      ? depositCustomCreditsLocal(amountUsd)
      : checkoutPlanLocal(selectedPlan);
    setSubmitting(false);
    if (!res.success) {
      setError('Could not process deposit.');
      return;
    }
    setSuccessMsg(`Payment confirmed! Added ${totalCredits.toFixed(2)} Credits to your wallet.`);
    setTimeout(() => router.push('/account'), 1500);
  };

  if (isLoading || !isLoggedIn) {
    return (
      <div className="mx-auto max-w-md px-6 py-24 text-center text-sm text-[var(--text-body)]">
        Loading checkout...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl px-6 py-10 pb-24">
      <Link
        href="/account"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--primary-text)] hover:underline"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Account
      </Link>

      <GlassCard radius={24} className="mt-4 border border-[var(--primary)]/35 p-6 sm:p-8">
        <div className="flex items-center justify-between">
          <Pill tint="purple">PAYMENT GATEWAY CHECKOUT</Pill>
          <span className="flex items-center gap-1 text-xs font-bold text-[var(--success)]">
            <ShieldCheck className="h-4 w-4" />
            Encrypted
          </span>
        </div>

        <h1 className="mt-3 font-['Outfit'] text-2xl font-black text-white">
          {displayName}
        </h1>
        <p className="mt-1 text-xs text-[var(--text-muted)]">
          Bundle Note: {displayName} (${amountUsd.toFixed(2)} USD)
        </p>

        <div className="mt-5 space-y-2 rounded-2xl border border-[var(--border)] bg-[var(--bg-input)] p-4 text-sm">
          <div className="flex justify-between text-[var(--text-body)]">
            <span>Amount Due</span>
            <strong className="font-mono text-white">${amountUsd.toFixed(2)}</strong>
          </div>
          <div className="flex justify-between text-[var(--text-body)]">
            <span>Deposit Credits</span>
            <strong className="font-mono text-white">{depositCredits.toFixed(2)} Credits</strong>
          </div>
          <div className="flex justify-between text-[var(--success)]">
            <span>Bonus Credits</span>
            <strong className="font-mono">+{bonusCredits.toFixed(2)} Credits</strong>
          </div>
          <div className="flex justify-between border-t border-[var(--border)] pt-2 text-base font-black text-[var(--accent)]">
            <span>Total Credited to Wallet</span>
            <span className="font-mono">{totalCredits.toFixed(2)} Credits</span>
          </div>
        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs font-semibold text-red-400">
            {error}
          </div>
        )}

        {successMsg && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-[var(--success)]/30 bg-[var(--success)]/10 p-3 text-xs font-bold text-[var(--success)]">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handlePay} className="mt-5 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-bold text-[var(--text-muted)] uppercase">
              Payment Method
            </label>
            <select
              value={method}
              onChange={(e) => setMethod(e.target.value)}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-input)] px-4 py-3 text-sm text-white"
            >
              {methods.map((m) => (
                <option key={m.code} value={m.code}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>

          <Button
            type="submit"
            variant="primary-gradient"
            size="lg"
            disabled={submitting || Boolean(successMsg)}
            className="w-full justify-center"
          >
            <CreditCard className="mr-2 h-4 w-4" />
            {submitting
              ? 'Processing Payment...'
              : `Pay $${amountUsd.toFixed(2)} & Add ${totalCredits.toFixed(2)} Credits`}
          </Button>
        </form>
      </GlassCard>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-md px-6 py-24 text-center text-sm text-[var(--text-body)]">
          Loading checkout...
        </div>
      }
    >
      <CheckoutContent />
    </Suspense>
  );
}
