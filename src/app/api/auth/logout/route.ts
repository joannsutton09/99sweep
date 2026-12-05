import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import {
  isSupabaseConfigured,
  SB_ACCESS_COOKIE,
  SB_REFRESH_COOKIE,
  supabaseAuthFetch,
} from '@/lib/supabase';

export async function POST() {
  if (isSupabaseConfigured()) {
    const store = await cookies();
    const token = store.get(SB_ACCESS_COOKIE)?.value;
    if (token) {
      await supabaseAuthFetch('/logout', { method: 'POST', accessToken: token }).catch(() => null);
    }
  }

  const response = NextResponse.json({ success: true });
  response.cookies.delete(SB_ACCESS_COOKIE);
  response.cookies.delete(SB_REFRESH_COOKIE);
  return response;
}
