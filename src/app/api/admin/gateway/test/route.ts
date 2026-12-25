import { NextResponse, type NextRequest } from 'next/server';
import { requirePermission } from '@/lib/admin-auth';
import {
  getGatewayDiscovery,
  isUApiConfiguredAsync,
  listUApiGames,
  listUApiPaymentMethods,
  pingGateway,
} from '@/lib/uapi-client';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';

export async function POST(req: NextRequest) {
  const ctx = await requirePermission('manage_settings');
  if (!ctx.ok) return NextResponse.json({ error: ctx.error }, { status: ctx.status });

  const body = (await req.json().catch(() => null)) as { domainOrigin?: string } | null;
  const targetOrigin = body?.domainOrigin?.trim() || req.nextUrl.origin;

  if (!(await isUApiConfiguredAsync(targetOrigin))) {
    return NextResponse.json({
      ok: false,
      status: 'error',
      message: 'Gateway API URL and API Key must be saved before testing the connection.',
    });
  }

  const started = Date.now();
  const [pingRes, discRes, gamesRes, methodsRes] = await Promise.all([
    pingGateway(targetOrigin),
    getGatewayDiscovery(targetOrigin),
    listUApiGames(targetOrigin),
    listUApiPaymentMethods(targetOrigin),
  ]);
  const latencyMs = Date.now() - started;

  if (!pingRes.ok) {
    return NextResponse.json({
      ok: false,
      status: 'error',
      latencyMs,
      message:
        pingRes.error ||
        'Connection failed. Please verify the API URL, API Key, API Secret, and registered Origin domain.',
    });
  }

  const games = gamesRes.ok && Array.isArray(gamesRes.data?.data) ? gamesRes.data.data : [];
  const methods =
    methodsRes.ok && Array.isArray(methodsRes.data?.methods) ? methodsRes.data.methods : [];

  // Sync active games into Supabase games table when connected
  let syncedGames = 0;
  const admin = createSupabaseAdminClient();
  if (admin && games.length > 0) {
    for (const g of games) {
      const slug = g.code.toLowerCase().replace(/_/g, '-');
      const { error } = await admin
        .from('games')
        .update({
          status: g.status?.toLowerCase() === 'active' ? 'published' : 'draft',
          updated_at: new Date().toISOString(),
        })
        .eq('slug', slug);
      if (!error) syncedGames += 1;
    }
  }

  const hasWarning = !gamesRes.ok || !methodsRes.ok || !discRes.ok;

  return NextResponse.json({
    ok: true,
    status: hasWarning ? 'warning' : 'connected',
    latencyMs,
    gamesCount: games.length,
    syncedGames,
    paymentMethodsCount: methods.length,
    games: games.map((g) => ({
      code: g.code,
      name: g.name,
      status: g.status,
      minTransfer: g.credits?.min_transfer ?? 1,
      maxTransfer: g.credits?.max_transfer ?? 100000,
    })),
    paymentMethods: methods.map((m) => ({ code: m.code, label: m.label })),
    message: hasWarning
      ? `Connected (${latencyMs}ms), but some endpoints returned warnings. Active games: ${games.length}, Payment methods: ${methods.length}.`
      : `Connected successfully (${latencyMs}ms). Fetched ${games.length} active games and ${methods.length} payment methods.`,
  });
}
