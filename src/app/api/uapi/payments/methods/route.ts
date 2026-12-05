import { NextResponse } from 'next/server';
import { env } from '@/config/env';
import { isUapiConfigured, listUapiPaymentMethods } from '@/lib/uapi';
import { uapiErrorResponse } from '@/lib/uapi-route';

export async function GET() {
  const creditsPerUsd = env.UAPI_CREDITS_PER_USD ?? 1;

  if (!isUapiConfigured()) {
    return NextResponse.json({
      success: true,
      source: 'local_fallback',
      provider: 'taptapup',
      enabled: false,
      creditsPerUsd,
      methods: [],
    });
  }

  try {
    const res = await listUapiPaymentMethods();
    return NextResponse.json({
      ...res,
      creditsPerUsd,
    });
  } catch (err) {
    return uapiErrorResponse(err);
  }
}
