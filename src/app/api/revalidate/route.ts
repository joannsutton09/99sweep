import { NextResponse, type NextRequest } from 'next/server';
import { revalidatePath, revalidateTag } from 'next/cache';

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => ({}))) as {
    tag?: string;
    path?: string;
    secret?: string;
  };

  const expectedSecret = process.env.REVALIDATE_SECRET;
  if (expectedSecret && body.secret !== expectedSecret) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  if (body.tag) {
    revalidateTag(body.tag, 'max');
  } else {
    revalidateTag('uapi-games', 'max');
    revalidateTag('uapi-payments', 'max');
  }

  if (body.path) {
    revalidatePath(body.path);
  } else {
    revalidatePath('/');
    revalidatePath('/games');
  }

  return NextResponse.json({
    ok: true,
    revalidatedAt: new Date().toISOString(),
  });
}
