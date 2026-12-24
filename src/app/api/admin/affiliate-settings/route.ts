import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { requirePermission } from '@/lib/admin-auth';
import { getDynamicSiteSettings, saveDynamicSiteSettings } from '@/lib/site-settings-server';
import { createSupabaseServerClient } from '@/lib/supabase/server';

const DEFAULT_SETTINGS = {
  referrerBonus: 10,
  referredBonus: 10,
  minDeposit: 10,
  maxDeposit: 500,
  validDays: 14,
};

const patchSchema = z.object({
  referrerBonus: z.number().min(0).max(1000),
  referredBonus: z.number().min(0).max(1000),
  minDeposit: z.number().min(1).max(1000),
  maxDeposit: z.number().min(1).max(100000),
  validDays: z.number().int().min(1).max(365),
});

export async function GET() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    const s = await getDynamicSiteSettings();
    return NextResponse.json({
      configured: false,
      settings: {
        referrerBonus: s.referrerBonus,
        referredBonus: s.referredBonus,
        minDeposit: s.affiliateMinDeposit,
        maxDeposit: s.affiliateMaxDeposit,
        validDays: s.affiliateValidDays,
      },
    });
  }

  const { data } = await supabase
    .from('affiliate_settings')
    .select('referrer_bonus, referred_bonus, min_deposit, max_deposit, valid_days')
    .eq('id', 1)
    .maybeSingle();

  if (!data) {
    return NextResponse.json({ configured: true, settings: DEFAULT_SETTINGS });
  }

  return NextResponse.json({
    configured: true,
    settings: {
      referrerBonus: Number(data.referrer_bonus),
      referredBonus: Number(data.referred_bonus),
      minDeposit: Number(data.min_deposit),
      maxDeposit: Number(data.max_deposit),
      validDays: Number(data.valid_days),
    },
  });
}

export async function PATCH(req: NextRequest) {
  const ctx = await requirePermission('manage_affiliates');
  if (!ctx.ok) return NextResponse.json({ error: ctx.error }, { status: ctx.status });

  const body = await req.json().catch(() => null);
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message || 'Invalid affiliate settings.' },
      { status: 400 },
    );
  }

  await saveDynamicSiteSettings({
    referrerBonus: parsed.data.referrerBonus,
    referredBonus: parsed.data.referredBonus,
    affiliateMinDeposit: parsed.data.minDeposit,
    affiliateMaxDeposit: parsed.data.maxDeposit,
    affiliateValidDays: parsed.data.validDays,
  });

  if (!ctx.admin) return NextResponse.json({ ok: true, mode: 'local' });

  const s = parsed.data;
  if (s.maxDeposit < s.minDeposit) {
    return NextResponse.json(
      { ok: false, error: 'Max deposit must be greater than or equal to min deposit.' },
      { status: 400 },
    );
  }

  const { error } = await ctx.admin.from('affiliate_settings').upsert(
    {
      id: 1,
      referrer_bonus: s.referrerBonus,
      referred_bonus: s.referredBonus,
      min_deposit: s.minDeposit,
      max_deposit: s.maxDeposit,
      valid_days: s.validDays,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'id' },
  );

  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
