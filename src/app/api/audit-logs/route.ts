import { NextResponse, type NextRequest } from 'next/server';
import { recordAuditLog } from '@/lib/audit-log';
import { clientIpFromRequest } from '@/lib/rate-limit';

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
    return NextResponse.json({ ok: false, error: 'action and entityType are required' }, { status: 400 });
  }

  await recordAuditLog({
    actorId: body.actorId ?? null,
    actorEmail: body.actorEmail ?? null,
    actorRole: body.actorRole ?? 'player',
    action: body.action,
    entityType: body.entityType,
    entityId: body.entityId ?? null,
    details: body.details ?? {},
    ipAddress: clientIpFromRequest(req),
  });

  return NextResponse.json({ ok: true });
}
