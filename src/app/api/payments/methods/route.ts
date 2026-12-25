import { NextResponse, type NextRequest } from 'next/server';
import { isUApiConfiguredAsync, listUApiPaymentMethods } from '@/lib/uapi-client';

const DEFAULT_METHODS = [
  { code: 'card', label: 'Card', allow_custom_amount: true, min_amount: 5, max_amount: 5000 },
  { code: 'cashapp', label: 'Cash App', allow_custom_amount: true, min_amount: 5, max_amount: 5000 },
  { code: 'chime', label: 'Chime', allow_custom_amount: true, min_amount: 5, max_amount: 5000 },
  { code: 'applepay', label: 'Apple Pay', allow_custom_amount: true, min_amount: 5, max_amount: 5000 },
];

export async function GET(req: NextRequest) {
  const siteOrigin = req.nextUrl.origin;
  if (!(await isUApiConfiguredAsync(siteOrigin))) {
    return NextResponse.json({
      configured: false,
      provider: 'standard',
      methods: DEFAULT_METHODS,
    });
  }

  const res = await listUApiPaymentMethods(siteOrigin);
  if (!res.ok || !res.data?.enabled || !res.data.methods?.length) {
    return NextResponse.json({
      configured: true,
      provider: 'gateway',
      enabled: false,
      methods: DEFAULT_METHODS,
    });
  }

  return NextResponse.json({
    configured: true,
    provider: 'gateway',
    enabled: res.data.enabled,
    methods: res.data.methods,
  });
}
