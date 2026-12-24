import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { requirePermission } from '@/lib/admin-auth';

const patchRedeemSchema = z.object({
  redemptionId: z.string().uuid(),
  status: z.enum(['pending', 'approved', 'processing', 'completed', 'rejected']),
  reviewNotes: z.string().max(300).optional(),
});

export async function GET() {
  const ctx = await requirePermission('manage_redemptions');
  if (!ctx.ok) {
    return NextResponse.json({ error: ctx.error }, { status: ctx.status });
  }
  if (!ctx.admin) {
    return NextResponse.json({ mode: 'cookie', redemptions: [] });
  }

  const { data, error } = await ctx.admin
    .from('redemptions')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(200);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ mode: 'supabase', redemptions: data ?? [] });
}

export async function PATCH(req: NextRequest) {
  const ctx = await requirePermission('manage_redemptions');
  if (!ctx.ok) {
    return NextResponse.json({ error: ctx.error }, { status: ctx.status });
  }
  if (!ctx.admin) {
    return NextResponse.json({ ok: true, mode: 'cookie' });
  }

  const body = await req.json().catch(() => null);
  const parsed = patchRedeemSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid redemption update' }, { status: 400 });
  }

  const { admin } = ctx;
  const { redemptionId, status, reviewNotes } = parsed.data;

  const { data: existing } = await admin
    .from('redemptions')
    .select('*')
    .eq('id', redemptionId)
    .maybeSingle();

  if (!existing) {
    return NextResponse.json({ error: 'Redemption not found' }, { status: 404 });
  }

  const { error } = await admin
    .from('redemptions')
    .update({
      status,
      review_notes: reviewNotes ?? existing.review_notes,
      processed_at: status === 'completed' || status === 'rejected' ? new Date().toISOString() : null,
    })
    .eq('id', redemptionId);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  // Notify player via Facebook-style Bell Notification when status changes
  await admin.from('notifications').insert({
    user_id: existing.user_id,
    audience: 'player',
    title: `Withdrawal ${status.charAt(0).toUpperCase() + status.slice(1)}`,
    body: `Your withdrawal request of ${Number(existing.amount_sc).toFixed(2)} Credits (${existing.method}) is now ${status}.`,
    link: '/account',
  });

  // Refund SC if rejected from a non-rejected state
  if (status === 'rejected' && existing.status !== 'rejected') {
    const { data: wallet } = await admin
      .from('wallets')
      .select('id, sweeps_coins, sweeps_coins_redeemable')
      .eq('user_id', existing.user_id)
      .maybeSingle();

    if (wallet) {
      const nextSc = Number(wallet.sweeps_coins) + Number(existing.amount_sc);
      const nextRedeemable = Number(wallet.sweeps_coins_redeemable) + Number(existing.amount_sc);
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
          amount: Number(existing.amount_sc),
          balance_after: nextSc,
          reason: 'redemption_refund',
          reference_id: redemptionId,
        }),
      ]);
    }
  }

  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest) {
  const ctx = await requirePermission('manage_redemptions');
  if (!ctx.ok) return NextResponse.json({ error: ctx.error }, { status: ctx.status });
  if (!ctx.admin) return NextResponse.json({ ok: true, mode: 'cookie' });

  const body = (await req.json().catch(() => null)) as { id?: string } | null;
  const id = body?.id;
  if (!id) return NextResponse.json({ error: 'Redemption id is required' }, { status: 400 });

  const { error } = await ctx.admin.from('redemptions').delete().eq('id', id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
