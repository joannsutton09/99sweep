import { NextResponse } from 'next/server';
import { getAuthenticatedSupabaseUser, isSupabaseConfigured, supabaseAdminRest } from '@/lib/supabase';
import { requirePlayerAuth, unauthorizedResponse } from '@/lib/auth-guard';

interface AffiliateReferralRow {
  id: string;
  referred_name: string | null;
  reward_sc: number;
  total_win_sc: number;
  status: 'pending' | 'claimed' | 'hold';
  created_at: string;
}

export async function GET() {
  const playerAuth = await requirePlayerAuth();
  if (!playerAuth) return unauthorizedResponse();

  const auth = await getAuthenticatedSupabaseUser();
  if (!auth) {
    return NextResponse.json({
      success: true,
      source: 'local_fallback',
      referralCode: null,
      totalRegistered: 0,
      totalRewardSc: 0,
      totalWinSc: 0,
      claimedSc: 0,
      pendingSc: 0,
      remainingSc: 0,
      referrals: [],
    });
  }

  const fallbackCode = `ref_${auth.user.id.replace(/[^a-zA-Z0-9]/g, '').slice(0, 10)}`;

  if (!isSupabaseConfigured()) {
    return NextResponse.json({
      success: true,
      source: 'local_fallback',
      referralCode: fallbackCode,
      totalRegistered: 0,
      totalRewardSc: 0,
      totalWinSc: 0,
      claimedSc: 0,
      pendingSc: 0,
      remainingSc: 0,
      referrals: [],
    });
  }

  const [profRes, refRes] = await Promise.all([
    supabaseAdminRest<Array<{ referral_code?: string | null }>>(
      `/profiles?id=eq.${encodeURIComponent(auth.user.id)}&select=referral_code&limit=1`,
    ),
    supabaseAdminRest<AffiliateReferralRow[]>(
      `/affiliate_referrals?referrer_user_id=eq.${encodeURIComponent(auth.user.id)}&order=created_at.desc`,
    ),
  ]);

  const referralCode =
    (Array.isArray(profRes.data) && profRes.data[0]?.referral_code) || fallbackCode;
  const rows = Array.isArray(refRes.data) ? refRes.data : [];

  let totalRewardSc = 0;
  let totalWinSc = 0;
  let claimedSc = 0;
  let pendingSc = 0;
  let heldSc = 0;

  for (const r of rows) {
    const rew = Number(r.reward_sc ?? 0);
    const win = Number(r.total_win_sc ?? 0);
    totalRewardSc += rew;
    totalWinSc += win;
    if (r.status === 'claimed') claimedSc += rew;
    else if (r.status === 'hold') heldSc += rew;
    else pendingSc += rew;
  }

  return NextResponse.json({
    success: true,
    source: 'supabase',
    referralCode,
    totalRegistered: rows.length,
    totalRewardSc,
    totalWinSc,
    claimedSc,
    pendingSc,
    heldSc,
    remainingSc: pendingSc,
    referrals: rows,
  });
}

export async function POST() {
  const playerAuth = await requirePlayerAuth();
  if (!playerAuth) return unauthorizedResponse();

  const auth = await getAuthenticatedSupabaseUser();
  if (!auth) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  const referralCode = `ref_${auth.user.id.replace(/[^a-zA-Z0-9]/g, '').slice(0, 10)}`;
  if (isSupabaseConfigured()) {
    await supabaseAdminRest(`/profiles?id=eq.${encodeURIComponent(auth.user.id)}`, {
      method: 'PATCH',
      body: { referral_code: referralCode },
    });
  }

  return NextResponse.json({ success: true, referralCode });
}
