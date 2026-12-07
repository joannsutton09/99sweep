import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { isUapiConfigured, SLUG_TO_UAPI_CODE, uapiTransferIn } from '@/lib/uapi';
import { uapiErrorResponse } from '@/lib/uapi-route';
import { requirePlayerAuth, unauthorizedResponse } from '@/lib/auth-guard';

const transferInSchema = z.object({
  game_code: z.string().trim().min(1),
  account: z.string().trim().min(1),
  credits: z.number().min(5, 'Minimum credit-in amount is 5').max(100_000_000),
  type: z.enum(['transfer_in', 'deposit', 'bonus', 'freeplay', 'manual_deposit']).optional(),
  notes: z.string().max(255).optional(),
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
    const e = err as { status?: number; code?: string };
    const maintenanceCodes = new Set([
      'INSUFFICIENT_CREDITS',
      'DOMAIN_CREDIT_LIMIT_EXCEEDED',
      'GAME_CREDIT_LIMIT_EXCEEDED',
      'GAME_ALLOCATION_EXCEEDED',
      'MAINTENANCE_MODE',
    ]);
    if (e?.status === 402 || e?.status === 503 || (e?.code && maintenanceCodes.has(e.code))) {
      return NextResponse.json(
        {
          success: false,
          error: 'SERVER_MAINTENANCE',
          message: 'Recharge server is temporarily under maintenance. Please try again shortly.',
        },
        { status: 503 },
      );
    }
    return uapiErrorResponse(err);
  }
}
