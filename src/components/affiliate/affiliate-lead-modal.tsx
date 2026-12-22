'use client';

import React, { useState } from 'react';
import { X, CheckCircle2, Handshake } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { GlassCard } from '@/components/ui/glass-card';

export interface AffiliateLeadModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AffiliateLeadModal: React.FC<AffiliateLeadModalProps> = ({ isOpen, onClose }) => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [channel, setChannel] = useState('');
  const [url, setUrl] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [website, setWebsite] = useState(''); // honeypot, left empty by real visitors
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;
    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/affiliate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: fullName,
          email,
          channel,
          url,
          page: '/affiliates',
          website,
        }),
      });
      const data = (await res.json().catch(() => null)) as { ok?: unknown; error?: unknown } | null;
      if (res.ok && data?.ok === true) {
        setIsSubmitted(true);
      } else {
        setError(
          typeof data?.error === 'string' && data.error
            ? data.error
            : 'Could not send your application right now.',
        );
      }
    } catch {
      setError('Could not send your application right now.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setIsSubmitted(false);
    setFullName('');
    setEmail('');
    setChannel('');
    setUrl('');
    setWebsite('');
    setError(null);
    onClose();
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

        {isSubmitted ? (
          <div className="py-8 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-[var(--success)]/30 bg-[var(--success)]/15 text-[var(--success)]">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h3 className="mt-5 font-['Outfit'] text-2xl font-black text-[var(--text-strong)]">
              Application Received!
            </h3>
            <p className="mt-3 font-['Inter'] text-[14px] leading-relaxed text-[var(--text-body)]">
              Thank you for applying to the 99Sweepstakes VIP Partner Program. Our affiliate growth
              team will review your channel ({channel || 'provided profile'}) and contact you at{' '}
              <strong className="text-white">{email}</strong> within 24–48 hours.
            </p>
            <div className="mt-6 flex justify-center">
              <Button variant="primary-solid" size="md" onClick={handleReset}>
                Done
              </Button>
            </div>
          </div>
        ) : (
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--success)]/30 bg-[var(--success)]/15 text-[var(--success)]">
                <Handshake className="h-6 w-6" />
              </div>
              <div>
                <h3
                  id="affiliate-modal-title"
                  className="font-['Outfit'] text-2xl font-black text-[var(--text-strong)]"
                >
                  Apply to VIP Partners
                </h3>
                <p className="font-['Inter'] text-xs text-[var(--text-body)]">
                  Earn 5% lifetime recurring commission on all referred activity.
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="mb-1.5 block font-['Inter'] text-xs font-semibold text-[var(--text-body)]">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Alex Morgan"
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-input)] px-4 py-3 font-['Inter'] text-sm text-white placeholder:text-[var(--text-muted)] focus:border-[var(--success)] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block font-['Inter'] text-xs font-semibold text-[var(--text-body)]">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="alex@example.com"
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-input)] px-4 py-3 font-['Inter'] text-sm text-white placeholder:text-[var(--text-muted)] focus:border-[var(--success)] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block font-['Inter'] text-xs font-semibold text-[var(--text-body)]">
                    Primary Channel
                  </label>
                  <select
                    value={channel}
                    onChange={(e) => setChannel(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-input)] px-4 py-3 font-['Inter'] text-sm text-white focus:border-[var(--success)] focus:outline-none"
                  >
                    <option value="">Select Platform</option>
                    <option value="Twitch Streamer">Twitch Streamer</option>
                    <option value="YouTube Creator">YouTube Creator</option>
                    <option value="Discord Community">Discord Community</option>
                    <option value="Social Media (X / IG / TikTok)">
                      Social Media (X / IG / TikTok)
                    </option>
                    <option value="Casino / Review Website">Casino / Review Website</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block font-['Inter'] text-xs font-semibold text-[var(--text-body)]">
                    Channel / Profile URL
                  </label>
                  <input
                    type="url"
                    required
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="https://twitch.tv/..."
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-input)] px-4 py-3 font-['Inter'] text-sm text-white placeholder:text-[var(--text-muted)] focus:border-[var(--success)] focus:outline-none"
                  />
                </div>
              </div>

              <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                <label htmlFor="affiliate-website">Website</label>
                <input
                  id="affiliate-website"
                  type="text"
                  name="website"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  tabIndex={-1}
                  autoComplete="off"
                />
              </div>

              {error && (
                <p
                  role="alert"
                  className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 font-['Inter'] text-[13px] leading-relaxed text-red-200"
                >
                  {error.includes('affiliates@') ? (
                    <>
                      {error.split('affiliates@99sweepstakes.com')[0]}
                      <a
                        href="mailto:affiliates@99sweepstakes.com"
                        className="font-semibold text-white underline"
                      >
                        affiliates@99sweepstakes.com
                      </a>
                      {error.split('affiliates@99sweepstakes.com')[1]}
                    </>
                  ) : (
                    <>
                      {error} Please email your application to{' '}
                      <a
                        href="mailto:affiliates@99sweepstakes.com"
                        className="font-semibold text-white underline"
                      >
                        affiliates@99sweepstakes.com
                      </a>
                      .
                    </>
                  )}
                </p>
              )}

              <div className="pt-2">
                <Button
                  type="submit"
                  variant="success-green"
                  size="md"
                  disabled={isLoading}
                  className="w-full justify-center py-3.5 font-bold shadow-lg"
                >
                  {isLoading ? 'Submitting Application...' : 'Submit Partner Application'}
                </Button>
              </div>

              <p className="text-center font-['Inter'] text-[12px] text-[var(--text-muted)]">
                By applying, you agree to 99Sweepstakes Partner Terms and FTC Endorsement
                Guidelines.
              </p>
            </form>
          </div>
        )}
      </GlassCard>
    </div>
  );
};
