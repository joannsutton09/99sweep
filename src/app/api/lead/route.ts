import { NextResponse } from 'next/server';
import { z } from 'zod';
import { homeGames } from '@/content/home-games';
import { checkLead } from '@/lib/lead-validation';
import { checkRateLimit, clientIpFromRequest } from '@/lib/rate-limit';

const gameIds = homeGames.map((g) => g.id) as [string, ...string[]];

// Field shapes only; the real rules (country code, libphonenumber validity, fake
// patterns, name/email/message) live in checkLead, shared with the form.
const leadSchema = z.object({
  name: z.string().optional(),
  whatsapp: z.string().optional(),
  email: z.string().optional(),
  message: z.string().optional(),
  game: z.enum(gameIds).optional(),
});

const WEBHOOK_TIMEOUT_MS = 8000;

/** Referer path only (no query string), so the sheet shows which page the lead came from. */
function refererPath(req: Request): string {
  const ref = req.headers.get('referer');
  if (!ref) return '';
  try {
    return new URL(ref).pathname;
  } catch {
    return '';
  }
}

/** Last 2 digits only, so logs never hold the full number. */
function maskPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  return `***${digits.slice(-2)} (${digits.length} digits)`;
}

type ForwardLead = {
  name: string;
  phone: string;
  email: string;
  message: string;
  game: string;
  page: string;
  ua: string;
};

/**
 * Forwards the lead to the Google Apps Script web app that appends it to the leads sheet.
 * Never throws: the visitor still gets success if the sheet is unreachable.
 * Failures are logged without the phone number, the token or the webhook URL.
 */
async function forwardLead(url: string, token: string, lead: ForwardLead): Promise<boolean> {
  try {
    const res = await fetch(url, {
      method: 'POST',
      // Apps Script /exec answers with a 302 to script.googleusercontent.com; follow it.
      redirect: 'follow',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ token, ...lead, source: 'website' }),
      signal: AbortSignal.timeout(WEBHOOK_TIMEOUT_MS),
      cache: 'no-store',
    });
    const text = await res.text();
    let data: { ok?: unknown; error?: unknown } | null = null;
    try {
      data = JSON.parse(text) as { ok?: unknown; error?: unknown };
    } catch {
      data = null;
    }
    if (!res.ok || !data || data.ok !== true) {
      // Only a short known error code is logged (e.g. 'unauthorized'), never the raw body.
      const code =
        data && typeof data.error === 'string' ? data.error.slice(0, 40) : 'non_json_response';
      console.error('[lead] webhook did not confirm save', { status: res.status, code });
      return false;
    }
    return true;
  } catch (err) {
    const name = err instanceof Error ? err.name : 'Error';
    console.error('[lead] webhook request failed', { reason: name });
    return false;
  }
}

export async function POST(req: Request) {
  const rl = checkRateLimit(`lead:${clientIpFromRequest(req)}`, 15, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ ok: false, error: 'Too many requests. Please wait.' }, { status: 429 });
  }
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid request' }, { status: 400 });
  }

  const parsed = leadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: 'Invalid input' }, { status: 400 });
  }

  // Invalid leads are rejected here and never forwarded to the sheet.
  const checked = checkLead(parsed.data);
  if (!checked.ok) {
    return NextResponse.json(
      { ok: false, field: checked.field, error: checked.error },
      { status: 400 },
    );
  }
  const lead = checked.data;

  const url = process.env.LEADS_WEBHOOK_URL;
  const token = process.env.LEADS_WEBHOOK_TOKEN;
  let saved: boolean | null = null;
  if (url && token) {
    saved = await forwardLead(url, token, {
      name: lead.name,
      phone: lead.phone,
      email: lead.email,
      message: lead.message,
      game: parsed.data.game ?? '',
      page: refererPath(req),
      ua: (req.headers.get('user-agent') ?? '').slice(0, 200),
    });
  }
  // Without LEADS_WEBHOOK_URL / LEADS_WEBHOOK_TOKEN the lead is only logged server-side (saved=null).

  console.info(
    '[lead]',
    JSON.stringify({
      phone: maskPhone(lead.phone),
      game: parsed.data.game ?? null,
      saved,
      receivedAt: new Date().toISOString(),
    }),
  );

  return NextResponse.json({ ok: true });
}
