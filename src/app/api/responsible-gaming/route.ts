import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { createSupabaseServerClient } from '@/lib/supabase/server';

const limitsSchema = z.object({
  dailyPurchaseLimitUsd: z.number().min(0).max(100000).nullable().optional(),
  sessionTimeLimitMinutes: z.number().int().min(5).max(1440).nullable().optional(),
  selfExclusionUntil: z.string().datetime().nullable().optional(),
});

/**
 * GET /api/responsible-gaming -> Reads ONLY the authenticated player's limits.
 */
export async function GET() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ configured: false, limits: null });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { data, error } = await supabase
    .from('responsible_gaming_limits')
    .select('daily_purchase_limit_usd, session_time_limit_minutes, self_exclusion_until, updated_at')
    .eq('user_id', user.id)
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ configured: true, limits: data ?? null });
}

/**
 * PUT /api/responsible-gaming -> Updates ONLY the authenticated player's limits.
 */
export async function PUT(req: NextRequest) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ configured: false }, { status: 200 });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const parsed = limitsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid limits payload' }, { status: 400 });
  }

  const { data, error } = await supabase
    .from('responsible_gaming_limits')
    .upsert(
      {
        user_id: user.id,
        daily_purchase_limit_usd: parsed.data.dailyPurchaseLimitUsd ?? null,
        session_time_limit_minutes: parsed.data.sessionTimeLimitMinutes ?? null,
        self_exclusion_until: parsed.data.selfExclusionUntil ?? null,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id' },
    )
    .select('daily_purchase_limit_usd, session_time_limit_minutes, self_exclusion_until, updated_at')
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, limits: data });
}
