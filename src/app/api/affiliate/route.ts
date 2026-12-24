import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { checkRateLimit, clientIpFromRequest } from '@/lib/rate-limit';

/**
 * /affiliates "Apply Now" form -> existing leads Apps Script (type: 'affiliate'),
 * which emails the application to the affiliate team.
 * Success is returned only when Apps Script confirms the email was sent.
 */

export const AFFILIATE_EMAIL = 'affiliates@99sweepstakes.com';
const UNAVAILABLE = `Affiliate form is temporarily unavailable. Please email ${AFFILIATE_EMAIL}.`;
const SEND_FAILED = `Could not send your application right now. Please email ${AFFILIATE_EMAIL}.`;

export const AFFILIATE_LIMITS = { name: 80, email: 254, channel: 80, url: 300, page: 200 } as const;
const UA_MAX = 200;
const WEBHOOK_TIMEOUT_MS = 15000;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// The form requires name, email and the profile URL; "Primary Channel" is an optional select.
const bodySchema = z.object({
  name: z.string().optional(),
  email: z.string().optional(),
  channel: z.string().optional(),
  url: z.string().optional(),
  page: z.string().optional(),
  website: z.string().optional(), // honeypot
});

type Checked =
  | { ok: true; data: { name: string; email: string; channel: string; url: string; page: string } }
  | { ok: false; error: string };

function isHttpUrl(value: string): boolean {
  try {
    const u = new URL(value);
    return (u.protocol === 'https:' || u.protocol === 'http:') && u.hostname.includes('.');
  } catch {
    return false;
  }
}

export function checkAffiliate(input: z.infer<typeof bodySchema>): Checked {
  const name = (input.name ?? '').trim().replace(/\s+/g, ' ');
  const email = (input.email ?? '').trim();
  const channel = (input.channel ?? '').trim();
  const url = (input.url ?? '').trim();
  const page = (input.page ?? '').trim();

  if (name.length < 2 || name.length > AFFILIATE_LIMITS.name) {
    return { ok: false, error: 'Please enter your full name.' };
  }
  if (!email || email.length > AFFILIATE_LIMITS.email || !EMAIL_RE.test(email)) {
    return { ok: false, error: 'Please enter a valid email address.' };
  }
  if (channel.length > AFFILIATE_LIMITS.channel) {
    return { ok: false, error: 'Please choose a valid channel.' };
  }
  if (!url || url.length > AFFILIATE_LIMITS.url || !isHttpUrl(url)) {
    return {
      ok: false,
      error: 'Please enter your channel or profile URL, starting with https://.',
    };
  }
  const safePage =
    page.startsWith('/') && !page.startsWith('//') && page.length <= AFFILIATE_LIMITS.page
      ? page
      : '/affiliates';
  return { ok: true, data: { name, email, channel, url, page: safePage } };
}

async function forwardAffiliate(
  hookUrl: string,
  token: string,
  app: { name: string; email: string; channel: string; url: string; page: string; ua: string },
): Promise<boolean> {
  try {
    const res = await fetch(hookUrl, {
      method: 'POST',
      // Apps Script /exec answers with a 302 to script.googleusercontent.com; follow it.
      redirect: 'follow',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, type: 'affiliate', ...app }),
      signal: AbortSignal.timeout(WEBHOOK_TIMEOUT_MS),
      cache: 'no-store',
    });
    const text = await res.text();
    let data: { ok?: unknown; emailed?: unknown; error?: unknown } | null = null;
    try {
      data = JSON.parse(text) as { ok?: unknown; emailed?: unknown; error?: unknown };
    } catch {
      data = null;
    }
    if (!res.ok || data?.ok !== true || data?.emailed !== true) {
      // Only a short known error code is logged, never the raw body, token or URL.
      const code = data && typeof data.error === 'string' ? data.error.slice(0, 40) : 'unconfirmed';
      console.error('[affiliate] email not confirmed', { status: res.status, code });
      return false;
    }
    return true;
  } catch (err) {
    const reason = err instanceof Error ? err.name : 'Error';
    console.error('[affiliate] webhook request failed', { reason });
    return false;
  }
}

export async function POST(req: Request) {
  const rl = checkRateLimit(`affiliate:${clientIpFromRequest(req)}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ ok: false, error: 'Too many requests. Please wait.' }, { status: 429 });
  }
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid request' }, { status: 400 });
  }

  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: 'Invalid input' }, { status: 400 });
  }

  // Honeypot filled: pretend success, send nothing.
  if ((parsed.data.website ?? '').trim() !== '') {
    return NextResponse.json({ ok: true });
  }

  const checked = checkAffiliate(parsed.data);
  if (!checked.ok) {
    return NextResponse.json({ ok: false, error: checked.error }, { status: 400 });
  }

  const hookUrl = process.env.LEADS_WEBHOOK_URL;
  const token = process.env.LEADS_WEBHOOK_TOKEN;
  if (!hookUrl || !token) {
    console.error('[affiliate] LEADS_WEBHOOK_URL / LEADS_WEBHOOK_TOKEN not configured');
    return NextResponse.json({ ok: false, error: UNAVAILABLE }, { status: 503 });
  }

  // Persist to Tier A affiliate_leads table when Supabase is configured (non-blocking)
  const supabase = await createSupabaseServerClient();
  if (supabase) {
    const { error: dbError } = await supabase.from('affiliate_leads').insert({
      name: checked.data.name,
      email: checked.data.email,
      audience_channel: checked.data.channel || null,
      website_url: checked.data.url,
    });
    if (dbError) {
      console.error('[affiliate] supabase insert failed', dbError.message);
    }
  }

  const sent = await forwardAffiliate(hookUrl, token, {
    ...checked.data,
    ua: (req.headers.get('user-agent') ?? '').slice(0, UA_MAX),
  });
  if (!sent) {
    return NextResponse.json({ ok: false, error: SEND_FAILED }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}
