import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import {
  getAuthenticatedSupabaseUser,
  isSupabaseConfigured,
  SB_ACCESS_COOKIE,
  SupabaseUser,
} from '@/lib/supabase';

export async function requirePlayerAuth(): Promise<{ user: SupabaseUser } | null> {
  if (isSupabaseConfigured()) {
    const auth = await getAuthenticatedSupabaseUser();
    return auth ? { user: auth.user } : null;
  }

  // Fallback mode when Supabase env vars are not configured
  const store = await cookies();
  const token = store.get(SB_ACCESS_COOKIE)?.value;
  if (!token) return null;
  return {
    user: {
      id: 'local_player',
      email: 'player@local',
    },
  };
}

export function unauthorizedResponse(message: string = 'Authentication required. Please sign in.') {
  return NextResponse.json(
    { success: false, error: 'UNAUTHORIZED', message },
    { status: 401 },
  );
}
