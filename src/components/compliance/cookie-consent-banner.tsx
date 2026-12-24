'use client';

import React, { useState, useEffect, useSyncExternalStore } from 'react';
import { Cookie, X, ShieldCheck } from 'lucide-react';
import { GlassCard } from '@/components/ui/glass-card';
import { Button } from '@/components/ui/button';

export interface CookiePreferences {
  necessary: boolean;
  analytics: boolean;
  marketing: boolean;
}

const DEFAULT_PREFERENCES: CookiePreferences = {
  necessary: true,
  analytics: false,
  marketing: false,
};

const subscribeConsent = (callback: () => void) => {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener('storage', callback);
  window.addEventListener('cookie-consent-updated', callback);
  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener('cookie-consent-updated', callback);
  };
};

const getConsentSnapshot = () => {
  if (typeof window === 'undefined') return 'dismissed';
  try {
    return localStorage.getItem('99_cookie_consent') || 'none';
  } catch {
    return 'none';
  }
};

const getServerSnapshot = () => 'dismissed';

export const CookieConsentBanner: React.FC = () => {
  const consentRaw = useSyncExternalStore(subscribeConsent, getConsentSnapshot, getServerSnapshot);
  const [showPreferences, setShowPreferences] = useState(false);
  const [customPreferences, setCustomPreferences] =
    useState<CookiePreferences>(DEFAULT_PREFERENCES);

  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => {
      if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 600) {
        setScrolled(true);
        window.removeEventListener('scroll', onScroll);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    // Listen for footer "Cookie Settings" trigger
    const handleOpenSettings = () => {
      setShowPreferences(true);
    };

    window.addEventListener('open-cookie-settings', handleOpenSettings);
    return () => window.removeEventListener('open-cookie-settings', handleOpenSettings);
  }, []);

  const [localDismissed, setLocalDismissed] = useState(false);

  const saveConsent = (prefs: CookiePreferences) => {
    setLocalDismissed(true);
    try {
      localStorage.setItem('99_cookie_consent', JSON.stringify(prefs));
      document.cookie = `99_cookie_consent=${JSON.stringify(prefs)}; path=/; max-age=31536000; SameSite=Lax`;
    } catch {
      // Ignore
    }
    setShowPreferences(false);
    window.dispatchEvent(new CustomEvent('cookie-consent-updated', { detail: prefs }));
    void fetch('/api/consents', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ documentSlug: 'cookie-consent', version: '1.0' }),
    }).catch(() => {});
  };

  const handleAcceptAll = () => {
    saveConsent({ necessary: true, analytics: true, marketing: true });
  };

  const handleRejectNonEssential = () => {
    saveConsent({ necessary: true, analytics: false, marketing: false });
  };

  const handleSaveCustom = () => {
    saveConsent(customPreferences);
  };

  const isBannerVisible = consentRaw === 'none' && scrolled && !localDismissed;

  if (!isBannerVisible && !showPreferences) return null;

  return (
    <>
      {/* Banner */}
      {isBannerVisible && !showPreferences && (
        <aside
          role="region"
          aria-label="Cookie Consent"
          className="fixed inset-x-0 bottom-0 z-[60] border-t border-[var(--royale-gold)]/50 bg-[#5826a8] shadow-[0_-8px_24px_rgba(20,4,50,0.4)]"
        >
          <div className="mx-auto flex max-w-[1140px] flex-col items-center justify-between gap-2 px-4 py-2.5 sm:flex-row sm:gap-4">
            <p className="flex items-center gap-2 font-['Inter'] text-[12px] leading-snug text-[var(--text-body)] sm:text-[13px]">
              <Cookie
                className="hidden h-4 w-4 shrink-0 text-[var(--primary-text)] sm:block"
                aria-hidden="true"
              />
              We use cookies for security and preferences. Non-essential cookies load only with your
              consent.
            </p>
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => setShowPreferences(true)}
                className="min-h-[36px] px-2 font-['Inter'] text-xs font-semibold text-[var(--text-body)] underline hover:text-white"
              >
                Preferences
              </button>
              <Button
                variant="secondary-outline"
                size="sm"
                onClick={handleRejectNonEssential}
                className="text-xs"
              >
                Reject
              </Button>
              <Button
                variant="primary-solid"
                size="sm"
                onClick={handleAcceptAll}
                className="text-xs"
              >
                Accept
              </Button>
            </div>
          </div>
        </aside>
      )}

      {/* Preferences Modal */}
      {showPreferences && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="cookie-preferences-title"
          className="animate-in fade-in fixed inset-0 z-[60] flex items-center justify-center bg-black/75 p-4 duration-200"
        >
          <GlassCard
            radius={24}
            borderStrong
            className="relative w-full max-w-lg bg-[var(--surface-overlay)] p-6 shadow-2xl sm:p-8"
          >
            <button
              onClick={() => setShowPreferences(false)}
              aria-label="Close preferences"
              className="absolute top-4 right-4 rounded-full p-2 text-[var(--text-muted)] hover:text-white focus:outline-none"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--primary)]/15 text-[var(--primary-text)]">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <h3
                id="cookie-preferences-title"
                className="font-['Outfit'] text-xl font-bold text-white"
              >
                Cookie Preferences
              </h3>
            </div>

            <div className="mt-6 space-y-4">
              {/* Essential */}
              <div className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--surface-raised)] p-4">
                <div>
                  <h5 className="font-['Inter'] text-sm font-bold text-white">
                    Strictly Necessary
                  </h5>
                  <p className="mt-0.5 font-['Inter'] text-xs text-[var(--text-muted)]">
                    Required for core authentication, session security, and state persistence.
                  </p>
                </div>
                <span className="font-['Inter'] text-xs font-bold text-[var(--success)] uppercase">
                  Always Active
                </span>
              </div>

              {/* Analytics */}
              <div className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--surface-raised)] p-4">
                <div>
                  <h5 className="font-['Inter'] text-sm font-bold text-white">
                    Performance &amp; Analytics
                  </h5>
                  <p className="mt-0.5 font-['Inter'] text-xs text-[var(--text-muted)]">
                    Aggregated metrics to help us enhance page speeds and discover broken flows.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={customPreferences.analytics}
                  onChange={(e) =>
                    setCustomPreferences({ ...customPreferences, analytics: e.target.checked })
                  }
                  className="h-5 w-5 cursor-pointer rounded accent-[var(--primary)]"
                  aria-label="Toggle analytics cookies"
                />
              </div>

              {/* Marketing */}
              <div className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--surface-raised)] p-4">
                <div>
                  <h5 className="font-['Inter'] text-sm font-bold text-white">
                    Marketing &amp; Promotions
                  </h5>
                  <p className="mt-0.5 font-['Inter'] text-xs text-[var(--text-muted)]">
                    Used to measure referral attribution for our VIP Partner Program.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={customPreferences.marketing}
                  onChange={(e) =>
                    setCustomPreferences({ ...customPreferences, marketing: e.target.checked })
                  }
                  className="h-5 w-5 cursor-pointer rounded accent-[var(--primary)]"
                  aria-label="Toggle marketing cookies"
                />
              </div>
            </div>

            <div className="mt-8 flex items-center justify-end gap-3 border-t border-[var(--border)] pt-5">
              <Button variant="secondary-outline" size="sm" onClick={handleRejectNonEssential}>
                Reject Non-Essential
              </Button>
              <Button variant="primary-solid" size="sm" onClick={handleSaveCustom}>
                Save Preferences
              </Button>
            </div>
          </GlassCard>
        </div>
      )}
    </>
  );
};
