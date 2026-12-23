import { NextResponse, type NextRequest } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { legalDocuments } from '@/content/legal-documents';

/**
 * GET /api/legal-documents?slug=privacy -> Reads legal_documents from Supabase when configured,
 * falling back to static src/content/legal-documents.ts.
 */
export async function GET(req: NextRequest) {
  const slug = req.nextUrl.searchParams.get('slug');
  const supabase = await createSupabaseServerClient();

  if (supabase) {
    const query = supabase
      .from('legal_documents')
      .select('slug, title, version, effective_date, body_markdown, is_draft, updated_at');

    if (slug) {
      const { data, error } = await query.eq('slug', slug).maybeSingle();
      if (!error && data) {
        return NextResponse.json({ source: 'supabase', document: data });
      }
    } else {
      const { data, error } = await query.order('slug', { ascending: true });
      if (!error && data && data.length > 0) {
        return NextResponse.json({ source: 'supabase', documents: data });
      }
    }
  }

  if (slug) {
    const doc = legalDocuments[slug as keyof typeof legalDocuments] ?? null;
    return NextResponse.json({ source: 'static', document: doc });
  }

  return NextResponse.json({ source: 'static', documents: Object.values(legalDocuments) });
}
