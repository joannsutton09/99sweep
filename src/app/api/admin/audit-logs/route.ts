import { NextResponse, type NextRequest } from 'next/server';
import { requirePermission } from '@/lib/admin-auth';
import { getAuditLogs } from '@/lib/audit-log';

export async function GET(req: NextRequest) {
  const ctx = await requirePermission('view_audit_logs');
  if (!ctx.ok) {
    return NextResponse.json({ error: ctx.error }, { status: ctx.status });
  }

  const sp = req.nextUrl.searchParams;
  const result = await getAuditLogs({
    role: sp.get('role') ?? undefined,
    entityType: sp.get('entityType') ?? undefined,
    action: sp.get('action') ?? undefined,
    search: sp.get('search') ?? undefined,
    dateFrom: sp.get('dateFrom') ?? undefined,
    dateTo: sp.get('dateTo') ?? undefined,
    page: Number(sp.get('page') ?? '1'),
    perPage: Number(sp.get('perPage') ?? '20'),
  });

  return NextResponse.json({ ok: true, ...result });
}
