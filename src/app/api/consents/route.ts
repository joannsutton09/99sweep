import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { createSupabaseServerClient } from '@/lib/supabase/server';

const consentSchema = z.object({
  documentSlug: z.string().min(1).max(80),
  version: z.string().min(1).max(20).default('1.0'),
});

/**
 * POST /api/consents -> Persists cookie, terms, or privacy consent into public.consents.
 */
export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const parsed = consentSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: 'Invalid consent payload' }, { status: 400 });
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ ok: true, persisted: false });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const forwarded = req.headers.get('x-forwarded-for');
  const ipAddress = forwarded ? forwarded.split(',')[0].trim() : null;
  const userAgent = (req.headers.get('user-agent') ?? '').slice(0, 200);

  const { error } = await supabase.from('consents').insert({
    user_id: user?.id ?? null,
    document_slug: parsed.data.documentSlug,
    version: parsed.data.version,
    ip_address: ipAddress,
    user_agent: userAgent,
  });

  if (error) {
    console.error('[consents] insert failed', error.message);
    return NextResponse.json({ ok: true, persisted: false });
  }

  return NextResponse.json({ ok: true, persisted: true });
}
