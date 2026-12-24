import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { requirePermission } from '@/lib/admin-auth';
import { COIN_PACKAGES } from '@/lib/wallet-ledger';

const planSchema = z.object({
  id: z.string().trim().min(2).max(40).optional(),
  name: z.string().trim().min(2).max(80),
  priceUsd: z.number().positive(),
  depositCredits: z.number().positive(),
  bonusCredits: z.number().min(0),
  badge: z.string().trim().max(30).nullable().optional(),
  isPopular: z.boolean().optional(),
  isActive: z.boolean().optional(),
});

export async function GET() {
  const ctx = await requirePermission('manage_plans');
  if (!ctx.ok) return NextResponse.json({ error: ctx.error }, { status: ctx.status });

  if (!ctx.admin) {
    return NextResponse.json({ mode: 'cookie', plans: COIN_PACKAGES });
  }

  const { data, error } = await ctx.admin
    .from('coin_packages')
    .select('*')
    .order('sort_order', { ascending: true });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({
    mode: 'supabase',
    plans: (data ?? []).map((p) => ({
      id: p.id,
      name: p.name,
      priceUsd: Number(p.price_usd),
      depositCredits: Number(p.deposit_credits ?? p.price_usd),
      bonusCredits: Number(p.bonus_credits ?? p.free_sweeps_coins ?? 0),
      badge: p.badge ?? null,
      isPopular: Boolean(p.is_popular),
      isActive: Boolean(p.is_active),
    })),
  });
}

export async function POST(req: NextRequest) {
  const ctx = await requirePermission('manage_plans');
  if (!ctx.ok) return NextResponse.json({ error: ctx.error }, { status: ctx.status });
  if (!ctx.admin) {
    return NextResponse.json({ ok: false, error: 'Connect Supabase to save plans.' }, { status: 503 });
  }

  const body = await req.json().catch(() => null);
  const parsed = planSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message || 'Invalid plan details.' },
      { status: 400 },
    );
  }

  const p = parsed.data;
  const id = p.id || `pkg_${Date.now().toString(36)}`;

  const { error } = await ctx.admin.from('coin_packages').upsert(
    {
      id,
      name: p.name,
      price_usd: p.priceUsd,
      gold_coins: p.depositCredits,
      free_sweeps_coins: p.bonusCredits,
      deposit_credits: p.depositCredits,
      bonus_credits: p.bonusCredits,
      badge: p.badge || null,
      is_popular: p.isPopular ?? false,
      is_active: p.isActive ?? true,
    },
    { onConflict: 'id' },
  );

  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true, id });
}

export async function PATCH(req: NextRequest) {
  const ctx = await requirePermission('manage_plans');
  if (!ctx.ok) return NextResponse.json({ error: ctx.error }, { status: ctx.status });
  if (!ctx.admin) return NextResponse.json({ ok: true });

  const body = (await req.json().catch(() => null)) as {
    id?: string;
    name?: string;
    priceUsd?: number;
    depositCredits?: number;
    bonusCredits?: number;
    badge?: string | null;
    isActive?: boolean;
  } | null;
  const id = typeof body?.id === 'string' ? body.id : '';
  if (!id) {
    return NextResponse.json({ ok: false, error: 'Invalid plan update' }, { status: 400 });
  }

  const updates: Record<string, unknown> = {};
  if (typeof body?.isActive === 'boolean') updates.is_active = body.isActive;
  if (typeof body?.name === 'string' && body.name.trim()) updates.name = body.name.trim();
  if (typeof body?.priceUsd === 'number') updates.price_usd = body.priceUsd;
  if (typeof body?.depositCredits === 'number') updates.deposit_credits = body.depositCredits;
  if (typeof body?.bonusCredits === 'number') updates.bonus_credits = body.bonusCredits;
  if (body?.badge !== undefined) updates.badge = body.badge || null;

  const { error } = await ctx.admin.from('coin_packages').update(updates).eq('id', id);

  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest) {
  const ctx = await requirePermission('manage_plans');
  if (!ctx.ok) return NextResponse.json({ error: ctx.error }, { status: ctx.status });
  if (!ctx.admin) return NextResponse.json({ ok: true });

  const body = (await req.json().catch(() => null)) as { id?: string } | null;
  const id = body?.id;
  if (!id) return NextResponse.json({ ok: false, error: 'Plan id is required' }, { status: 400 });

  const { error } = await ctx.admin.from('coin_packages').delete().eq('id', id);
  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
