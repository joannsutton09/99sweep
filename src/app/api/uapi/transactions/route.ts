import { NextResponse, type NextRequest } from 'next/server';
import {
  getUapiAccountRecords,
  getUapiAccountTransactions,
  isUapiConfigured,
  listUapiTransactions,
} from '@/lib/uapi';
import { uapiErrorResponse } from '@/lib/uapi-route';
import { requirePlayerAuth, unauthorizedResponse } from '@/lib/auth-guard';

export async function GET(request: NextRequest) {
  const playerAuth = await requirePlayerAuth();
  if (!playerAuth) return unauthorizedResponse();
  const { searchParams } = request.nextUrl;
  const account = searchParams.get('account') || undefined;
  const type = searchParams.get('type') || 'transactions';
  const page = searchParams.get('page') ? Number(searchParams.get('page')) : undefined;
  const per_page = searchParams.get('per_page') ? Number(searchParams.get('per_page')) : undefined;
  const from_date = searchParams.get('from_date') || undefined;
  const to_date = searchParams.get('to_date') || undefined;

  if (!isUapiConfigured()) {
    return NextResponse.json({
      success: true,
      source: 'local_fallback',
      data: [],
      meta: { current_page: page ?? 1, per_page: per_page ?? 25, total: 0 },
    });
  }

  try {
    if (
      account &&
      (type === 'game-records' || type === 'trade-records' || type === 'jp-records')
    ) {
      const res = await getUapiAccountRecords(account, type, { from_date, to_date });
      return NextResponse.json(res);
    }

    if (account && type === 'account-transactions') {
      const res = await getUapiAccountTransactions(account, { page, per_page });
      return NextResponse.json(res);
    }

    const res = await listUapiTransactions({ account, page, per_page });
    return NextResponse.json(res);
  } catch (err) {
    return uapiErrorResponse(err);
  }
}
