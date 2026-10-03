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

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    // Save lead to local storage for interim prototype
    try {
      const stored = localStorage.getItem('99_affiliate_leads');
      const leads = stored ? JSON.parse(stored) : [];
      leads.push({
        fullName,
        email,
        channel,
        url,
        createdAt: new Date().toISOString(),
      });
      localStorage.setItem('99_affiliate_leads', JSON.stringify(leads));
    } catch {
      // Ignore
    }

    setTimeout(() => {
      setIsLoading(false);
      setIsSubmitted(true);
    }, 600);
  };

  const handleReset = () => {
    setIsSubmitted(false);
    setFullName('');
    setEmail('');
    setChannel('');
    setUrl('');
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="affiliate-modal-title"
      className="animate-in fade-in fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md duration-200"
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
              Thank you for applying to the 99sweepstakes VIP Partner Program. Our affiliate growth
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
                By applying, you agree to 99sweepstakes Partner Terms and FTC Endorsement
                Guidelines.
              </p>
            </form>
          </div>
        )}
      </GlassCard>
    </div>
  );
};
