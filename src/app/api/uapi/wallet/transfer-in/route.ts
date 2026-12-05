import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { isUapiConfigured, SLUG_TO_UAPI_CODE, uapiTransferIn } from '@/lib/uapi';
import { uapiErrorResponse } from '@/lib/uapi-route';

const transferInSchema = z.object({
  game_code: z.string().trim().min(1),
  account: z.string().trim().min(1),
  credits: z.number().min(5, 'Minimum credit-in amount is 5').max(100_000_000),
  type: z.enum(['transfer_in', 'deposit', 'bonus', 'freeplay', 'manual_deposit']).optional(),
  notes: z.string().max(255).optional(),
});

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ success: false, error: 'Invalid JSON payload' }, { status: 400 });
  }

  const parsed = transferInSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: 'VALIDATION_ERROR', message: parsed.error.issues[0]?.message ?? 'Invalid input' },
      { status: 422 },
    );
  }

  if (!isUapiConfigured()) {
    return NextResponse.json(
      { success: false, error: 'UAPI_NOT_CONFIGURED', message: 'Set UAPI_BASE_URL and UAPI_API_KEY in .env.local.' },
      { status: 503 },
    );
  }

  const game_code =
    SLUG_TO_UAPI_CODE[parsed.data.game_code.toLowerCase()] ??
    parsed.data.game_code.toUpperCase();
  const idempotencyKey = request.headers.get('x-idempotency-key') || undefined;

  try {
    const res = await uapiTransferIn({ ...parsed.data, game_code }, idempotencyKey);
    return NextResponse.json(res);
  } catch (err) {
    return uapiErrorResponse(err);
  }
}
