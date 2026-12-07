import { NextResponse, type NextRequest } from 'next/server';
import { getUapiPaymentStatus, isUapiConfigured } from '@/lib/uapi';
import { uapiErrorResponse } from '@/lib/uapi-route';
import { requirePlayerAuth, unauthorizedResponse } from '@/lib/auth-guard';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ token: string }> },
) {
  const playerAuth = await requirePlayerAuth();
  if (!playerAuth) return unauthorizedResponse();

  const { token } = await context.params;
  if (!token) {
    return NextResponse.json({ success: false, error: 'invalid_request' }, { status: 422 });
  }

  if (!isUapiConfigured()) {
    return NextResponse.json(
      { success: false, error: 'UAPI_NOT_CONFIGURED', message: 'Set UAPI_BASE_URL and UAPI_API_KEY in .env.local.' },
      { status: 503 },
    );
  }

  try {
    const res = await getUapiPaymentStatus(token);
    return NextResponse.json(res);
  } catch (err) {
    return uapiErrorResponse(err);
  }
}
