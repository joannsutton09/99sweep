import { NextResponse } from 'next/server';
import type { UapiError } from '@/lib/uapi';

export function uapiErrorResponse(err: unknown) {
  const uapiErr = err as Partial<UapiError>;
  const status = typeof uapiErr?.status === 'number' ? uapiErr.status : 500;
  return NextResponse.json(
    {
      success: false,
      error: uapiErr?.code ?? 'UAPI_ERROR',
      message: uapiErr?.message ?? 'Unexpected UApi gateway error.',
      ...(uapiErr?.details ? { details: uapiErr.details } : {}),
    },
    { status },
  );
}
