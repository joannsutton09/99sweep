import { NextResponse, type NextRequest } from 'next/server';
import { getExpectedAdminCredentials } from '@/lib/admin-auth';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';

export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => null)) as { email?: string } | null;
  const email = body?.email?.trim().toLowerCase();
  if (!email) {
    return NextResponse.json({ isStaffOrAdmin: false });
  }

  const expected = getExpectedAdminCredentials();
  if (expected && email === expected.username) {
    return NextResponse.json({ isStaffOrAdmin: true });
  }

  const admin = createSupabaseAdminClient();
  if (admin) {
    const { data: list } = await admin.auth.admin.listUsers({ page: 1, perPage: 200 });
    const matched = list?.users?.find((u) => u.email?.toLowerCase() === email);
    if (matched) {
      const { data: profile } = await admin
        .from('profiles')
        .select('role')
        .eq('id', matched.id)
        .maybeSingle();
      if (profile?.role === 'admin' || profile?.role === 'staff') {
        return NextResponse.json({ isStaffOrAdmin: true });
      }
    }
  }

  return NextResponse.json({ isStaffOrAdmin: false });
}
