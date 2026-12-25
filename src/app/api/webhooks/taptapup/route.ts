import { NextResponse, type NextRequest } from 'next/server';
import { settlePaymentTransaction } from '@/lib/payment-settlement';

/**
 * #29 POST /api/webhooks/taptapup
 * Receives TapTapUp / UApi payment completion webhooks and idempotently credits player wallets.
 */
export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => null)) as {
    merchant_reference?: string;
    status?: string;
    order_id?: string;
    transaction_id?: string;
    amount?: number;
  } | null;

  const merchantReference =
    body?.merchant_reference?.trim() ||
    req.headers.get('x-merchant-reference')?.trim() ||
    '';

  if (!merchantReference) {
    return NextResponse.json(
      { success: false, error: 'invalid_request', message: 'Missing merchant_reference.' },
      { status: 422 },
    );
  }

  const status = String(body?.status || 'completed').toLowerCase();
  if (status !== 'completed' && status !== 'paid' && status !== 'succeeded') {
    return NextResponse.json({ success: true, received: true, status });
  }

  const settled = await settlePaymentTransaction({
    merchantReference,
    orderId: body?.order_id,
    providerTxId: body?.transaction_id,
    settledAmount: body?.amount !== undefined ? Number(body.amount) : undefined,
  });

  if (!settled.ok && settled.notFound) {
    return NextResponse.json(
      { success: false, error: 'not_found', message: 'Order not found for merchant_reference.' },
      { status: 404 },
    );
  }

  return NextResponse.json({ success: true, received: true });
}
