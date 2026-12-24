import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { requirePermission } from '@/lib/admin-auth';

const patchGameAccountSchema = z.object({
  accountId: z.string().uuid(),
  status: z.enum(['pending', 'active', 'suspended', 'closed']).optional(),
  balanceSnapshot: z.number().finite().min(0).optional(),
  scoreSnapshot: z.number().finite().min(0).optional(),
  gamePassword: z.string().min(6).max(30).optional(),
});

export async function GET() {
  const ctx = await requirePermission('manage_game_accounts');
  if (!ctx.ok) {
    return NextResponse.json({ error: ctx.error }, { status: ctx.status });
  }
  if (!ctx.admin) {
    return NextResponse.json({ mode: 'cookie', accounts: [] });
  }

  const { data, error } = await ctx.admin
    .from('player_game_accounts')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(200);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ mode: 'supabase', accounts: data ?? [] });
}

export async function PATCH(req: NextRequest) {
  const ctx = await requirePermission('manage_game_accounts');
  if (!ctx.ok) {
    return NextResponse.json({ error: ctx.error }, { status: ctx.status });
  }
  if (!ctx.admin) {
    return NextResponse.json({ ok: true, mode: 'cookie' });
  }

  const body = await req.json().catch(() => null);
  const parsed = patchGameAccountSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid game account update' }, { status: 400 });
  }

  const { accountId, status, balanceSnapshot, scoreSnapshot, gamePassword } = parsed.data;
  const updates: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
    last_synced_at: new Date().toISOString(),
  };
  if (status !== undefined) updates.status = status;
  if (balanceSnapshot !== undefined) updates.balance_snapshot = balanceSnapshot;
  if (scoreSnapshot !== undefined) updates.score_snapshot = scoreSnapshot;
  if (gamePassword !== undefined) updates.game_password = gamePassword;

  const { error } = await ctx.admin
    .from('player_game_accounts')
    .update(updates)
    .eq('id', accountId);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest) {
  const ctx = await requirePermission('manage_game_accounts');
  if (!ctx.ok) return NextResponse.json({ error: ctx.error }, { status: ctx.status });
  if (!ctx.admin) return NextResponse.json({ ok: true, mode: 'cookie' });

  const body = (await req.json().catch(() => null)) as { id?: string } | null;
  const id = body?.id;
  if (!id) return NextResponse.json({ error: 'Game account id is required' }, { status: 400 });

  const { error } = await ctx.admin.from('player_game_accounts').delete().eq('id', id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
