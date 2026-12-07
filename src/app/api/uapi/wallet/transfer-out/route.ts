import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { isUapiConfigured, SLUG_TO_UAPI_CODE, uapiTransferOut } from '@/lib/uapi';
import { uapiErrorResponse } from '@/lib/uapi-route';
import { requirePlayerAuth, unauthorizedResponse } from '@/lib/auth-guard';

const transferOutSchema = z.object({
  game_code: z.string().trim().min(1),
  account: z.string().trim().min(1),
  credits: z.number().min(0.01).max(100_000_000),
});

export async function POST(request: NextRequest) {
  const playerAuth = await requirePlayerAuth();
  if (!playerAuth) return unauthorizedResponse();

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ success: false, error: 'Invalid JSON payload' }, { status: 400 });
  }

  const parsed = transferOutSchema.safeParse(body);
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
    const res = await uapiTransferOut({ ...parsed.data, game_code }, idempotencyKey);
    return NextResponse.json(res);
  } catch (err) {
    return uapiErrorResponse(err);
  }
}
