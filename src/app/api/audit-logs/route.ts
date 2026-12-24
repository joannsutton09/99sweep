import { NextResponse, type NextRequest } from 'next/server';
import { recordAuditLog } from '@/lib/audit-log';
import { clientIpFromRequest } from '@/lib/rate-limit';
import { requireAdmin } from '@/lib/admin-auth';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => null)) as {
    actorId?: string;
    actorEmail?: string;
    actorRole?: 'player' | 'staff' | 'admin' | 'system';
    action?: string;
    entityType?: string;
    entityId?: string;
    details?: Record<string, unknown>;
  } | null;

  if (!body?.action || !body?.entityType) {
    return NextResponse.json(
      { ok: false, error: 'action and entityType are required' },
      { status: 400 },
    );
  }

  // Verify actual server session so callers cannot spoof admin/staff roles or other users
  let verifiedId: string | null = null;
  let verifiedEmail: string | null = null;
  let verifiedRole: 'player' | 'staff' | 'admin' | 'system' = 'player';

  const adminCtx = await requireAdmin();
  if (adminCtx.ok) {
    verifiedId = adminCtx.actorId;
    verifiedEmail = adminCtx.actorEmail;
    verifiedRole = adminCtx.role;
  } else {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
      }
      verifiedId = user.id;
      verifiedEmail = user.email ?? null;
      verifiedRole = 'player';
    } else if ((process.env.NODE_ENV as string) === 'production') {
      return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
    } else {
      // Local dev mode only
      verifiedId = body.actorId ?? null;
      verifiedEmail = body.actorEmail ?? null;
      verifiedRole = 'player';
    }
  }

  await recordAuditLog({
    actorId: verifiedId,
    actorEmail: verifiedEmail,
    actorRole: verifiedRole,
    action: body.action,
    entityType: body.entityType,
    entityId: body.entityId ?? null,
    details: body.details ?? {},
    ipAddress: clientIpFromRequest(req),
  });

  return NextResponse.json({ ok: true });
}
