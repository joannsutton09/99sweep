import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { requirePermission } from '@/lib/admin-auth';

const patchSupportSchema = z.discriminatedUnion('action', [
  z.object({
    action: z.literal('claim'),
    ticketId: z.string().uuid(),
  }),
  z.object({
    action: z.literal('transfer'),
    ticketId: z.string().uuid(),
    targetUserId: z.string().uuid(),
    targetName: z.string().min(1).max(120),
  }),
  z.object({
    action: z.literal('reply'),
    ticketId: z.string().uuid(),
    message: z.string().trim().min(1, 'Reply cannot be empty').max(2000),
  }),
  z.object({
    action: z.literal('close'),
    ticketId: z.string().uuid(),
  }),
]);

export async function GET(req: NextRequest) {
  const ctx = await requirePermission('manage_support');
  if (!ctx.ok) {
    return NextResponse.json({ error: ctx.error }, { status: ctx.status });
  }
  if (!ctx.admin) {
    return NextResponse.json({
      mode: 'cookie',
      actorId: ctx.actorId,
      actorEmail: ctx.actorEmail,
      tickets: [],
      hasMore: false,
      totalTickets: 0,
      teamMembers: [],
      spins: [],
      consents: [],
    });
  }

  const limit = Math.min(50, Math.max(5, Number(req.nextUrl.searchParams.get('limit') || '15') || 15));
  const offset = Math.max(0, Number(req.nextUrl.searchParams.get('offset') || '0') || 0);

  const { admin } = ctx;
  const [ticketsRes, teamRes, spinsRes, consentsRes] = await Promise.all([
    admin
      .from('support_tickets')
      .select('*', { count: 'exact' })
      .order('updated_at', { ascending: false })
      .range(offset, offset + limit - 1),
    admin.from('profiles').select('id, full_name, role').in('role', ['admin', 'staff']),
    admin.from('daily_spins').select('*').order('spun_at', { ascending: false }).limit(200),
    admin.from('consents').select('*').order('accepted_at', { ascending: false }).limit(200),
  ]);

  if (ticketsRes.error) {
    return NextResponse.json({ error: ticketsRes.error.message }, { status: 500 });
  }

  const ticketIds = (ticketsRes.data ?? []).map((t) => t.id);
  const msgsRes = ticketIds.length
    ? await admin
        .from('support_messages')
        .select('*')
        .in('ticket_id', ticketIds)
        .order('created_at', { ascending: true })
    : { data: [] };

  const msgsByTicket = new Map<string, Array<Record<string, unknown>>>();
  for (const m of msgsRes.data ?? []) {
    const arr = msgsByTicket.get(m.ticket_id) ?? [];
    arr.push(m);
    msgsByTicket.set(m.ticket_id, arr);
  }

  const tickets = (ticketsRes.data ?? []).map((t) => ({
    ...t,
    messages: msgsByTicket.get(t.id) ?? [
      {
        id: `legacy_${t.id}`,
        sender_type: 'player',
        sender_name: t.name,
        body: t.message,
        created_at: t.created_at,
      },
    ],
  }));

  const totalTickets = ticketsRes.count ?? tickets.length;

  return NextResponse.json({
    mode: 'supabase',
    actorId: ctx.actorId,
    actorEmail: ctx.actorEmail,
    tickets,
    totalTickets,
    hasMore: offset + tickets.length < totalTickets,
    teamMembers: teamRes.data ?? [],
    spins: spinsRes.data ?? [],
    consents: consentsRes.data ?? [],
  });
}

export async function PATCH(req: NextRequest) {
  const ctx = await requirePermission('manage_support');
  if (!ctx.ok) {
    return NextResponse.json({ error: ctx.error }, { status: ctx.status });
  }
  if (!ctx.admin) {
    return NextResponse.json({ ok: true, mode: 'cookie' });
  }

  const body = await req.json().catch(() => null);
  const parsed = patchSupportSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid support action' }, { status: 400 });
  }

  const { admin } = ctx;
  const payload = parsed.data;

  const { data: ticket } = await admin
    .from('support_tickets')
    .select('*')
    .eq('id', payload.ticketId)
    .maybeSingle();

  if (!ticket) {
    return NextResponse.json({ error: 'Conversation not found.' }, { status: 404 });
  }

  if (payload.action === 'claim') {
    if (ticket.claimed_by && ticket.claimed_by !== ctx.actorId) {
      return NextResponse.json(
        { error: `Already claimed by ${ticket.claimed_by_name || 'another team member'}.` },
        { status: 409 },
      );
    }
    await admin
      .from('support_tickets')
      .update({
        claimed_by: ctx.actorId,
        claimed_by_name: ctx.actorEmail,
        claimed_at: new Date().toISOString(),
        status: 'in_progress',
        unread_for_support: 0,
        updated_at: new Date().toISOString(),
      })
      .eq('id', ticket.id);
    return NextResponse.json({ ok: true });
  }

  if (payload.action === 'transfer') {
    if (ticket.claimed_by && ticket.claimed_by !== ctx.actorId) {
      return NextResponse.json(
        { error: 'Only the team member who claimed this chat can transfer it.' },
        { status: 403 },
      );
    }
    await admin
      .from('support_tickets')
      .update({
        claimed_by: payload.targetUserId,
        claimed_by_name: payload.targetName,
        claimed_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq('id', ticket.id);
    return NextResponse.json({ ok: true });
  }

  if (payload.action === 'close') {
    if (ticket.claimed_by && ticket.claimed_by !== ctx.actorId) {
      return NextResponse.json(
        { error: `Chat is claimed by ${ticket.claimed_by_name || 'another team member'}.` },
        { status: 403 },
      );
    }
    await admin
      .from('support_tickets')
      .update({
        status: 'closed',
        unread_for_support: 0,
        updated_at: new Date().toISOString(),
      })
      .eq('id', ticket.id);
    return NextResponse.json({ ok: true });
  }

  // action === 'reply': Enforce exclusive claim lock
  if (ticket.claimed_by && ticket.claimed_by !== ctx.actorId) {
    return NextResponse.json(
      {
        error: `Locked: Claimed by ${ticket.claimed_by_name || 'another team member'}. Ask them to transfer the chat first.`,
      },
      { status: 403 },
    );
  }

  await Promise.all([
    admin.from('support_messages').insert({
      ticket_id: ticket.id,
      sender_type: 'team',
      sender_id: ctx.actorId,
      sender_name: ctx.actorEmail,
      body: payload.message,
    }),
    admin
      .from('support_tickets')
      .update({
        claimed_by: ticket.claimed_by ?? ctx.actorId,
        claimed_by_name: ticket.claimed_by_name ?? ctx.actorEmail,
        claimed_at: ticket.claimed_at ?? new Date().toISOString(),
        status: 'in_progress',
        staff_reply: payload.message,
        unread_for_support: 0,
        unread_for_player: (ticket.unread_for_player ?? 0) + 1,
        updated_at: new Date().toISOString(),
      })
      .eq('id', ticket.id),
    ...(ticket.user_id
      ? [
          admin.from('notifications').insert({
            user_id: ticket.user_id,
            audience: 'player',
            title: `Support Team replied (${ticket.ticket_code})`,
            body: payload.message.slice(0, 100),
            link: '/account',
          }),
        ]
      : []),
  ]);

  return NextResponse.json({ ok: true });
}
