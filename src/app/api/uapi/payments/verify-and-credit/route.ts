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
          const newSc = Number((Number(wallet.sweeps_coins) + credits).toFixed(2));
          const newUnplayed = Number((Number(wallet.sweeps_coins_unplayed) + credits).toFixed(2));

          const patchRes = await supabaseAdminRest<DbWallet[]>(
            `/wallets?id=eq.${encodeURIComponent(wallet.id)}`,
            {
              method: 'PATCH',
              prefer: 'return=representation',
              body: {
                sweeps_coins: newSc,
                sweeps_coins_unplayed: newUnplayed,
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
              balance_after: newSc,
              reason: 'coin_purchase',
              idempotency_key: idempotencyKey,
              reference_id: verified.merchant_reference || verified.order_id || token,
            },
          });
        }
      }
    }

    return NextResponse.json({
      success: true,
      verified,
      amountUsd,
      creditsPerUsd: env.UAPI_CREDITS_PER_USD ?? 1,
      creditsLoaded: credits,
      wallet: updatedWallet,
    });
  } catch (err) {
    return uapiErrorResponse(err);
  }
}
