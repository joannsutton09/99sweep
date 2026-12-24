import crypto from 'node:crypto';
import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { checkRateLimit, clientIpFromRequest } from '@/lib/rate-limit';

const SUPPORT_COOKIE = '99s_support_session';
const EPHEMERAL_SUPPORT_SECRET = crypto.randomBytes(32).toString('hex');

function signSupportTicket(code: string): string {
  const secret =
    process.env.ADMIN_SESSION_SECRET ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    EPHEMERAL_SUPPORT_SECRET;
  const sig = crypto.createHmac('sha256', secret).update(code).digest('hex');
  return `${code}.${sig}`;
}

function verifySupportCookie(cookieVal: string | undefined, expectedCode: string): boolean {
  if (!cookieVal) return false;
  const expected = signSupportTicket(expectedCode);
  if (cookieVal.length !== expected.length) return false;
  return crypto.timingSafeEqual(Buffer.from(cookieVal), Buffer.from(expected));
}

const supportSchema = z.object({
  ticketCode: z.string().max(32).optional(),
  name: z.string().trim().min(2, 'Please enter your name').max(80),
  email: z.string().trim().email('Please enter a valid email'),
  topic: z.enum(['platform', 'deposit', 'account', 'withdrawal', 'other']).default('platform'),
  message: z.string().trim().min(1, 'Please enter your message').max(1500),
});

/**
 * GET /api/support-chat?ticketCode=SUP-... -> Restores active/closed live chat & messages.
 * Enforces ownership via auth user_id OR signed HttpOnly support_session cookie.
 */
export async function GET(req: NextRequest) {
  const ticketCode = req.nextUrl.searchParams.get('ticketCode')?.trim();
  const supabase = await createSupabaseServerClient();
  const admin = createSupabaseAdminClient();

  if (!supabase) {
    return NextResponse.json({ configured: false, ticket: null, messages: [] });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  let ticket: Record<string, unknown> | null = null;

  if (ticketCode && admin) {
    const cookieVal = req.cookies.get(SUPPORT_COOKIE)?.value;
    const hasCookie = verifySupportCookie(cookieVal, ticketCode);

    const { data } = await admin
      .from('support_tickets')
      .select(
        'id, user_id, ticket_code, name, email, topic, message, status, staff_reply, claimed_by_name, created_at, updated_at',
      )
      .eq('ticket_code', ticketCode)
      .maybeSingle();

    if (data && ((user && data.user_id === user.id) || hasCookie)) {
      ticket = data;
    }
  } else if (user) {
    const { data } = await supabase
      .from('support_tickets')
      .select(
        'id, user_id, ticket_code, name, email, topic, message, status, staff_reply, claimed_by_name, created_at, updated_at',
      )
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();
    ticket = data;
  }

  if (!ticket || !admin) {
    return NextResponse.json({ configured: true, ticket, messages: [] });
  }

  const { data: msgs } = await admin
    .from('support_messages')
    .select('id, sender_type, sender_name, body, created_at')
    .eq('ticket_id', ticket.id as string)
    .order('created_at', { ascending: true });

  await admin
    .from('support_tickets')
    .update({ unread_for_player: 0 })
    .eq('id', ticket.id as string);

  return NextResponse.json({
    configured: true,
    ticket,
    messages: msgs ?? [],
  });
}

/**
 * POST /api/support-chat -> Live chat message (rate-limited).
 */
export async function POST(req: NextRequest) {
  const ip = clientIpFromRequest(req);
  const rl = checkRateLimit(`support_chat:${ip}`, 25, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { ok: false, error: `Too many messages. Please wait ${rl.retryAfterSeconds}s.` },
      { status: 429 },
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = supportSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message || 'Invalid support message.' },
      { status: 400 },
    );
  }

  const supabase = await createSupabaseServerClient();
  const admin = createSupabaseAdminClient();
  let ticketCode = parsed.data.ticketCode?.trim() || '';

  if (supabase && admin && ticketCode) {
    const { data: existing } = await admin
      .from('support_tickets')
      .select('id, status, unread_for_support')
      .eq('ticket_code', ticketCode)
      .maybeSingle();

    if (existing && (existing.status === 'open' || existing.status === 'in_progress')) {
      await Promise.all([
        admin.from('support_messages').insert({
          ticket_id: existing.id,
          sender_type: 'player',
          sender_name: parsed.data.name,
          body: parsed.data.message,
        }),
        admin
          .from('support_tickets')
          .update({
            unread_for_support: (existing.unread_for_support ?? 0) + 1,
            updated_at: new Date().toISOString(),
          })
          .eq('id', existing.id),
        admin.from('notifications').insert({
          audience: 'admin',
          title: `New message in ${ticketCode}`,
          body: `${parsed.data.name}: ${parsed.data.message.slice(0, 80)}`,
          link: '/admin/support',
        }),
      ]);

      return NextResponse.json({
        ok: true,
        ticketId: ticketCode,
        status: existing.status,
      });
    }
  }

  ticketCode = 'SUP-' + Math.random().toString(36).slice(2, 8).toUpperCase();

  if (supabase && admin) {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const { data: inserted } = await admin
      .from('support_tickets')
      .insert({
        ticket_code: ticketCode,
        user_id: user?.id ?? null,
        name: parsed.data.name,
        email: parsed.data.email,
        topic: parsed.data.topic,
        message: parsed.data.message,
        status: 'open',
        unread_for_support: 1,
      })
      .select('id')
      .single();

    if (inserted) {
      await Promise.all([
        admin.from('support_messages').insert({
          ticket_id: inserted.id,
          sender_type: 'player',
          sender_id: user?.id ?? null,
          sender_name: parsed.data.name,
          body: parsed.data.message,
        }),
        admin.from('notifications').insert({
          audience: 'admin',
          title: `New Live Support Chat (${ticketCode})`,
          body: `${parsed.data.name} (${parsed.data.topic}): ${parsed.data.message.slice(0, 80)}`,
          link: '/admin/support',
        }),
      ]);
    }
  }

  const res = NextResponse.json({
    ok: true,
    ticketId: ticketCode,
    status: 'open',
    message: `Connected to Support Team (${ticketCode}). A support agent is with you shortly.`,
  });

  res.cookies.set(SUPPORT_COOKIE, signSupportTicket(ticketCode), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  });

  return res;
}
