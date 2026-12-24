'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Lock, Send, UserCheck, ArrowRightLeft, XCircle, Search } from 'lucide-react';
import { GlassCard } from '@/components/ui/glass-card';

export interface MessengerMessage {
  id: string;
  sender_type: 'player' | 'team';
  sender_name: string;
  body: string;
  created_at: string;
}

export interface MessengerTicket {
  id: string;
  ticket_code: string;
  name: string;
  email: string;
  topic: string;
  message: string;
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  claimed_by: string | null;
  claimed_by_name: string | null;
  unread_for_support: number;
  created_at: string;
  updated_at?: string;
  messages: MessengerMessage[];
}

export interface TeamMember {
  id: string;
  full_name: string;
  role: string;
}

export const AdminSupportMessenger: React.FC<{
  tickets: MessengerTicket[];
  teamMembers: TeamMember[];
  actorId: string;
  hasMore?: boolean;
  loadingMore?: boolean;
  onLoadMore?: () => void;
  onAction: (body: Record<string, unknown>, successMsg: string) => Promise<void>;
}> = ({ tickets, teamMembers, actorId, hasMore, loadingMore, onLoadMore, onAction }) => {
  const [selectedId, setSelectedId] = useState<string | null>(() => tickets[0]?.id ?? null);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [query, setQuery] = useState('');
  const [replyText, setReplyText] = useState('');
  const [transferTarget, setTransferTarget] = useState('');
  const endRef = useRef<HTMLDivElement | null>(null);

  const filteredTickets = tickets.filter((t) => {
    if (filterStatus !== 'all' && t.status !== filterStatus) return false;
    if (
      query.trim() &&
      !`${t.name} ${t.email} ${t.ticket_code} ${t.message}`
        .toLowerCase()
        .includes(query.trim().toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  const activeTicket =
    filteredTickets.find((t) => t.id === selectedId) ?? filteredTickets[0] ?? null;

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [activeTicket?.id, activeTicket?.messages.length]);

  const isClaimedByOther = Boolean(
    activeTicket?.claimed_by && activeTicket.claimed_by !== actorId,
  );
  const isClaimedByMe = Boolean(
    activeTicket?.claimed_by && activeTicket.claimed_by === actorId,
  );
  const isClosed = activeTicket?.status === 'closed' || activeTicket?.status === 'resolved';

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTicket || !replyText.trim() || isClaimedByOther || isClosed) return;
    const msg = replyText.trim();
    setReplyText('');
    await onAction(
      { action: 'reply', ticketId: activeTicket.id, message: msg },
      `Reply sent to ${activeTicket.name}.`,
    );
  };

  return (
    <GlassCard radius={20} className="overflow-hidden border border-[var(--border)] p-0">
      <div className="grid min-h-[540px] grid-cols-1 lg:grid-cols-12">
        {/* Left Sidebar: Customer Conversations */}
        <div className="flex flex-col border-b border-[var(--border)] bg-[var(--bg-card-solid)] lg:col-span-4 lg:border-r lg:border-b-0">
          <div className="space-y-2 border-b border-[var(--border)] p-3">
            <div className="relative">
              <Search className="absolute top-2.5 left-3 h-3.5 w-3.5 text-[var(--text-muted)]" />
              <input
                type="text"
                placeholder="Search customer or ticket..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-input)] py-1.5 pr-3 pl-8 text-xs text-white"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(['all', 'open', 'in_progress', 'closed'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setFilterStatus(st)}
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                    filterStatus === st
                      ? 'bg-[var(--primary)] text-white'
                      : 'bg-[var(--bg-input)] text-[var(--text-muted)]'
                  }`}
                >
                  {st.replace('_', ' ')}
                </button>
              ))}
            </div>
          </div>

          <div
            onScroll={(e) => {
              const el = e.currentTarget;
              if (
                hasMore &&
                !loadingMore &&
                onLoadMore &&
                el.scrollTop + el.clientHeight >= el.scrollHeight - 40
              ) {
                onLoadMore();
              }
            }}
            className="royale-scroll max-h-[460px] flex-1 divide-y divide-[var(--border)] overflow-y-auto"
          >
            {filteredTickets.length === 0 ? (
              <p className="p-6 text-center text-xs text-[var(--text-muted)]">
                No conversations match your filter.
              </p>
            ) : (
              filteredTickets.map((t) => {
                const selected = activeTicket?.id === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setSelectedId(t.id)}
                    className={`w-full p-3.5 text-left transition-colors hover:bg-white/[0.04] ${
                      selected ? 'bg-[var(--primary)]/15' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-xs font-extrabold text-white">{t.name}</span>
                      <div className="flex items-center gap-1.5">
                        {t.unread_for_support > 0 && (
                          <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-red-500 px-1.5 text-[10px] font-black text-white">
                            {t.unread_for_support}
                          </span>
                        )}
                        <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-[var(--accent)]">
                          {t.ticket_code}
                        </span>
                      </div>
                    </div>
                    <p className="mt-1 truncate text-[11px] text-[var(--text-body)]">
                      {t.messages[t.messages.length - 1]?.body || t.message}
                    </p>
                    <div className="mt-1.5 flex items-center justify-between text-[10px] text-[var(--text-muted)]">
                      <span className="uppercase">{t.status.replace('_', ' ')}</span>
                      {t.claimed_by_name && (
                        <span className="truncate text-[var(--success)]">
                          Claimed: {t.claimed_by_name}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })
            )}
            {hasMore && (
              <div className="p-3 text-center text-[11px] font-semibold text-[var(--text-muted)]">
                {loadingMore ? 'Loading older conversations...' : 'Scroll down to load older chats'}
              </div>
            )}
          </div>
        </div>

        {/* Right Pane: Messenger Thread & Claim/Transfer Controls */}
        <div className="flex flex-col bg-[var(--bg-base)] lg:col-span-8">
          {!activeTicket ? (
            <div className="flex flex-1 items-center justify-center p-8 text-sm text-[var(--text-muted)]">
              Select a customer conversation to view messages.
            </div>
          ) : (
            <>
              {/* Thread Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] bg-[var(--bg-card-solid)] px-4 py-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-['Outfit'] text-base font-extrabold text-white">
                      {activeTicket.name}
                    </span>
                    <span className="font-mono text-xs text-[var(--accent)]">
                      {activeTicket.ticket_code}
                    </span>
                  </div>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    {activeTicket.email} • Topic: {activeTicket.topic}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {!activeTicket.claimed_by && !isClosed && (
                    <button
                      type="button"
                      onClick={() =>
                        void onAction(
                          { action: 'claim', ticketId: activeTicket.id },
                          `Claimed chat ${activeTicket.ticket_code}.`,
                        )
                      }
                      className="inline-flex items-center gap-1 rounded-xl bg-[var(--primary)] px-3 py-1.5 text-xs font-bold text-white"
                    >
                      <UserCheck className="h-3.5 w-3.5" />
                      Claim Chat
                    </button>
                  )}

                  {isClaimedByMe && teamMembers.length > 0 && !isClosed && (
                    <div className="flex items-center gap-1.5">
                      <select
                        value={transferTarget}
                        onChange={(e) => setTransferTarget(e.target.value)}
                        className="rounded-xl border border-[var(--border)] bg-[var(--bg-input)] px-2.5 py-1.5 text-xs text-white"
                      >
                        <option value="">Transfer to...</option>
                        {teamMembers
                          .filter((m) => m.id !== actorId)
                          .map((m) => (
                            <option key={m.id} value={m.id}>
                              {m.full_name} ({m.role})
                            </option>
                          ))}
                      </select>
                      <button
                        type="button"
                        disabled={!transferTarget}
                        onClick={() => {
                          const target = teamMembers.find((m) => m.id === transferTarget);
                          if (!target) return;
                          void onAction(
                            {
                              action: 'transfer',
                              ticketId: activeTicket.id,
                              targetUserId: target.id,
                              targetName: target.full_name,
                            },
                            `Transferred chat to ${target.full_name}.`,
                          );
                          setTransferTarget('');
                        }}
                        className="inline-flex items-center gap-1 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-xs font-bold text-white disabled:opacity-40"
                      >
                        <ArrowRightLeft className="h-3.5 w-3.5" />
                        Transfer
                      </button>
                    </div>
                  )}

                  {!isClosed && !isClaimedByOther && (
                    <button
                      type="button"
                      onClick={() =>
                        void onAction(
                          { action: 'close', ticketId: activeTicket.id },
                          `Closed chat ${activeTicket.ticket_code}.`,
                        )
                      }
                      className="inline-flex items-center gap-1 rounded-xl bg-red-500/15 px-3 py-1.5 text-xs font-bold text-red-400"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      Close Chat
                    </button>
                  )}
                </div>
              </div>

              {/* Claim Lock Warning */}
              {isClaimedByOther && (
                <div className="flex items-center gap-2 border-b border-amber-500/30 bg-amber-500/10 px-4 py-2 text-xs font-bold text-amber-300">
                  <Lock className="h-4 w-4 shrink-0" />
                  <span>
                    Claimed by {activeTicket.claimed_by_name || 'another team member'}. Only they can
                    reply or transfer this chat.
                  </span>
                </div>
              )}

              {/* Messages */}
              <div className="royale-scroll max-h-[360px] flex-1 space-y-3 overflow-y-auto p-4">
                {activeTicket.messages.map((m) => (
                  <div
                    key={m.id}
                    className={`animate-in fade-in slide-in-from-bottom-2 flex flex-col duration-200 ${
                      m.sender_type === 'team' ? 'items-end' : 'items-start'
                    }`}
                  >
                    <span className="mb-1 text-[10px] font-semibold text-[var(--text-muted)]">
                      {m.sender_name} • {new Date(m.created_at).toLocaleTimeString()}
                    </span>
                    <div
                      className={`max-w-[80%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                        m.sender_type === 'team'
                          ? 'bg-[var(--primary)] font-semibold text-white'
                          : 'border border-[var(--border)] bg-[var(--bg-card-solid)] text-white'
                      }`}
                    >
                      {m.body}
                    </div>
                  </div>
                ))}
                <div ref={endRef} />
              </div>

              {/* Reply Input */}
              <form
                onSubmit={handleSend}
                className="flex items-center gap-2 border-t border-[var(--border)] bg-[var(--bg-card-solid)] p-3"
              >
                <input
                  type="text"
                  disabled={isClaimedByOther || isClosed}
                  placeholder={
                    isClosed
                      ? 'Conversation is closed.'
                      : isClaimedByOther
                        ? 'Locked by another team member...'
                        : 'Write a live reply as Support Team...'
                  }
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  className="flex-1 rounded-xl border border-[var(--border)] bg-[var(--bg-input)] px-3.5 py-2 text-xs text-white disabled:opacity-50"
                />
                <button
                  type="submit"
                  disabled={isClaimedByOther || isClosed || !replyText.trim()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--primary)] px-4 py-2 text-xs font-extrabold text-white disabled:opacity-40"
                >
                  <Send className="h-3.5 w-3.5" />
                  Send
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </GlassCard>
  );
};
