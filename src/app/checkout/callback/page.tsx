'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { GlassCard } from '@/components/ui/glass-card';
import { Button } from '@/components/ui/button';

function CheckoutCallbackInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token') || searchParams.get('payment_token') || '';
  const ref = searchParams.get('ref') || searchParams.get('merchant_reference') || '';

  const [state, setState] = useState<'verifying' | 'success' | 'error'>('verifying');
  const [message, setMessage] = useState('Verifying your payment with the gateway...');

  useEffect(() => {
    if (!token && !ref) {
      queueMicrotask(() => {
        setState('error');
        setMessage('Missing payment verification reference.');
      });
      return;
    }

    let cancelled = false;
    fetch('/api/payments/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: token || undefined, merchantReference: ref || undefined }),
    })
      .then((r) => r.json().catch(() => null))
      .then(
        (
          res: { ok?: boolean; creditedCredits?: number; error?: string; status?: string } | null,
        ) => {
          if (cancelled) return;
          if (res?.ok) {
            setState('success');
            setMessage(
              `Payment confirmed! ${Number(res.creditedCredits ?? 0).toFixed(2)} Credits have been added to your wallet.`,
            );
            window.dispatchEvent(new Event('99s_wallet_updated'));
            setTimeout(() => router.push('/account'), 2000);
          } else {
            setState('error');
            setMessage(res?.error || 'Could not confirm payment yet. Please check your account.');
          }
        },
      )
      .catch(() => {
        if (!cancelled) {
          setState('error');
          setMessage('Network error while verifying payment.');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [token, ref, router]);

  return (
    <div className="mx-auto max-w-md px-6 py-20">
      <GlassCard radius={24} borderStrong className="p-8 text-center">
        {state === 'verifying' && (
          <>
            <Loader2 className="mx-auto h-10 w-10 animate-spin text-[var(--primary-text)]" />
            <h1 className="mt-4 font-['Outfit'] text-2xl font-black text-white">
              Confirming Payment
            </h1>
            <p className="mt-2 text-sm text-[var(--text-body)]">{message}</p>
          </>
        )}

        {state === 'success' && (
          <>
            <CheckCircle2 className="mx-auto h-10 w-10 text-[var(--success)]" />
            <h1 className="mt-4 font-['Outfit'] text-2xl font-black text-white">
              Payment Successful
            </h1>
            <p className="mt-2 text-sm text-[var(--text-body)]">{message}</p>
            <Button href="/account" variant="primary-gradient" className="mt-6 w-full justify-center">
              Return to My Account
            </Button>
          </>
        )}

        {state === 'error' && (
          <>
            <AlertCircle className="mx-auto h-10 w-10 text-red-400" />
            <h1 className="mt-4 font-['Outfit'] text-2xl font-black text-white">
              Verification Notice
            </h1>
            <p className="mt-2 text-sm text-[var(--text-body)]">{message}</p>
            <div className="mt-6 flex flex-col gap-2">
              <Button href="/account" variant="primary-gradient" className="w-full justify-center">
                Go to My Account
              </Button>
              <Link href="/checkout" className="text-xs font-semibold text-[var(--accent)] underline">
                Try Checkout Again
              </Link>
            </div>
          </>
        )}
      </GlassCard>
    </div>
  );
}

export default function CheckoutCallbackPage() {
  return (
    <Suspense fallback={<div className="min-h-[60vh]" />}>
      <CheckoutCallbackInner />
    </Suspense>
  );
}
