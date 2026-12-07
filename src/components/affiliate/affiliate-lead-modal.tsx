'use client';

import React, { useEffect, useState } from 'react';
import { X, CheckCircle2, Handshake, Copy, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { GlassCard } from '@/components/ui/glass-card';
import { useAuth } from '@/lib/auth-client';
import { toast } from '@/components/ui/toast-provider';
import { generateReferralCode } from '@/lib/referral-code';

export interface AffiliateLeadModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AffiliateLeadModal: React.FC<AffiliateLeadModalProps> = ({ isOpen, onClose }) => {
  const { user, isLoggedIn } = useAuth();
  const [affiliateLink, setAffiliateLink] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const userKey = user?.id || user?.email;

  useEffect(() => {
    if (!isLoggedIn || !userKey || typeof window === 'undefined') {
      setAffiliateLink(null);
      return;
    }
    try {
      const saved = localStorage.getItem(`99_affiliate_link_${userKey}`);
      if (saved) setAffiliateLink(saved);
    } catch {
      // ignore
    }
  }, [isLoggedIn, userKey]);

  if (!isOpen) return null;

  const handleConfirm = async () => {
    if (!userKey || typeof window === 'undefined') {
      toast.error('Please sign in first to activate your affiliate link.');
      return;
    }
    let refCode = generateReferralCode(userKey);
    try {
      const res = await fetch('/api/affiliates/stats', { method: 'POST' });
      const json = await res.json().catch(() => null);
      if (json?.referralCode) refCode = json.referralCode;
    } catch {
      // fallback to local code
    }
    const link = `${window.location.origin}/signup?ref=${refCode}`;
    setAffiliateLink(link);
    try {
      localStorage.setItem(`99_affiliate_link_${userKey}`, link);
      window.dispatchEvent(new Event('affiliate-updated'));
    } catch {
      // ignore
    }
    toast.success('Affiliate partner link activated!');
  };

  const handleCopy = () => {
    if (!affiliateLink) return;
    navigator.clipboard?.writeText(affiliateLink);
    setCopied(true);
    toast.success('Affiliate link copied!');
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="affiliate-modal-title"
      className="animate-in fade-in fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 duration-200"
    >
      <GlassCard
        radius={24}
        borderStrong
        className="relative w-full max-w-lg bg-[var(--surface-overlay)] p-6 shadow-2xl sm:p-8"
      >
        <button
          onClick={onClose}
          aria-label="Close dialog"
          className="absolute top-4 right-4 rounded-full p-2 text-[var(--text-muted)] hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
        >
          <X className="h-5 w-5" />
        </button>

        {!isLoggedIn ? (
          <div className="py-6 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[var(--border-strong)] bg-[var(--primary)]/20 text-[var(--accent)]">
              <Handshake className="h-7 w-7" />
            </div>
            <h3
              id="affiliate-modal-title"
              className="mt-4 font-['Outfit'] text-2xl font-black text-[var(--text-strong)]"
            >
              Sign In to Join Affiliates
            </h3>
            <p className="mt-2 font-['Inter'] text-sm text-[var(--text-body)]">
              You must be logged into your player account to activate your affiliate link.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Button href="/login" variant="primary-gradient" size="md" onClick={onClose}>
                Sign In
              </Button>
              <Button href="/signup" variant="secondary-outline" size="md" onClick={onClose}>
                Create Account
              </Button>
            </div>
          </div>
        ) : affiliateLink ? (
          <div className="py-4 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[var(--success)]/30 bg-[var(--success)]/15 text-[var(--success)]">
              <CheckCircle2 className="h-7 w-7" />
            </div>
            <h3
              id="affiliate-modal-title"
              className="mt-4 font-['Outfit'] text-2xl font-black text-[var(--text-strong)]"
            >
              Your Affiliate Link Is Active!
            </h3>
            <p className="mt-2 font-['Inter'] text-sm text-[var(--text-body)]">
              Share this link to earn 5% lifetime recurring commission on referred players.
            </p>
            <div className="mt-5 flex items-center gap-2 rounded-xl border border-white/15 bg-[var(--bg-input)] px-3 py-2.5">
              <input
                type="text"
                readOnly
                value={affiliateLink}
                className="w-full bg-transparent font-mono text-xs text-white outline-none"
              />
              <button
                type="button"
                onClick={handleCopy}
                className="flex shrink-0 items-center gap-1 rounded-lg bg-[var(--primary)] px-3 py-1.5 text-xs font-bold text-white hover:opacity-90"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
            <div className="mt-6">
              <Button variant="primary-solid" size="md" onClick={onClose}>
                Done
              </Button>
            </div>
          </div>
        ) : (
          <div className="py-4 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[var(--success)]/30 bg-[var(--success)]/15 text-[var(--success)]">
              <Handshake className="h-7 w-7" />
            </div>
            <h3
              id="affiliate-modal-title"
              className="mt-4 font-['Outfit'] text-2xl font-black text-[var(--text-strong)]"
            >
              Confirm Affiliate Partner
            </h3>
            <p className="mt-2 font-['Inter'] text-sm text-[var(--text-body)]">
              Activate your VIP Partner link for <strong className="text-white">{user?.email}</strong> and start earning 5% commission.
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <button
                type="button"
                onClick={handleConfirm}
                className="royale-btn-gold px-7 py-3 text-base font-extrabold"
              >
                Confirm &amp; Get Affiliate Link
              </button>
            </div>
          </div>
        )}
      </GlassCard>
    </div>
  );
};
