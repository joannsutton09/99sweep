import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import {
  getUApiPaymentStatus,
  isUApiConfiguredAsync,
  verifyUApiPaymentToken,
} from '@/lib/uapi-client';
import { settlePaymentTransaction } from '@/lib/payment-settlement';

const verifySchema = z.object({
  token: z.string().min(1).optional(),
  merchantReference: z.string().min(1).optional(),
});

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const parsed = verifySchema.safeParse(body);
  if (!parsed.success || (!parsed.data.token && !parsed.data.merchantReference)) {
    return NextResponse.json(
      { ok: false, error: 'Payment verification reference is required.' },
      { status: 400 },
    );
  }

  const { token, merchantReference } = parsed.data;
  const siteOrigin = req.nextUrl.origin;

  if ((await isUApiConfiguredAsync(siteOrigin)) && token) {
    let verifyRes = await verifyUApiPaymentToken(token, siteOrigin);
    if (!verifyRes.ok) {
      verifyRes = await getUApiPaymentStatus(token, siteOrigin);
    }

    if (!verifyRes.ok || !verifyRes.data) {
      return NextResponse.json(
        { ok: false, error: 'Unable to verify payment status right now. Please check your account.' },
        { status: 502 },
      );
    }

    const status = String(verifyRes.data.status || '').toLowerCase();
    if (status !== 'completed' && status !== 'paid' && status !== 'succeeded') {
      return NextResponse.json({
        ok: false,
        status,
        error: `Payment status is "${status || 'pending'}".`,
      });
    }

    const settled = await settlePaymentTransaction({
      token,
      merchantReference: verifyRes.data.merchant_reference || merchantReference,
      orderId: verifyRes.data.order_id,
      settledAmount: verifyRes.data.amount,
    });

    if (!settled.ok) {
      return NextResponse.json(
        { ok: false, error: settled.error || 'Could not settle payment.' },
        { status: settled.notFound ? 404 : 500 },
      );
    }

    return NextResponse.json({
      ok: true,
      status: 'completed',
      creditedCredits: settled.creditedCredits,
      txId: settled.txId,
    });
  }

  const settled = await settlePaymentTransaction({ token, merchantReference });
  if (!settled.ok) {
    return NextResponse.json(
      { ok: false, error: settled.error || 'Transaction not found.' },
      { status: settled.notFound ? 404 : 500 },
    );
  }

  return NextResponse.json({
    ok: true,
    status: 'completed',
    creditedCredits: settled.creditedCredits,
    txId: settled.txId,
  });
}
