import { NextResponse, type NextRequest } from 'next/server';
import { requirePermission } from '@/lib/admin-auth';
import {
  getAgentPanelUrl,
  getClientBalance,
  getGatewayDiscovery,
  getLiveGameAccountBalance,
  getUApiAccountTransactions,
  getUApiGameRecords,
  getUApiJackpotRecords,
  getUApiTradeRecords,
  getUApiWalletBalance,
  isUApiConfigured,
  kickUApiPlayer,
  listUApiGames,
  pingGateway,
  resetUApiAccountPassword,
  setUApiAccountStatus,
} from '@/lib/uapi-client';

export async function GET() {
  const ctx = await requirePermission('view_overview');
  if (!ctx.ok) return NextResponse.json({ error: ctx.error }, { status: ctx.status });

  if (!isUApiConfigured()) {
    return NextResponse.json({ configured: false });
  }

  const [ping, discovery, clientBal, walletBal, games] = await Promise.all([
    pingGateway(),
    getGatewayDiscovery(),
    getClientBalance(),
    getUApiWalletBalance(),
    listUApiGames(),
  ]);

  return NextResponse.json({
    configured: true,
    ping: ping.data,
    discovery: discovery.data,
    clientBalance: clientBal.data,
    walletBalance: walletBal.data,
    games: games.data,
  });
}

export async function POST(req: NextRequest) {
  const ctx = await requirePermission('manage_game_accounts');
  if (!ctx.ok) return NextResponse.json({ error: ctx.error }, { status: ctx.status });

  if (!isUApiConfigured()) {
    return NextResponse.json({ ok: false, error: 'UApi is not configured.' }, { status: 503 });
  }

  const body = (await req.json().catch(() => null)) as {
    action?: string;
    account?: string;
    gameCode?: string;
    newPassword?: string;
    status?: 'active' | 'frozen';
    reason?: string;
  } | null;

  const action = body?.action;
  const account = body?.account?.trim();
  if (!action) {
    return NextResponse.json({ ok: false, error: 'action is required.' }, { status: 400 });
  }

  if (action === 'agent_panel' && body?.gameCode) {
    const r = await getAgentPanelUrl(body.gameCode);
    return NextResponse.json({ ok: r.ok, data: r.data, error: r.error }, { status: r.status });
  }

  if (!account) {
    return NextResponse.json({ ok: false, error: 'account is required.' }, { status: 400 });
  }

  switch (action) {
    case 'kick': {
      const r = await kickUApiPlayer(account);
      return NextResponse.json({ ok: r.ok, data: r.data, error: r.error }, { status: r.status });
    }
    case 'reset_password': {
      const r = await resetUApiAccountPassword(account, body?.newPassword, body?.gameCode);
      return NextResponse.json({ ok: r.ok, data: r.data, error: r.error }, { status: r.status });
    }
    case 'set_status': {
      const r = await setUApiAccountStatus(account, body?.status ?? 'active', body?.reason);
      return NextResponse.json({ ok: r.ok, data: r.data, error: r.error }, { status: r.status });
    }
    case 'sync_balance': {
      const r = await getLiveGameAccountBalance(account, body?.gameCode);
      return NextResponse.json({ ok: r.ok, data: r.data, error: r.error }, { status: r.status });
    }
    case 'game_records': {
      const r = await getUApiGameRecords(account);
      return NextResponse.json({ ok: r.ok, data: r.data, error: r.error }, { status: r.status });
    }
    case 'trade_records': {
      const r = await getUApiTradeRecords(account);
      return NextResponse.json({ ok: r.ok, data: r.data, error: r.error }, { status: r.status });
    }
    case 'jp_records': {
      const r = await getUApiJackpotRecords(account);
      return NextResponse.json({ ok: r.ok, data: r.data, error: r.error }, { status: r.status });
    }
    case 'account_transactions': {
      const r = await getUApiAccountTransactions(account);
      return NextResponse.json({ ok: r.ok, data: r.data, error: r.error }, { status: r.status });
    }
    default:
      return NextResponse.json({ ok: false, error: 'Unsupported UApi action.' }, { status: 400 });
  }
}
