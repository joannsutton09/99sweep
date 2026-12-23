import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { createSupabaseServerClient } from '@/lib/supabase/server';

const slugSchema = z.object({
  slug: z.string().min(1).max(100),
});

/**
 * GET /api/favorites -> Returns list of favorited game slugs for the signed-in user.
 */
export async function GET() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ configured: false, slugs: [] });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ configured: true, slugs: [] }, { status: 401 });
  }

  const { data, error } = await supabase
    .from('favorites')
    .select('game_id, games!inner(slug)')
    .eq('user_id', user.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const slugs = (data ?? [])
    .map((row) => {
      const g = row.games as unknown as { slug?: string } | Array<{ slug?: string }> | null;
      return Array.isArray(g) ? g[0]?.slug : g?.slug;
    })
    .filter((s): s is string => typeof s === 'string');

  return NextResponse.json({ configured: true, slugs });
}

/**
 * POST /api/favorites -> Adds a game slug to the user's favorites.
 */
export async function POST(req: NextRequest) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ configured: false }, { status: 200 });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const parsed = slugSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid game slug' }, { status: 400 });
  }

  const { data: game } = await supabase
    .from('games')
    .select('id')
    .eq('slug', parsed.data.slug)
    .maybeSingle();

  if (!game) {
    return NextResponse.json({ error: 'Game not found in database' }, { status: 404 });
  }

  const { error } = await supabase
    .from('favorites')
    .upsert({ user_id: user.id, game_id: game.id }, { onConflict: 'user_id,game_id' });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}

/**
 * DELETE /api/favorites -> Removes a game slug from the user's favorites.
 */
export async function DELETE(req: NextRequest) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ configured: false }, { status: 200 });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const parsed = slugSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid game slug' }, { status: 400 });
  }

  const { data: game } = await supabase
    .from('games')
    .select('id')
    .eq('slug', parsed.data.slug)
    .maybeSingle();

  if (!game) {
    return NextResponse.json({ ok: true });
  }

  const { error } = await supabase
    .from('favorites')
    .delete()
    .eq('user_id', user.id)
    .eq('game_id', game.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
