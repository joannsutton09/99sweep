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
  const [customPreferences, setCustomPreferences] = useState<CookiePreferences>(DEFAULT_PREFERENCES);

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
          className="fixed bottom-6 left-6 right-6 z-50 mx-auto max-w-4xl animate-in slide-in-from-bottom duration-300"
        >
          <GlassCard
            radius={24}
            borderStrong
            className="flex flex-col md:flex-row items-center justify-between gap-6 p-6 sm:p-7 bg-[#10101E]/95 shadow-2xl backdrop-blur-2xl"
          >
            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--primary)]/15 border border-[var(--primary)]/30 text-[var(--primary)]">
                <Cookie className="h-5 w-5" />
              </div>
              <div>
                <h4 className="font-['Outfit'] text-[17px] font-bold text-white">
                  Cookie &amp; Privacy Choices
                </h4>
                <p className="mt-1 font-['Inter'] text-xs sm:text-[13px] leading-relaxed text-[var(--text-body)]">
                  We use cookies and similar technologies to ensure site security, remember your
                  preferences, and optimize performance. Non-essential cookies load only with your
                  consent.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0 w-full md:w-auto justify-end">
              <button
                type="button"
                onClick={() => setShowPreferences(true)}
                className="font-['Inter'] text-xs font-semibold text-[var(--text-body)] hover:text-white underline px-2 py-2"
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
          className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-md bg-black/75 animate-in fade-in duration-200"
        >
          <GlassCard
            radius={24}
            borderStrong
            className="relative w-full max-w-lg p-6 sm:p-8 bg-[#121220]/95 shadow-2xl"
          >
            <button
              onClick={() => setShowPreferences(false)}
              aria-label="Close preferences"
              className="absolute top-4 right-4 rounded-full p-2 text-[var(--text-muted)] hover:text-white focus:outline-none"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--primary)]/15 text-[var(--primary)]">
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
              <div className="rounded-xl border border-[var(--border)] bg-[#18182C] p-4 flex items-center justify-between">
                <div>
                  <h5 className="font-['Inter'] text-sm font-bold text-white">Strictly Necessary</h5>
                  <p className="mt-0.5 font-['Inter'] text-xs text-[var(--text-muted)]">
                    Required for core authentication, session security, and state persistence.
                  </p>
                </div>
                <span className="font-['Inter'] text-xs font-bold text-[var(--success)] uppercase">
                  Always Active
                </span>
              </div>

              {/* Analytics */}
              <div className="rounded-xl border border-[var(--border)] bg-[#18182C] p-4 flex items-center justify-between">
                <div>
                  <h5 className="font-['Inter'] text-sm font-bold text-white">Performance &amp; Analytics</h5>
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
                  className="h-5 w-5 rounded accent-[var(--primary)] cursor-pointer"
                  aria-label="Toggle analytics cookies"
                />
              </div>

              {/* Marketing */}
              <div className="rounded-xl border border-[var(--border)] bg-[#18182C] p-4 flex items-center justify-between">
                <div>
                  <h5 className="font-['Inter'] text-sm font-bold text-white">Marketing &amp; Promotions</h5>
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
                  className="h-5 w-5 rounded accent-[var(--primary)] cursor-pointer"
                  aria-label="Toggle marketing cookies"
                />
              </div>
            </div>

            <div className="mt-8 flex items-center justify-end gap-3 border-t border-[var(--border)] pt-5">
              <Button
                variant="secondary-outline"
                size="sm"
                onClick={handleRejectNonEssential}
              >
                Reject Non-Essential
              </Button>
              <Button
                variant="primary-solid"
                size="sm"
                onClick={handleSaveCustom}
              >
                Save Preferences
              </Button>
            </div>
          </GlassCard>
        </div>
      )}
    </>
  );
};
