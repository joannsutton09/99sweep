import { NextResponse } from 'next/server';
import { z } from 'zod';

const leadSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name').max(80),
  contactMethod: z.enum(['whatsapp', 'phone', 'messenger']),
  contact: z.string().trim().min(3, 'Please enter how we can reach you').max(120),
  game: z.string().trim().max(60).optional(),
});

const phoneRe = /^\+?[0-9 ()-]{7,20}$/;

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid request' }, { status: 400 });
  }

  const parsed = leadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? 'Invalid input' },
      { status: 400 },
    );
  }
  const lead = parsed.data;
  if (lead.contactMethod !== 'messenger' && !phoneRe.test(lead.contact)) {
    return NextResponse.json(
      { ok: false, error: 'Please enter a valid phone / WhatsApp number' },
      { status: 400 },
    );
  }

  // TODO(lead-destination): forward this lead to the real destination
  // (Google Sheet, CRM or notification email). For now it is only logged server-side.
  console.info('[lead]', JSON.stringify({ ...lead, receivedAt: new Date().toISOString() }));

  return NextResponse.json({ ok: true });
}
