import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';

const registerRefSchema = z.object({
  referralCode: z
    .string()
    .trim()
    .regex(/^[A-Za-z0-9]{7}$/, 'Referral code must be 7 alphanumeric characters'),
});

/** Canonicalize email to catch +tag and Gmail dot-alias self-referral fraud. */
function canonicalEmail(email: string): string {
  const [localRaw, domainRaw] = email.toLowerCase().trim().split('@');
  if (!localRaw || !domainRaw) return email.toLowerCase().trim();
  const baseLocal = localRaw.split('+')[0];
  if (domainRaw === 'gmail.com' || domainRaw === 'googlemail.com') {
    return `${baseLocal.replace(/\./g, '')}@gmail.com`;
  }
  return `${baseLocal}@${domainRaw}`;
}

/**
 * GET /api/referrals?page=1&perPage=10 -> Returns logged-in player's 7-char code, URL,
 * and paginated referral history (only showing rewards for referrals who deposited).
 */
export async function GET(req: NextRequest) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ configured: false, items: [], total: 0 });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const page = Math.max(1, Number(req.nextUrl.searchParams.get('page') || '1') || 1);
  const rawPerPage = Number(req.nextUrl.searchParams.get('perPage') || '10') || 10;
  const perPage = [5, 10, 20, 50].includes(rawPerPage) ? rawPerPage : 10;
  const from = (page - 1) * perPage;
  const to = from + perPage - 1;

  const { data: profile } = await supabase
    .from('profiles')
    .select('referral_code')
    .eq('id', user.id)
    .maybeSingle();

  const referralCode =
    profile?.referral_code || user.id.replace(/-/g, '').slice(0, 7).toUpperCase();

  const { data, count, error } = await supabase
    .from('referrals')
    .select(
      'id, referred_email, deposit_made, qualifying_deposit_usd, reward_amount, status, created_at, rewarded_at',
      { count: 'exact' },
    )
    .eq('referrer_id', user.id)
    .order('created_at', { ascending: false })
    .range(from, to);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const total = count ?? 0;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://99sweepstakes.com';

  return NextResponse.json({
    configured: true,
    referralCode,
    referralUrl: `${siteUrl.replace(/\/+$/, '')}/signup?ref=${referralCode}`,
    items: (data ?? []).map((r) => ({
      id: r.id,
      email: r.referred_email,
      depositMade: r.deposit_made,
      qualifyingDepositUsd: Number(r.qualifying_deposit_usd),
      rewardAmount: r.deposit_made ? Number(r.reward_amount) : 0,
      status: r.status,
      createdAt: r.created_at,
      rewardedAt: r.rewarded_at,
    })),
    page,
    perPage,
    total,
    totalPages: Math.max(1, Math.ceil(total / perPage)),
  });
}

/**
 * POST /api/referrals -> Links a newly signed-up user to a referrer code with anti-fraud checks.
 * Reward is NOT granted on signup — only after qualifying $10+ deposit.
 */
export async function POST(req: NextRequest) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ configured: false, ok: true });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user || !user.email) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const parsed = registerRefSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid 7-character referral code.' }, { status: 400 });
  }

  const code = parsed.data.referralCode.toUpperCase();
  const admin = createSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json({ ok: false, error: 'Referral service unavailable.' }, { status: 503 });
  }

  const { data: referrer } = await admin
    .from('profiles')
    .select('id, signup_ip')
    .eq('referral_code', code)
    .maybeSingle();

  if (!referrer) {
    return NextResponse.json({ error: 'Referral code not found.' }, { status: 404 });
  }

  // Anti-fraud 1: Self-referral by user ID
  if (referrer.id === user.id) {
    return NextResponse.json({ error: 'Self-referrals are not permitted.' }, { status: 400 });
  }

  // Anti-fraud 2: Canonical email match against referrer auth user
  const { data: referrerAuth } = await admin.auth.admin.getUserById(referrer.id);
  const referrerEmail = referrerAuth?.user?.email;
  if (referrerEmail && canonicalEmail(referrerEmail) === canonicalEmail(user.email)) {
    return NextResponse.json(
      { error: 'Duplicate or alias email detected. Referral blocked.' },
      { status: 400 },
    );
  }

  // Anti-fraud 3: Same signup IP check
  const forwarded = req.headers.get('x-forwarded-for');
  const clientIp = forwarded ? forwarded.split(',')[0].trim() : null;
  if (clientIp && referrer.signup_ip && clientIp === referrer.signup_ip) {
    return NextResponse.json(
      { error: 'Multiple accounts from the same network cannot claim referral bonuses.' },
      { status: 400 },
    );
  }

  // Record signup IP on new user profile
  if (clientIp) {
    await admin.from('profiles').update({ signup_ip: clientIp, referred_by_code: code }).eq('id', user.id);
  }

  const { error: insertErr } = await admin.from('referrals').insert({
    referrer_id: referrer.id,
    referred_user_id: user.id,
    referred_email: user.email,
    referral_code: code,
    deposit_made: false,
    reward_amount: 0,
    status: 'pending_deposit',
  });

  if (insertErr) {
    return NextResponse.json({ error: 'Referral already recorded for this account.' }, { status: 409 });
  }

  return NextResponse.json({ ok: true, status: 'pending_deposit' });
}
