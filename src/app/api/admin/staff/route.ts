import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { requirePermission } from '@/lib/admin-auth';

export const AVAILABLE_PERMISSIONS = [
  'view_overview',
  'manage_players',
  'manage_deposits',
  'manage_redemptions',
  'manage_game_accounts',
  'manage_affiliates',
  'manage_support',
  'manage_activity',
  'manage_staff',
] as const;

const createStaffSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name must be at least 2 characters').max(80),
  email: z.string().trim().email('Please enter a valid email'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain an uppercase letter')
    .regex(/[0-9]/, 'Password must contain a number'),
  role: z.enum(['staff', 'admin']).default('staff'),
  permissions: z.array(z.enum(AVAILABLE_PERMISSIONS)).min(1, 'Select at least one permission'),
});

const patchStaffSchema = z.object({
  userId: z.string().uuid(),
  role: z.enum(['player', 'staff', 'admin']),
  permissions: z.array(z.enum(AVAILABLE_PERMISSIONS)).default([]),
});

export async function GET() {
  const ctx = await requirePermission('manage_staff');
  if (!ctx.ok) return NextResponse.json({ error: ctx.error }, { status: ctx.status });
  if (!ctx.admin) {
    return NextResponse.json({ mode: 'cookie', staff: [] });
  }

  const { data, error } = await ctx.admin
    .from('profiles')
    .select('id, full_name, role, permissions, created_at')
    .in('role', ['staff', 'admin'])
    .order('created_at', { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ mode: 'supabase', staff: data ?? [] });
}

export async function POST(req: NextRequest) {
  const ctx = await requirePermission('manage_staff');
  if (!ctx.ok) return NextResponse.json({ error: ctx.error }, { status: ctx.status });
  if (!ctx.admin) {
    return NextResponse.json(
      { ok: false, error: 'Connect Supabase (SUPABASE_SERVICE_ROLE_KEY) to create staff accounts.' },
      { status: 503 },
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = createStaffSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message || 'Invalid staff details.' },
      { status: 400 },
    );
  }

  const { fullName, email, password, role, permissions } = parsed.data;

  const { data: created, error: authErr } = await ctx.admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name: fullName },
  });

  if (authErr || !created.user) {
    return NextResponse.json(
      { ok: false, error: authErr?.message || 'Could not create staff user.' },
      { status: 400 },
    );
  }

  const { error: profileErr } = await ctx.admin
    .from('profiles')
    .update({
      full_name: fullName,
      role,
      permissions,
      updated_at: new Date().toISOString(),
    })
    .eq('id', created.user.id);

  if (profileErr) {
    return NextResponse.json({ ok: false, error: profileErr.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, id: created.user.id });
}

export async function PATCH(req: NextRequest) {
  const ctx = await requirePermission('manage_staff');
  if (!ctx.ok) return NextResponse.json({ error: ctx.error }, { status: ctx.status });
  if (!ctx.admin) return NextResponse.json({ ok: true });

  const body = await req.json().catch(() => null);
  const parsed = patchStaffSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: 'Invalid staff update' }, { status: 400 });
  }

  const { error } = await ctx.admin
    .from('profiles')
    .update({
      role: parsed.data.role,
      permissions: parsed.data.role === 'player' ? [] : parsed.data.permissions,
      updated_at: new Date().toISOString(),
    })
    .eq('id', parsed.data.userId);

  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest) {
  const ctx = await requirePermission('manage_staff');
  if (!ctx.ok) return NextResponse.json({ error: ctx.error }, { status: ctx.status });
  if (!ctx.admin) return NextResponse.json({ ok: true });

  const body = (await req.json().catch(() => null)) as { userId?: string } | null;
  const userId = body?.userId;
  if (!userId) return NextResponse.json({ ok: false, error: 'userId is required' }, { status: 400 });

  const { error } = await ctx.admin.auth.admin.deleteUser(userId);
  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
