import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { env } from '@/config/env';
import { isUapiConfigured, verifyUapiPaymentToken } from '@/lib/uapi';
import { uapiErrorResponse } from '@/lib/uapi-route';
import { getAuthenticatedSupabaseUser, isSupabaseConfigured, supabaseAdminRest } from '@/lib/supabase';
import { DbWallet, ensurePlayerRecords } from '@/lib/player-db';
import { requirePlayerAuth, unauthorizedResponse } from '@/lib/auth-guard';

const schema = z.object({
  token: z.string().trim().min(1),
});

export async function POST(request: NextRequest) {
  const playerAuth = await requirePlayerAuth();
  if (!playerAuth) return unauthorizedResponse();

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ success: false, error: 'Invalid JSON payload' }, { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: parsed.error.issues[0]?.message ?? 'Invalid input' },
      { status: 422 },
    );
  }

  if (!isUapiConfigured()) {
    return NextResponse.json(
      { success: false, error: 'GATEWAY_NOT_CONFIGURED', message: 'Payment gateway is not configured.' },
      { status: 503 },
    );
  }

  const { token } = parsed.data;

  try {
    const verified = (await verifyUapiPaymentToken(token)) as {
      success?: boolean;
      status?: string;
      amount?: number;
      order_id?: string;
      merchant_reference?: string;
      payment_method?: string;
    };

    const amountUsd = Number(verified.amount ?? 0);
    const credits = Number((amountUsd * (env.UAPI_CREDITS_PER_USD ?? 1)).toFixed(2));
    const isCompleted = verified.status === 'completed' || verified.status === 'paid';

    let updatedWallet: DbWallet | null = null;
    let referralBonusCredited = 0;
    const auth = await getAuthenticatedSupabaseUser();

    if (isCompleted && credits > 0 && auth && isSupabaseConfigured()) {
      const idempotencyKey = `vault_deposit_${token}`;
      const existingLedger = await supabaseAdminRest<Array<{ id: string }>>(
        `/ledger_entries?idempotency_key=eq.${encodeURIComponent(idempotencyKey)}&limit=1`,
      );

      if (!Array.isArray(existingLedger.data) || existingLedger.data.length === 0) {
        const metaName =
          typeof auth.user.user_metadata?.full_name === 'string'
            ? auth.user.user_metadata.full_name
            : auth.user.email?.split('@')[0] || 'Player';
        await ensurePlayerRecords(auth.user.id, metaName);

        const walletRes = await supabaseAdminRest<DbWallet[]>(
          `/wallets?user_id=eq.${encodeURIComponent(auth.user.id)}&limit=1`,
        );
        const wallet = Array.isArray(walletRes.data) ? walletRes.data[0] : undefined;

        if (wallet) {
          let currentSc = Number((Number(wallet.sweeps_coins) + credits).toFixed(2));
          let currentUnplayed = Number((Number(wallet.sweeps_coins_unplayed) + credits).toFixed(2));

          const patchRes = await supabaseAdminRest<DbWallet[]>(
            `/wallets?id=eq.${encodeURIComponent(wallet.id)}`,
            {
              method: 'PATCH',
              prefer: 'return=representation',
              body: {
                sweeps_coins: currentSc,
                sweeps_coins_unplayed: currentUnplayed,
                updated_at: new Date().toISOString(),
              },
            },
          );
          if (Array.isArray(patchRes.data) && patchRes.data[0]) {
            updatedWallet = patchRes.data[0];
          }

          await supabaseAdminRest('/ledger_entries', {
            method: 'POST',
            prefer: 'resolution=ignore-duplicates',
            body: {
              wallet_id: wallet.id,
              currency: 'SC',
              amount: credits,
              balance_after: currentSc,
              reason: 'coin_purchase',
              idempotency_key: idempotencyKey,
              reference_id: verified.merchant_reference || verified.order_id || token,
            },
          });

          // Process referral deposit bonuses (referred player + referrer, with anti-referral hold check)
          const refRes = await supabaseAdminRest<
            Array<{
              id: string;
              referrer_user_id: string;
              reward_sc: number;
              status: 'pending' | 'claimed' | 'hold';
            }>
          >(`/affiliate_referrals?referred_user_id=eq.${encodeURIComponent(auth.user.id)}&limit=1`);
          const referral = Array.isArray(refRes.data) ? refRes.data[0] : undefined;

          if (referral) {
            const bonusSc = Number(referral.reward_sc ?? 5);
            const referredBonusKey = `referral_deposit_bonus_referred_${auth.user.id}`;
            const existingRefBonus = await supabaseAdminRest<Array<{ id: string }>>(
              `/ledger_entries?idempotency_key=eq.${encodeURIComponent(referredBonusKey)}&limit=1`,
            );

            // Referred player always receives their referral deposit bonus on first deposit
            if (
              bonusSc > 0 &&
              (!Array.isArray(existingRefBonus.data) || existingRefBonus.data.length === 0)
            ) {
              currentSc = Number((currentSc + bonusSc).toFixed(2));
              currentUnplayed = Number((currentUnplayed + bonusSc).toFixed(2));

              const bonusPatch = await supabaseAdminRest<DbWallet[]>(
                `/wallets?id=eq.${encodeURIComponent(wallet.id)}`,
                {
                  method: 'PATCH',
                  prefer: 'return=representation',
                  body: {
                    sweeps_coins: currentSc,
                    sweeps_coins_unplayed: currentUnplayed,
                    updated_at: new Date().toISOString(),
                  },
                },
              );
              if (Array.isArray(bonusPatch.data) && bonusPatch.data[0]) {
                updatedWallet = bonusPatch.data[0];
              }

              await supabaseAdminRest('/ledger_entries', {
                method: 'POST',
                prefer: 'resolution=ignore-duplicates',
                body: {
                  wallet_id: wallet.id,
                  currency: 'SC',
                  amount: bonusSc,
                  balance_after: currentSc,
                  reason: 'free_sc_bonus',
                  idempotency_key: referredBonusKey,
                  reference_id: referral.id,
                },
              });
              referralBonusCredited = bonusSc;
            }

            // Anti-referral security check for referrer bonus
            let isHold = referral.status === 'hold';
            const depositIp =
              request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
              request.headers.get('x-real-ip') ||
              undefined;
            if (!isHold && depositIp) {
              const referrerProf = await supabaseAdminRest<Array<{ signup_ip?: string | null }>>(
                `/profiles?id=eq.${encodeURIComponent(referral.referrer_user_id)}&select=signup_ip&limit=1`,
              );
              const refIp = Array.isArray(referrerProf.data)
                ? referrerProf.data[0]?.signup_ip
                : undefined;
              if (refIp && refIp === depositIp) {
                isHold = true;
              }
            }

            if (isHold) {
              if (referral.status !== 'hold') {
                await supabaseAdminRest(`/affiliate_referrals?id=eq.${encodeURIComponent(referral.id)}`, {
                  method: 'PATCH',
                  body: { status: 'hold' },
                });
              }
            } else if (referral.status === 'pending' && bonusSc > 0) {
              const referrerBonusKey = `referral_deposit_bonus_referrer_${referral.id}`;
              const existingReferrerBonus = await supabaseAdminRest<Array<{ id: string }>>(
                `/ledger_entries?idempotency_key=eq.${encodeURIComponent(referrerBonusKey)}&limit=1`,
              );
              if (!Array.isArray(existingReferrerBonus.data) || existingReferrerBonus.data.length === 0) {
                let refWalletRes = await supabaseAdminRest<DbWallet[]>(
                  `/wallets?user_id=eq.${encodeURIComponent(referral.referrer_user_id)}&limit=1`,
                );
                let refWallet = Array.isArray(refWalletRes.data) ? refWalletRes.data[0] : undefined;
                if (!refWallet) {
                  await ensurePlayerRecords(referral.referrer_user_id, 'Player');
                  refWalletRes = await supabaseAdminRest<DbWallet[]>(
                    `/wallets?user_id=eq.${encodeURIComponent(referral.referrer_user_id)}&limit=1`,
                  );
                  refWallet = Array.isArray(refWalletRes.data) ? refWalletRes.data[0] : undefined;
                }

                if (refWallet) {
                  const refNewSc = Number((Number(refWallet.sweeps_coins) + bonusSc).toFixed(2));
                  const refNewUnplayed = Number(
                    (Number(refWallet.sweeps_coins_unplayed) + bonusSc).toFixed(2),
                  );
                  await supabaseAdminRest(`/wallets?id=eq.${encodeURIComponent(refWallet.id)}`, {
                    method: 'PATCH',
                    body: {
                      sweeps_coins: refNewSc,
                      sweeps_coins_unplayed: refNewUnplayed,
                      updated_at: new Date().toISOString(),
                    },
                  });
                  await supabaseAdminRest('/ledger_entries', {
                    method: 'POST',
                    prefer: 'resolution=ignore-duplicates',
                    body: {
                      wallet_id: refWallet.id,
                      currency: 'SC',
                      amount: bonusSc,
                      balance_after: refNewSc,
                      reason: 'free_sc_bonus',
                      idempotency_key: referrerBonusKey,
                      reference_id: referral.id,
                    },
                  });
                  await supabaseAdminRest(`/affiliate_referrals?id=eq.${encodeURIComponent(referral.id)}`, {
                    method: 'PATCH',
                    body: { status: 'claimed' },
                  });
                }
              }
            }
          }
        }
      }
    }

    return NextResponse.json({
      success: true,
      verified,
      amountUsd,
      creditsPerUsd: env.UAPI_CREDITS_PER_USD ?? 1,
      creditsLoaded: credits,
      referralBonusCredited,
      wallet: updatedWallet,
    });
  } catch (err) {
    return uapiErrorResponse(err);
  }
}
