import { NextResponse } from 'next/server';
import { isUapiConfigured, listUapiPaymentMethods } from '@/lib/uapi';
import { uapiErrorResponse } from '@/lib/uapi-route';

export async function GET() {
  if (!isUapiConfigured()) {
    return NextResponse.json({
      success: true,
      source: 'local_fallback',
      provider: 'taptapup',
      enabled: false,
      methods: [],
    });
  }

  try {
    const res = await listUapiPaymentMethods();
    return NextResponse.json(res);
  } catch (err) {
    return uapiErrorResponse(err);
  }
}
