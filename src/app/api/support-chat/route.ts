import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';

const supportSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name').max(80),
  email: z.string().trim().email('Please enter a valid email'),
  topic: z.enum(['platform', 'deposit', 'account', 'withdrawal', 'other']).default('platform'),
  message: z.string().trim().min(5, 'Please enter your message').max(1500),
});

/**
 * POST /api/support-chat -> Sends a support message to admin/staff via LEADS_WEBHOOK_URL
 * (when configured) and returns a support ticket ID.
 */
export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const parsed = supportSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message || 'Invalid support message.' },
      { status: 400 },
    );
  }

  const ticketId = 'SUP-' + Math.random().toString(36).slice(2, 8).toUpperCase();
  const hookUrl = process.env.LEADS_WEBHOOK_URL;
  const token = process.env.LEADS_WEBHOOK_TOKEN;

  if (hookUrl && token) {
    void fetch(hookUrl, {
      method: 'POST',
      redirect: 'follow',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        token,
        type: 'support',
        ticketId,
        ...parsed.data,
      }),
      signal: AbortSignal.timeout(8000),
      cache: 'no-store',
    }).catch(() => {});
  }

  return NextResponse.json({
    ok: true,
    ticketId,
    message: `Ticket ${ticketId} received. Our 24/7 support team will reply to ${parsed.data.email}.`,
  });
}
