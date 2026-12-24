import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { requirePermission } from '@/lib/admin-auth';

const patchAffiliateSchema = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('lead'),
    id: z.string().uuid(),
    status: z.enum(['pending', 'reviewed', 'contacted', 'approved', 'rejected']),
  }),
  z.object({
    kind: z.literal('referral'),
    id: z.string().uuid(),
    status: z.enum(['pending_deposit', 'rewarded', 'blocked_fraud']),
  }),
]);

export async function GET() {
  const ctx = await requirePermission('manage_affiliates');
  if (!ctx.ok) {
    return NextResponse.json({ error: ctx.error }, { status: ctx.status });
  }
  if (!ctx.admin) {
    return NextResponse.json({ mode: 'cookie', leads: [], referrals: [] });
  }

  const [leadsRes, refRes] = await Promise.all([
    ctx.admin.from('affiliate_leads').select('*').order('created_at', { ascending: false }).limit(200),
    ctx.admin.from('referrals').select('*').order('created_at', { ascending: false }).limit(200),
  ]);

  if (leadsRes.error) return NextResponse.json({ error: leadsRes.error.message }, { status: 500 });
  return NextResponse.json({
    mode: 'supabase',
    leads: leadsRes.data ?? [],
    referrals: refRes.data ?? [],
  });
}

export async function PATCH(req: NextRequest) {
  const ctx = await requirePermission('manage_affiliates');
  if (!ctx.ok) {
    return NextResponse.json({ error: ctx.error }, { status: ctx.status });
  }
  if (!ctx.admin) {
    return NextResponse.json({ ok: true, mode: 'cookie' });
  }

  const body = await req.json().catch(() => null);
  const parsed = patchAffiliateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid affiliate/referral update' }, { status: 400 });
  }

  const { admin } = ctx;
  const payload = parsed.data;

  if (payload.kind === 'lead') {
    const { error } = await admin
      .from('affiliate_leads')
      .update({ status: payload.status })
      .eq('id', payload.id);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true });
  }

  const { error } = await admin
    .from('referrals')
    .update({ status: payload.status })
    .eq('id', payload.id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest) {
  const ctx = await requirePermission('manage_affiliates');
  if (!ctx.ok) return NextResponse.json({ error: ctx.error }, { status: ctx.status });
  if (!ctx.admin) return NextResponse.json({ ok: true, mode: 'cookie' });

  const body = (await req.json().catch(() => null)) as { kind?: 'lead' | 'referral'; id?: string } | null;
  if (!body?.id || !body?.kind) {
    return NextResponse.json({ error: 'kind and id are required' }, { status: 400 });
  }

  const table = body.kind === 'lead' ? 'affiliate_leads' : 'referrals';
  const { error } = await ctx.admin.from(table).delete().eq('id', body.id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
