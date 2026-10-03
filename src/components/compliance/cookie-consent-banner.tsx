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

  useEffect(() => {
    // Listen for footer "Cookie Settings" trigger
    const handleOpenSettings = () => {
      setShowPreferences(true);
    };

    window.addEventListener('open-cookie-settings', handleOpenSettings);
    return () => window.removeEventListener('open-cookie-settings', handleOpenSettings);
  }, []);

  const saveConsent = (prefs: CookiePreferences) => {
    try {
      localStorage.setItem('99_cookie_consent', JSON.stringify(prefs));
      document.cookie = `99_cookie_consent=${JSON.stringify(prefs)}; path=/; max-age=31536000; SameSite=Lax`;
    } catch {
      // Ignore
    }
    setShowPreferences(false);
    window.dispatchEvent(new CustomEvent('cookie-consent-updated', { detail: prefs }));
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

  const isBannerVisible = consentRaw === 'none';

  if (!isBannerVisible && !showPreferences) return null;

  return (
    <>
      {/* Banner */}
      {isBannerVisible && !showPreferences && (
        <aside
          role="region"
          aria-label="Cookie Consent"
          className="animate-in slide-in-from-bottom fixed right-6 bottom-6 left-6 z-50 mx-auto max-w-4xl duration-300"
        >
          <GlassCard
            radius={24}
            borderStrong
            className="flex flex-col items-center justify-between gap-6 bg-[var(--surface-overlay)] p-6 shadow-2xl backdrop-blur-2xl sm:p-7 md:flex-row"
          >
            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--primary)]/30 bg-[var(--primary)]/15 text-[var(--primary-text)]">
                <Cookie className="h-5 w-5" />
              </div>
              <div>
                <h4 className="font-['Outfit'] text-[17px] font-bold text-white">
                  Cookie &amp; Privacy Choices
                </h4>
                <p className="mt-1 font-['Inter'] text-xs leading-relaxed text-[var(--text-body)] sm:text-[13px]">
                  We use cookies and similar technologies to ensure site security, remember your
                  preferences, and optimize performance. Non-essential cookies load only with your
                  consent.
                </p>
              </div>
            </div>

            <div className="flex w-full shrink-0 flex-wrap items-center justify-end gap-3 md:w-auto">
              <button
                type="button"
                onClick={() => setShowPreferences(true)}
                className="px-2 py-2 font-['Inter'] text-xs font-semibold text-[var(--text-body)] underline hover:text-white"
              >
                Preferences
              </button>
              <Button
                variant="secondary-outline"
                size="sm"
                onClick={handleRejectNonEssential}
                className="text-xs"
              >
                Reject Non-Essential
              </Button>
              <Button
                variant="primary-solid"
                size="sm"
                onClick={handleAcceptAll}
                className="text-xs"
              >
                Accept All
              </Button>
            </div>
          </GlassCard>
        </aside>
      )}

      {/* Preferences Modal */}
      {showPreferences && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="cookie-preferences-title"
          className="animate-in fade-in fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md duration-200"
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
