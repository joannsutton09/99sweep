import { NextResponse, type NextRequest } from 'next/server';
import {
  expectedToken,
  isValidPassword,
  MK_COOKIE,
  MK_COOKIE_MAX_AGE,
  MK_GATE_PATH,
  safeNext,
} from '@/lib/media-kit-auth';

export const dynamic = 'force-dynamic';

/** POST from the gate form: check the password, set the access cookie, go back. */
export async function POST(request: NextRequest) {
  const form = await request.formData();
  const password = String(form.get('password') ?? '');
  const next = safeNext(String(form.get('next') ?? ''));
  const origin = new URL(request.url).origin;

  if (!(await isValidPassword(password))) {
    const url = new URL(MK_GATE_PATH, origin);
    url.searchParams.set('next', next);
    url.searchParams.set('error', '1');
    return NextResponse.redirect(url, 303);
  }
  const token = (await expectedToken())!;
  const res = NextResponse.redirect(new URL(next, origin), 303);
  res.cookies.set(MK_COOKIE, token, {
    httpOnly: true,
    secure: true,
    sameSite: 'lax',
    path: '/',
    maxAge: MK_COOKIE_MAX_AGE,
  });
  res.headers.set('Cache-Control', 'no-store');
  return res;
}
