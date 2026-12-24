import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import {
  ADMIN_COOKIE,
  ADMIN_COOKIE_MAX_AGE,
  getExpectedAdminCredentials,
  signAdminToken,
} from '@/lib/admin-auth';
import { checkRateLimit, clientIpFromRequest } from '@/lib/rate-limit';
import { recordAuditLog } from '@/lib/audit-log';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';

const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email'),
  password: z.string().min(6, 'Password is required'),
});

export async function POST(req: NextRequest) {
  const ip = clientIpFromRequest(req);
  const rl = checkRateLimit(`admin_login:${ip}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { ok: false, error: `Too many attempts. Try again in ${rl.retryAfterSeconds}s.` },
      { status: 429 },
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message || 'Invalid credentials.' },
      { status: 400 },
    );
  }

  const email = parsed.data.email.toLowerCase();
  const password = parsed.data.password;

  // 1. Check configured Admin Console credentials
  const expected = getExpectedAdminCredentials();
  if (expected && email === expected.username && password === expected.password) {
    const token = signAdminToken(email);
    await recordAuditLog({
      actorId: 'admin_console',
      actorEmail: email,
      actorRole: 'admin',
      action: 'admin_login',
      entityType: 'auth',
      ipAddress: ip,
    });
    const res = NextResponse.json({ ok: true, email });
    res.cookies.set(ADMIN_COOKIE, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: ADMIN_COOKIE_MAX_AGE,
    });
    return res;
  }

  // 2. Also allow Supabase staff/admin accounts
  const supabase = await createSupabaseServerClient();
  const admin = createSupabaseAdminClient();
  if (supabase && admin) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (!error && data.user) {
      const { data: profile } = await admin
        .from('profiles')
        .select('role')
        .eq('id', data.user.id)
        .maybeSingle();

      if (profile?.role === 'admin' || profile?.role === 'staff') {
        await recordAuditLog({
          actorId: data.user.id,
          actorEmail: email,
          actorRole: profile.role,
          action: 'staff_login',
          entityType: 'auth',
          ipAddress: ip,
        });
        // Supabase SSR cookies already hold the staff/admin session; clear any stale root ADMIN_COOKIE
        // so requireAdmin() always reads live role & permissions from profiles.
        const res = NextResponse.json({ ok: true, email, role: profile.role });
        res.cookies.delete(ADMIN_COOKIE);
        return res;
      }

      // Regular player tried to sign into the Operations Console
      await supabase.auth.signOut();
      return NextResponse.json(
        {
          ok: false,
          error: 'Player accounts cannot access the Operations Console. Please sign in at /login.',
        },
        { status: 403 },
      );
    }
  }

  return NextResponse.json({ ok: false, error: 'Invalid admin or staff credentials.' }, { status: 401 });
}

export async function DELETE() {
  const supabase = await createSupabaseServerClient();
  if (supabase) {
    await supabase.auth.signOut().catch(() => {});
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(ADMIN_COOKIE);
  return res;
}
