import { NextResponse, type NextRequest } from 'next/server';
import { requirePermission } from '@/lib/admin-auth';
import { getMaskedGatewayConfig, saveGatewayConfig } from '@/lib/gateway-config-server';
import { recordAuditLog } from '@/lib/audit-log';
import { clientIpFromRequest } from '@/lib/rate-limit';

export async function GET() {
  const ctx = await requirePermission('manage_settings');
  if (!ctx.ok) return NextResponse.json({ error: ctx.error }, { status: ctx.status });

  const config = await getMaskedGatewayConfig();
  return NextResponse.json({ ok: true, config });
}

export async function PATCH(req: NextRequest) {
  const ctx = await requirePermission('manage_settings');
  if (!ctx.ok) return NextResponse.json({ error: ctx.error }, { status: ctx.status });

  const body = (await req.json().catch(() => null)) as {
    baseUrl?: string;
    apiKey?: string;
    apiSecret?: string;
    origin?: string;
    requireSignature?: boolean;
    domainBindings?: Array<{
      domain: string;
      baseUrl: string;
      apiKey?: string;
      apiSecret?: string;
      requireSignature?: boolean;
    }>;
  } | null;

  if (!body || typeof body !== 'object') {
    return NextResponse.json({ ok: false, error: 'Invalid gateway configuration.' }, { status: 400 });
  }

  const saved = await saveGatewayConfig(body);
  await recordAuditLog({
    actorId: ctx.actorId,
    actorEmail: ctx.actorEmail,
    actorRole: ctx.role,
    action: 'gateway_config_updated',
    entityType: 'settings',
    entityId: 'gateway',
    details: {
      baseUrl: saved.baseUrl,
      hasApiKey: saved.hasApiKey,
      hasApiSecret: saved.hasApiSecret,
      bindingsCount: saved.domainBindings.length,
    },
    ipAddress: clientIpFromRequest(req),
  });

  return NextResponse.json({ ok: true, config: saved });
}
