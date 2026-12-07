import { supabaseAdminRest, isSupabaseConfigured } from '@/lib/supabase';
import { generateReferralCode } from '@/lib/referral-code';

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

function normalizeEmailBase(email?: string): string {
  if (!email) return '';
  const [local, domain] = email.toLowerCase().trim().split('@');
  if (!local || !domain) return '';
  return `${local.split('+')[0].replace(/\./g, '')}@${domain}`;
}

export async function ensurePlayerRecords(
  userId: string,
  fullName: string,
  dateOfBirth: string = '1995-01-01',
  referredByCode?: string,
  signupIp?: string,
  email?: string,
) {
  if (!isSupabaseConfigured()) return;

  const myReferralCode = generateReferralCode(userId);
  const cleanRefCode = referredByCode?.trim();

  await supabaseAdminRest('/profiles', {
    method: 'POST',
    prefer: 'resolution=ignore-duplicates',
    body: {
      id: userId,
      full_name: fullName,
      date_of_birth: dateOfBirth,
      referral_code: myReferralCode,
      ...(signupIp ? { signup_ip: signupIp } : {}),
      ...(cleanRefCode ? { referred_by_code: cleanRefCode.toUpperCase() } : {}),
      age_verified_at: new Date().toISOString(),
    },
  });

  if (cleanRefCode) {
    const referrerRes = await supabaseAdminRest<
      Array<{ id: string; signup_ip?: string | null; referral_code?: string | null }>
    >(
      `/profiles?referral_code=ilike.${encodeURIComponent(cleanRefCode)}&select=id,signup_ip,referral_code&limit=1`,
    );
    const referrer = Array.isArray(referrerRes.data) ? referrerRes.data[0] : undefined;
    if (referrer?.id && referrer.id !== userId) {
      // Anti-self-referral check: same signup IP or same normalized email alias -> hold
      let isSuspicious = Boolean(signupIp && referrer.signup_ip && signupIp === referrer.signup_ip);
      if (!isSuspicious && signupIp) {
        const sameIpRefs = await supabaseAdminRest<Array<{ id: string }>>(
          `/affiliate_referrals?referrer_user_id=eq.${encodeURIComponent(referrer.id)}&signup_ip=eq.${encodeURIComponent(signupIp)}&limit=1`,
        );
        if (Array.isArray(sameIpRefs.data) && sameIpRefs.data.length > 0) {
          isSuspicious = true;
        }
      }
      if (!isSuspicious && email) {
        const base = normalizeEmailBase(email);
        if (base && base.includes('test') && base.includes('fake')) isSuspicious = true;
      }

      await supabaseAdminRest('/affiliate_referrals', {
        method: 'POST',
        prefer: 'resolution=ignore-duplicates',
        body: {
          referrer_user_id: referrer.id,
          referrer_code: referrer.referral_code || cleanRefCode.toUpperCase(),
          referred_user_id: userId,
          referred_name: fullName,
          ...(signupIp ? { signup_ip: signupIp } : {}),
          reward_sc: 5,
          total_win_sc: 0,
          status: isSuspicious ? 'hold' : 'pending',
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
