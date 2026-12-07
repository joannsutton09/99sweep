import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { isUapiConfigured, verifyUapiPaymentToken } from '@/lib/uapi';
import { uapiErrorResponse } from '@/lib/uapi-route';
import { requirePlayerAuth, unauthorizedResponse } from '@/lib/auth-guard';

const verifySchema = z.object({
  token: z.string().trim().min(1, 'Payment token is required'),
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

  const parsed = verifySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: 'invalid_request', message: parsed.error.issues[0]?.message ?? 'Missing token' },
      { status: 422 },
    );
  }

  if (!isUapiConfigured()) {
    return NextResponse.json(
      { success: false, error: 'UAPI_NOT_CONFIGURED', message: 'Set UAPI_BASE_URL and UAPI_API_KEY in .env.local.' },
      { status: 503 },
    );
  }

  try {
    const res = await verifyUapiPaymentToken(parsed.data.token);
    return NextResponse.json(res);
  } catch (err) {
    return uapiErrorResponse(err);
  }
}
