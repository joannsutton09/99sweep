/**
 * Typed Analytics Client for 99sweepstakes.com
 * Implements Section 12 Analytics requirements.
 * All event tracking is strictly gated by user cookie consent ('analytics').
 */

export type AnalyticsEvent =
  | { name: 'page_view'; properties: { path: string; title?: string } }
  | {
      name: 'cta_click';
      properties: {
        cta:
          'Join' | 'Start Playing Free' | 'Create Free Account' | 'Play Now' | 'Apply Now' | string;
        location: string;
        targetUrl?: string;
      };
    }
  | {
      name: 'signup_funnel';
      properties: {
        step: 'view' | 'start' | 'complete';
        method?: 'email' | 'google' | 'apple' | 'facebook';
      };
    }
  | {
      /** WhatsApp lead form on game pages: first interaction, client-side error, successful submit. */
      name: 'lead_form';
      properties: {
        step: 'start' | 'submit' | 'error';
        game?: string;
        location: string;
        error?: string;
      };
    }
  | {
      /** Taps on direct contact links (mailto:, wa.me, tel:). */
      name: 'contact_click';
      properties: {
        channel: 'email' | 'whatsapp' | 'phone';
        location: string;
        targetUrl?: string;
      };
    }
  | {
      name: 'scroll_depth';
      properties: {
        percent: 25 | 50 | 75 | 90;
        path: string;
      };
    }
  | {
      name: 'search_query';
      properties: {
        query: string;
        category?: string;
      };
    }
  | {
      name: 'filter_change';
      properties: {
        filter: string;
      };
    }
  | {
      name: 'faq_open';
      properties: {
        question: string;
        category?: string;
      };
    }
  | {
      name: 'calculator_interaction';
      properties: {
        referrals: number;
        projectedEarnings: number;
      };
    }
  | {
      name: 'free_spin_interaction';
      properties: {
        action: 'spin_start' | 'spin_complete';
        prize?: string;
      };
    };

/**
 * Check if the visitor has explicitly consented to analytics storage.
 */
export function hasAnalyticsConsent(): boolean {
  if (typeof window === 'undefined') return false;

  try {
    // The consent banner stores its choice under '99_cookie_consent'; '99s_cookie_consent' is the
    // legacy key, still honoured so older stored choices keep working.
    const rawConsent =
      localStorage.getItem('99_cookie_consent') ?? localStorage.getItem('99s_cookie_consent');
    if (!rawConsent) return false;

    const parsed = JSON.parse(rawConsent);
    return Boolean(parsed.analytics);
  } catch {
    return false;
  }
}

/**
 * Track an analytics event if user has consented.
 */
export function track<E extends AnalyticsEvent>(
  name: E['name'],
  properties: E['properties'],
): void {
  if (!hasAnalyticsConsent()) {
    return;
  }

  // Pluggable provider dispatch (e.g. dataLayer for GA4 / GTM / Segment)
  if (typeof window !== 'undefined') {
    const eventPayload = {
      event: name,
      ...properties,
      timestamp: new Date().toISOString(),
    };

    // Push to dataLayer if available
    const win = window as unknown as { dataLayer?: Array<Record<string, unknown>> };
    if (!Array.isArray(win.dataLayer)) win.dataLayer = [];
    win.dataLayer.push(eventPayload);

    // In development mode, log track event for easy verification
    if (process.env.NODE_ENV === 'development') {
      console.log(`[Analytics: ${name}]`, properties);
    }
  }
}
