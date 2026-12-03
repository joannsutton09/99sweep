import { NextResponse } from 'next/server';
import { z } from 'zod';
import { homeGames } from '@/content/home-games';

const gameIds = homeGames.map((g) => g.id) as [string, ...string[]];

const leadSchema = z.object({
  whatsapp: z
    .string()
    .trim()
    .regex(/^\+?[0-9 ()-]{7,20}$/, 'Please enter a valid WhatsApp number'),
  game: z.enum(gameIds).optional(),
});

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

  // TODO(lead-destination): forward this lead to the real destination
  // (Google Sheet, CRM or notification email). For now it is only logged server-side.
  console.info('[lead]', JSON.stringify({ ...parsed.data, receivedAt: new Date().toISOString() }));

  return NextResponse.json({ ok: true });
}
