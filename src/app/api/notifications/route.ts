import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { requireAdmin } from '@/lib/admin-auth';

const patchSchema = z.object({
  audience: z.enum(['player', 'admin']),
  notificationId: z.string().uuid().optional(),
  markAll: z.boolean().optional(),
});

/**
 * GET /api/notifications?audience=player|admin -> Returns notifications + unreadCount.
 */
export async function GET(req: NextRequest) {
  const audience = req.nextUrl.searchParams.get('audience') === 'admin' ? 'admin' : 'player';
  const supabase = await createSupabaseServerClient();
  const admin = createSupabaseAdminClient();

  if (!supabase || !admin) {
    return NextResponse.json({ configured: false, notifications: [], unreadCount: 0 });
  }

  if (audience === 'admin') {
    const ctx = await requireAdmin();
    if (!ctx.ok) {
      return NextResponse.json({ error: ctx.error }, { status: ctx.status });
    }
    const { data } = await admin
      .from('notifications')
      .select('id, title, body, link, is_read, created_at')
      .eq('audience', 'admin')
      .order('created_at', { ascending: false })
      .limit(30);

    const list = data ?? [];
    return NextResponse.json({
      configured: true,
      notifications: list,
      unreadCount: list.filter((n) => !n.is_read).length,
    });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ configured: true, notifications: [], unreadCount: 0 });
  }

  const { data } = await supabase
    .from('notifications')
    .select('id, title, body, link, is_read, created_at')
    .eq('audience', 'player')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(30);

  const list = data ?? [];
  return NextResponse.json({
    configured: true,
    notifications: list,
    unreadCount: list.filter((n) => !n.is_read).length,
  });
}

/**
 * PATCH /api/notifications -> Marks one notification (auto-read on click) or all notifications read.
 */
export async function PATCH(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid notification request' }, { status: 400 });
  }

  const supabase = await createSupabaseServerClient();
  const admin = createSupabaseAdminClient();
  if (!supabase || !admin) {
    return NextResponse.json({ ok: true, configured: false });
  }

  const { audience, notificationId, markAll } = parsed.data;

  if (audience === 'admin') {
    const ctx = await requireAdmin();
    if (!ctx.ok) return NextResponse.json({ error: ctx.error }, { status: ctx.status });
    let q = admin.from('notifications').update({ is_read: true }).eq('audience', 'admin');
    if (notificationId && !markAll) q = q.eq('id', notificationId);
    await q;
    return NextResponse.json({ ok: true });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  let q = supabase
    .from('notifications')
    .update({ is_read: true })
    .eq('audience', 'player')
    .eq('user_id', user.id);
  if (notificationId && !markAll) q = q.eq('id', notificationId);
  await q;
  return NextResponse.json({ ok: true });
}
