import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { getUapiDownloadCode, isUapiConfigured, SLUG_TO_UAPI_CODE } from '@/lib/uapi';
import { uapiErrorResponse } from '@/lib/uapi-route';

const schema = z.object({
  game_code: z.string().trim().min(1, 'game_code is required'),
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

  const gameCode =
    SLUG_TO_UAPI_CODE[parsed.data.game_code.toLowerCase()] ??
    parsed.data.game_code.toUpperCase();

  if (!isUapiConfigured()) {
    return NextResponse.json(
      { success: false, error: 'UAPI_NOT_CONFIGURED', message: 'Set UAPI_BASE_URL and UAPI_API_KEY in .env.local.' },
      { status: 503 },
    );
  }

  try {
    const res = await getUapiDownloadCode(gameCode);
    return NextResponse.json(res);
  } catch (err) {
    return uapiErrorResponse(err);
  }
}
