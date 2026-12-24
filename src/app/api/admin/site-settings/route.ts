import { NextResponse, type NextRequest } from 'next/server';
import { requirePermission } from '@/lib/admin-auth';
import { recordAuditLog } from '@/lib/audit-log';
import { clientIpFromRequest } from '@/lib/rate-limit';
import { getDynamicSiteSettings, saveDynamicSiteSettings } from '@/lib/site-settings-server';
import type { SiteSettings } from '@/lib/site-settings';

export async function GET() {
  const auth = await requirePermission('manage_settings');
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const settings = await getDynamicSiteSettings();
  return NextResponse.json({ ok: true, settings });
}

export async function PATCH(req: NextRequest) {
  const auth = await requirePermission('manage_settings');
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const body = (await req.json().catch(() => null)) as Partial<SiteSettings> | null;
  if (!body || typeof body !== 'object') {
    return NextResponse.json({ error: 'Invalid settings payload.' }, { status: 400 });
  }

  const saved = await saveDynamicSiteSettings(body);
  await recordAuditLog({
    actorId: auth.actorId,
    actorEmail: auth.actorEmail,
    actorRole: auth.role,
    action: 'site_settings_updated',
    entityType: 'settings',
    entityId: '1',
    details: { updatedKeys: Object.keys(body) },
    ipAddress: clientIpFromRequest(req),
  });
  return NextResponse.json({ ok: true, settings: saved });
}
