import { supabaseAdminRest, isSupabaseConfigured } from '@/lib/supabase';

export interface DbProfile {
  id: string;
  full_name: string;
  date_of_birth: string;
  created_at: string;
}

export interface DbWallet {
  id: string;
  user_id: string;
  gold_coins: number;
  sweeps_coins: number;
  sweeps_coins_unplayed: number;
  sweeps_coins_redeemable: number;
}

export async function ensurePlayerRecords(
  userId: string,
  fullName: string,
  dateOfBirth: string = '1995-01-01',
  referredByCode?: string,
) {
  if (!isSupabaseConfigured()) return;

  const myReferralCode = `ref_${userId.replace(/[^a-zA-Z0-9]/g, '').slice(0, 10)}`;

  await supabaseAdminRest('/profiles', {
    method: 'POST',
    prefer: 'resolution=ignore-duplicates',
    body: {
      id: userId,
      full_name: fullName,
      date_of_birth: dateOfBirth,
      referral_code: myReferralCode,
      ...(referredByCode ? { referred_by_code: referredByCode } : {}),
      age_verified_at: new Date().toISOString(),
    },
  });

  if (referredByCode) {
    const referrerRes = await supabaseAdminRest<Array<{ id: string }>>(
      `/profiles?referral_code=eq.${encodeURIComponent(referredByCode)}&select=id&limit=1`,
    );
    const referrerId = Array.isArray(referrerRes.data) ? referrerRes.data[0]?.id : undefined;
    if (referrerId && referrerId !== userId) {
      await supabaseAdminRest('/affiliate_referrals', {
        method: 'POST',
        prefer: 'resolution=ignore-duplicates',
        body: {
          referrer_user_id: referrerId,
          referrer_code: referredByCode,
          referred_user_id: userId,
          referred_name: fullName,
          reward_sc: 5,
          total_win_sc: 0,
          status: 'pending',
        },
      });
    }
  }

  const existingWallet = await supabaseAdminRest<DbWallet[]>(
    `/wallets?user_id=eq.${encodeURIComponent(userId)}&limit=1`,
  );

  if (!existingWallet.ok || !Array.isArray(existingWallet.data) || existingWallet.data.length === 0) {
    const created = await supabaseAdminRest<DbWallet[]>('/wallets', {
      method: 'POST',
      prefer: 'return=representation',
      body: {
        user_id: userId,
        gold_coins: 500,
        sweeps_coins: 5,
        sweeps_coins_unplayed: 5,
        sweeps_coins_redeemable: 0,
      },
    });

    const walletId = Array.isArray(created.data) ? created.data[0]?.id : undefined;
    if (walletId) {
      await supabaseAdminRest('/ledger_entries', {
        method: 'POST',
        prefer: 'resolution=ignore-duplicates',
        body: [
          {
            wallet_id: walletId,
            currency: 'GC',
            amount: 500,
            balance_after: 500,
            reason: 'welcome_bonus',
            idempotency_key: `welcome_gc_${userId}`,
          },
          {
            wallet_id: walletId,
            currency: 'SC',
            amount: 5,
            balance_after: 5,
            reason: 'welcome_bonus',
            idempotency_key: `welcome_sc_${userId}`,
          },
        ],
      });
    }
  }
}

export async function loadPlayerState(userId: string) {
  if (!isSupabaseConfigured()) return null;

  const [profileRes, walletRes, favRes] = await Promise.all([
    supabaseAdminRest<DbProfile[]>(`/profiles?id=eq.${encodeURIComponent(userId)}&limit=1`),
    supabaseAdminRest<DbWallet[]>(`/wallets?user_id=eq.${encodeURIComponent(userId)}&limit=1`),
    supabaseAdminRest<Array<{ games?: { slug?: string } | null }>>(
      `/favorites?user_id=eq.${encodeURIComponent(userId)}&select=games(slug)`,
    ),
  ]);

  const profile = Array.isArray(profileRes.data) ? profileRes.data[0] : undefined;
  const wallet = Array.isArray(walletRes.data) ? walletRes.data[0] : undefined;

  let ledger: Array<Record<string, unknown>> = [];
  if (wallet?.id) {
    const ledgerRes = await supabaseAdminRest<Array<Record<string, unknown>>>(
      `/ledger_entries?wallet_id=eq.${encodeURIComponent(wallet.id)}&order=created_at.desc&limit=50`,
    );
    if (ledgerRes.ok && Array.isArray(ledgerRes.data)) {
      ledger = ledgerRes.data;
    }
  }

  const favoriteSlugs = Array.isArray(favRes.data)
    ? favRes.data.map((f) => f.games?.slug).filter((s): s is string => Boolean(s))
    : [];

  return { profile, wallet, ledger, favoriteSlugs };
}
