import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { env } from '@/config/env';
import {
  isUapiConfigured,
  SLUG_TO_UAPI_CODE,
  uapiTransferIn,
  verifyUapiPaymentToken,
} from '@/lib/uapi';
import { uapiErrorResponse } from '@/lib/uapi-route';

const schema = z.object({
  token: z.string().trim().min(1),
  game_code: z.string().trim().optional(),
  account: z.string().trim().optional(),
});

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ success: false, error: 'Invalid JSON payload' }, { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: parsed.error.issues[0]?.message ?? 'Invalid input' },
      { status: 422 },
    );
  }

  if (!isUapiConfigured()) {
    return NextResponse.json(
      { success: false, error: 'UAPI_NOT_CONFIGURED', message: 'UApi is not configured.' },
      { status: 503 },
    );
  }

  const { token, game_code, account } = parsed.data;

  try {
    const verified = (await verifyUapiPaymentToken(token)) as {
      success?: boolean;
      status?: string;
      amount?: number;
      order_id?: string;
      merchant_reference?: string;
      payment_method?: string;
    };

    const amountUsd = Number(verified.amount ?? 0);
    const credits = Number((amountUsd * (env.UAPI_CREDITS_PER_USD ?? 1)).toFixed(2));

    let transfer: unknown = null;
    if (
      verified.status === 'completed' &&
      credits > 0 &&
      game_code &&
      account
    ) {
      const resolvedCode = SLUG_TO_UAPI_CODE[game_code.toLowerCase()] ?? game_code.toUpperCase();
      transfer = await uapiTransferIn(
        {
          game_code: resolvedCode,
          account,
          credits,
          type: 'deposit',
          notes: `TapTapUp ${verified.merchant_reference || token}`,
        },
        `taptapup_${token}`,
      );
    }

    return NextResponse.json({
      success: true,
      verified,
      amountUsd,
      creditsPerUsd: env.UAPI_CREDITS_PER_USD ?? 1,
      creditsLoaded: credits,
      transfer,
    });
  } catch (err) {
    return uapiErrorResponse(err);
  }
}
