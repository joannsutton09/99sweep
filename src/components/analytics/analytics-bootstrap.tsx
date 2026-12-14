'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { hasAnalyticsConsent, track } from '@/lib/analytics';

const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID;
const DEPTHS = [25, 50, 75, 90] as const;

/** Loads Google Tag Manager once, only when a container id is configured AND analytics consent is given. */
function loadGtm() {
  if (!GTM_ID || !/^GTM-[A-Z0-9]+$/.test(GTM_ID) || document.getElementById('gtm-loader')) return;
  const win = window as unknown as { dataLayer?: Array<Record<string, unknown>> };
  win.dataLayer = win.dataLayer || [];
  win.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
  const s = document.createElement('script');
  s.id = 'gtm-loader';
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`;
  document.head.appendChild(s);
}

/**
 * Site-wide, lightweight conversion instrumentation (no extra tracker):
 * - clicks on any element with data-track-cta="<label>" (optional data-track-location) -> cta_click
 * - mailto: / wa.me / tel: links -> contact_click
 * - scroll depth 25/50/75/90% once per page view -> scroll_depth
 * Everything goes through track(), so it stays gated by the visitor's analytics consent.
 */
export function AnalyticsBootstrap() {
  const pathname = usePathname() || '/';

  useEffect(() => {
    const win = window as unknown as { dataLayer?: Array<Record<string, unknown>> };
    win.dataLayer = win.dataLayer || [];
    if (hasAnalyticsConsent()) loadGtm();
    const onConsent = () => hasAnalyticsConsent() && loadGtm();
    window.addEventListener('cookie-consent-updated', onConsent);

    const onClick = (e: MouseEvent) => {
      const target = e.target as Element | null;
      if (!target?.closest) return;
      const cta = target.closest<HTMLElement>('[data-track-cta]');
      if (cta) {
        track('cta_click', {
          cta: cta.dataset.trackCta || 'CTA',
          location: cta.dataset.trackLocation || window.location.pathname,
          targetUrl: cta.getAttribute('href') || undefined,
        });
      }
      const link = target.closest<HTMLAnchorElement>('a[href]');
      if (!link) return;
      const href = link.getAttribute('href') || '';
      const channel = href.startsWith('mailto:')
        ? 'email'
        : /wa\.me|whatsapp\.com/i.test(href)
          ? 'whatsapp'
          : href.startsWith('tel:')
            ? 'phone'
            : null;
      if (channel) {
        track('contact_click', {
          channel,
          location: link.dataset.trackLocation || window.location.pathname,
          targetUrl: href.replace(/^mailto:/, ''),
        });
      }
    };
    document.addEventListener('click', onClick, { capture: true });
    return () => {
      window.removeEventListener('cookie-consent-updated', onConsent);
      document.removeEventListener('click', onClick, { capture: true });
    };
  }, []);

  useEffect(() => {
    const fired = new Set<number>();
    let ticking = false;
    const check = () => {
      ticking = false;
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      if (max <= 0) return;
      const pct = (window.scrollY / max) * 100;
      for (const d of DEPTHS) {
        if (pct >= d && !fired.has(d)) {
          fired.add(d);
          track('scroll_depth', { percent: d, path: pathname });
        }
      }
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(check);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [pathname]);

  return null;
}
