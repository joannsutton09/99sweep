import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { requirePermission } from '@/lib/admin-auth';

const patchPlayerSchema = z.discriminatedUnion('action', [
  z.object({
    action: z.literal('set_role'),
    userId: z.string().uuid(),
    role: z.enum(['player', 'staff', 'admin']),
  }),
  z.object({
    action: z.literal('adjust_wallet'),
    userId: z.string().uuid(),
    currency: z.enum(['GC', 'SC']),
    amount: z.number().finite().refine((v) => v !== 0, 'Amount cannot be zero'),
    note: z.string().max(120).optional(),
  }),
]);

export async function GET() {
  const ctx = await requirePermission('manage_players');
  if (!ctx.ok) {
    return NextResponse.json({ error: ctx.error }, { status: ctx.status });
  }
  if (!ctx.admin) {
    return NextResponse.json({ mode: 'cookie', players: [] });
  }

  const { admin } = ctx;
  const [profilesRes, walletsRes] = await Promise.all([
    admin
      .from('profiles')
      .select('id, full_name, date_of_birth, state_code, referral_code, referred_by_code, role, created_at')
      .order('created_at', { ascending: false })
      .limit(200),
    admin
      .from('wallets')
      .select('id, user_id, gold_coins, sweeps_coins, sweeps_coins_unplayed, sweeps_coins_redeemable'),
  ]);

  if (profilesRes.error) {
    return NextResponse.json({ error: profilesRes.error.message }, { status: 500 });
  }

  const walletByUser = new Map((walletsRes.data ?? []).map((w) => [w.user_id, w]));

  const players = (profilesRes.data ?? []).map((p) => {
    const w = walletByUser.get(p.id);
    return {
      ...p,
      wallet: w
        ? {
            id: w.id,
            gold_coins: Number(w.gold_coins),
            sweeps_coins: Number(w.sweeps_coins),
            sweeps_coins_unplayed: Number(w.sweeps_coins_unplayed),
            sweeps_coins_redeemable: Number(w.sweeps_coins_redeemable),
          }
        : null,
    };
  });

  return NextResponse.json({ mode: 'supabase', players });
}

export async function PATCH(req: NextRequest) {
  const ctx = await requirePermission('manage_players');
  if (!ctx.ok) {
    return NextResponse.json({ error: ctx.error }, { status: ctx.status });
  }
  if (!ctx.admin) {
    return NextResponse.json({ ok: true, mode: 'cookie' });
  }

  const body = await req.json().catch(() => null);
  const parsed = patchPlayerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid payload' }, { status: 400 });
  }

  const { admin } = ctx;
  const payload = parsed.data;

  if (payload.action === 'set_role') {
    const { error } = await admin
      .from('profiles')
      .update({ role: payload.role, updated_at: new Date().toISOString() })
      .eq('id', payload.userId);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true });
  }

  // adjust_wallet
  const { data: wallet } = await admin
    .from('wallets')
    .select('id, gold_coins, sweeps_coins, sweeps_coins_redeemable')
    .eq('user_id', payload.userId)
    .maybeSingle();

  if (!wallet) {
    return NextResponse.json({ error: 'Player wallet not found' }, { status: 404 });
  }

  if (payload.currency === 'GC') {
    const nextGc = Math.max(0, Number((Number(wallet.gold_coins) + payload.amount).toFixed(2)));
    await Promise.all([
      admin.from('wallets').update({ gold_coins: nextGc, updated_at: new Date().toISOString() }).eq('id', wallet.id),
      admin.from('ledger_entries').insert({
        wallet_id: wallet.id,
        currency: 'GC',
        amount: payload.amount,
        balance_after: nextGc,
        reason: 'admin_adjustment',
        reference_id: payload.note || ctx.actorEmail,
      }),
    ]);
    return NextResponse.json({ ok: true, gold_coins: nextGc });
  }

  const nextSc = Math.max(0, Number((Number(wallet.sweeps_coins) + payload.amount).toFixed(2)));
  const nextRedeemable = Math.max(
    0,
    Number((Number(wallet.sweeps_coins_redeemable) + payload.amount).toFixed(2)),
  );
  await Promise.all([
    admin
      .from('wallets')
      .update({
        sweeps_coins: nextSc,
        sweeps_coins_redeemable: nextRedeemable,
        updated_at: new Date().toISOString(),
      })
      .eq('id', wallet.id),
    admin.from('ledger_entries').insert({
      wallet_id: wallet.id,
      currency: 'SC',
      amount: payload.amount,
      balance_after: nextSc,
      reason: 'admin_adjustment',
      reference_id: payload.note || ctx.actorEmail,
    }),
  ]);
  return NextResponse.json({ ok: true, sweeps_coins: nextSc });
}

export async function DELETE(req: NextRequest) {
  const ctx = await requirePermission('manage_players');
  if (!ctx.ok) return NextResponse.json({ error: ctx.error }, { status: ctx.status });
  if (!ctx.admin) return NextResponse.json({ ok: true, mode: 'cookie' });

  const body = (await req.json().catch(() => null)) as { id?: string } | null;
  const id = body?.id;
  if (!id) return NextResponse.json({ error: 'Player id is required' }, { status: 400 });

  const { error } = await ctx.admin.auth.admin.deleteUser(id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
