import { NextResponse } from 'next/server';
import { requirePermission } from '@/lib/admin-auth';

export async function GET() {
  const ctx = await requirePermission('view_overview');
  if (!ctx.ok) {
    return NextResponse.json({ error: ctx.error }, { status: ctx.status });
  }

  if (!ctx.admin) {
    return NextResponse.json({
      mode: 'cookie',
      actorEmail: ctx.actorEmail,
      role: ctx.role,
      permissions: ctx.permissions,
      stats: {
        totalPlayers: 0,
        totalGameAccounts: 0,
        totalDepositsUsd: 0,
        pendingRedemptions: 0,
        pendingAffiliates: 0,
        openSupportTickets: 0,
        totalReferrals: 0,
        totalSpins: 0,
      },
      recentLedger: [],
    });
  }

  const { admin } = ctx;
  const [
    playersCount,
    gameAccountsCount,
    txRes,
    pendingRedeemCount,
    pendingAffCount,
    openTicketsCount,
    referralsCount,
    spinsCount,
    recentLedgerRes,
  ] = await Promise.all([
    admin.from('profiles').select('id', { count: 'exact', head: true }),
    admin.from('player_game_accounts').select('id', { count: 'exact', head: true }),
    admin.from('payment_transactions').select('amount_usd, status'),
    admin
      .from('redemptions')
      .select('id', { count: 'exact', head: true })
      .in('status', ['pending', 'approved', 'processing']),
    admin
      .from('affiliate_leads')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'pending'),
    admin
      .from('support_tickets')
      .select('id', { count: 'exact', head: true })
      .in('status', ['open', 'in_progress']),
    admin.from('referrals').select('id', { count: 'exact', head: true }),
    admin.from('daily_spins').select('id', { count: 'exact', head: true }),
    admin
      .from('ledger_entries')
      .select('id, wallet_id, currency, amount, balance_after, reason, reference_id, created_at')
      .order('created_at', { ascending: false })
      .limit(25),
  ]);

  const totalDepositsUsd = (txRes.data ?? [])
    .filter((t) => t.status === 'completed')
    .reduce((sum, t) => sum + Number(t.amount_usd ?? 0), 0);

  return NextResponse.json({
    mode: 'supabase',
    actorEmail: ctx.actorEmail,
    role: ctx.role,
    permissions: ctx.permissions,
    stats: {
      totalPlayers: playersCount.count ?? 0,
      totalGameAccounts: gameAccountsCount.count ?? 0,
      totalDepositsUsd: Number(totalDepositsUsd.toFixed(2)),
      pendingRedemptions: pendingRedeemCount.count ?? 0,
      pendingAffiliates: pendingAffCount.count ?? 0,
      openSupportTickets: openTicketsCount.count ?? 0,
      totalReferrals: referralsCount.count ?? 0,
      totalSpins: spinsCount.count ?? 0,
    },
    recentLedger: recentLedgerRes.data ?? [],
  });
}
