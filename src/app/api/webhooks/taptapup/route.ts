import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';

const webhookSchema = z.object({
  merchant_reference: z.string().trim().min(1),
  status: z.string().optional().default('completed'),
  order_id: z.string().optional(),
  transaction_id: z.string().optional(),
  amount: z.number().optional(),
});

export async function POST(request: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ success: false, error: 'invalid_request' }, { status: 422 });
  }

  const headerRef = request.headers.get('x-merchant-reference');
  const eventName = request.headers.get('x-taptapup-event') || 'payment.completed';
  const payload = {
    ...body,
    merchant_reference: body.merchant_reference ?? headerRef,
  };

  const parsed = webhookSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: 'invalid_request', message: 'Missing merchant_reference' },
      { status: 422 },
    );
  }

  console.info(
    '[taptapup-webhook]',
    JSON.stringify({
      event: eventName,
      ...parsed.data,
      receivedAt: new Date().toISOString(),
    }),
  );

  return NextResponse.json({ success: true, received: true });
}
