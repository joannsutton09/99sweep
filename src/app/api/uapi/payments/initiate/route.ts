import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { initiateUapiPayment, isUapiConfigured } from '@/lib/uapi';
import { uapiErrorResponse } from '@/lib/uapi-route';

const initiateSchema = z.object({
  amount: z.number().min(1).max(100_000),
  email: z.string().email(),
  return_url: z.string().url(),
  payment_method: z.string().optional(),
  player_id: z.string().optional(),
  merchant_reference: z.string().optional(),
  webhook_url: z.string().url().optional(),
});

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ success: false, error: 'Invalid JSON payload' }, { status: 400 });
  }

  const parsed = initiateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: 'invalid_request', message: parsed.error.issues[0]?.message ?? 'Invalid input' },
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
    const res = await initiateUapiPayment(parsed.data);
    return NextResponse.json(res);
  } catch (err) {
    return uapiErrorResponse(err);
  }
}
