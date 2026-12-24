'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { MessageCircle, X, Send, Headphones, PlusCircle, ArrowLeft } from 'lucide-react';
import { useAuth } from '@/lib/auth-client';
import { playChatMessageSound, playChatToggleSound } from '@/lib/win-chime';

type TopicKey = 'platform' | 'deposit' | 'account' | 'withdrawal' | 'other';

interface ChatMessage {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  link?: { href: string; label: string };
}

interface StoredTicketState {
  ticketCode: string | null;
  status: string;
  messages: ChatMessage[];
}

const CHAT_STORAGE_PREFIX = '99s_support_chat_v2_';

function getChatStorageKey(userId?: string): string {
  return `${CHAT_STORAGE_PREFIX}${userId || 'guest'}`;
}

const WELCOME_MSG: ChatMessage = {
  id: 'welcome',
  sender: 'bot',
  text: 'Hi! Welcome to 99Sweepstakes Live Support. Pick a quick topic or type a message below to chat live with our Support Team.',
};

const TOPICS: Array<{
  key: TopicKey;
  label: string;
  answer: string;
  href: string;
  linkLabel: string;
}> = [
  {
    key: 'platform',
    label: 'Platform & Rules',
    answer:
      '99Sweepstakes offers 13+ sweepstakes games under the 100-50 Rule (100% deposit bonus) or No Bonus Rule (up to 3x cash-out). You must be 18+.',
    href: '/rules',
    linkLabel: 'View House Rules',
  },
  {
    key: 'deposit',
    label: 'Deposits & Wallet',
    answer:
      'Minimum deposit is $10 (100% first-deposit bonus). Transfer credits (min 5) between your wallet and any game account right on the game page.',
    href: '/account',
    linkLabel: 'Open Wallet',
  },
  {
    key: 'account',
    label: 'Game Account',
    answer:
      'Sign in, open any game page, and click "Create Account" to auto-generate your unique username and password (one account per game).',
    href: '/games',
    linkLabel: 'Browse Games',
  },
  {
    key: 'withdrawal',
    label: 'Withdrawals',
    answer:
      'Minimum redemption is 20.00 SC (1x playthrough, 20–25 min gameplay, no back-to-back requests). Submit requests from Account -> Redeem.',
    href: '/account',
    linkLabel: 'Go to Redeem',
  },
];

function loadSavedChat(userId?: string): StoredTicketState {
  if (typeof window === 'undefined') {
    return { ticketCode: null, status: 'open', messages: [WELCOME_MSG] };
  }
  try {
    const raw = localStorage.getItem(getChatStorageKey(userId));
    if (!raw) return { ticketCode: null, status: 'open', messages: [WELCOME_MSG] };
    const parsed = JSON.parse(raw) as StoredTicketState;
    return {
      ticketCode: parsed.ticketCode ?? null,
      status: parsed.status || 'open',
      messages: parsed.messages?.length ? parsed.messages : [WELCOME_MSG],
    };
  } catch {
    return { ticketCode: null, status: 'open', messages: [WELCOME_MSG] };
  }
}

export const SupportChatWidget: React.FC = () => {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [showLiveInput, setShowLiveInput] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState<TopicKey>('platform');
  const [ticketCode, setTicketCode] = useState<string | null>(null);
  const [ticketStatus, setTicketStatus] = useState<string>('open');
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MSG]);
  const [chatHydrated, setChatHydrated] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [details, setDetails] = useState('');
  const [inputMsg, setInputMsg] = useState('');
  const [sending, setSending] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Hydrate saved chat from localStorage after mount (prevents SSR hydration mismatch & isolates per user)
  useEffect(() => {
    queueMicrotask(() => {
      const saved = loadSavedChat(user?.id);
      setTicketCode(saved.ticketCode);
      setTicketStatus(saved.status);
      setMessages(saved.messages);
      setChatHydrated(true);
    });
  }, [user?.id]);

  // Smooth auto-scroll to latest message
  useEffect(() => {
    if (!isOpen) return;
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, isOpen]);

  // Persist chat locally (only after hydration)
  useEffect(() => {
    if (!chatHydrated) return;
    try {
      localStorage.setItem(
        getChatStorageKey(user?.id),
        JSON.stringify({ ticketCode, status: ticketStatus, messages }),
      );
    } catch {
      // ignore
    }
  }, [chatHydrated, user?.id, ticketCode, ticketStatus, messages]);

  // Live poll DB for active ticket & Support Team replies
  useEffect(() => {
    let cancelled = false;
    const syncFromDb = async () => {
      try {
        const url = ticketCode
          ? `/api/support-chat?ticketCode=${encodeURIComponent(ticketCode)}`
          : '/api/support-chat';
        const res = await fetch(url);
        if (!res.ok || cancelled) return;
        const data = (await res.json()) as {
          ticket?: { ticket_code: string; status: string } | null;
          messages?: Array<{
            id: string;
            sender_type: 'player' | 'team';
            sender_name: string;
            body: string;
          }>;
        };
        if (cancelled || !data.ticket) return;

        setTicketCode(data.ticket.ticket_code);
        setTicketStatus(data.ticket.status);

        if (data.messages && data.messages.length > 0) {
          setMessages((prev) => {
            const dbMsgs: ChatMessage[] = [
              WELCOME_MSG,
              ...data.messages!.map((m) => ({
                id: `db_${m.id}`,
                sender: m.sender_type === 'team' ? ('bot' as const) : ('user' as const),
                text: m.sender_type === 'team' ? `Support Team: ${m.body}` : m.body,
              })),
            ];
            const prevTeamCount = prev.filter((m) => m.id.startsWith('db_') && m.sender === 'bot').length;
            const nextTeamCount = dbMsgs.filter((m) => m.sender === 'bot' && m.id.startsWith('db_')).length;
            if (nextTeamCount > prevTeamCount) {
              playChatMessageSound();
            }
            return dbMsgs;
          });
        }
      } catch {
        // ignore
      }
    };

    void syncFromDb();
    if (!isOpen) return () => { cancelled = true; };

    const interval = setInterval(() => void syncFromDb(), 4000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [ticketCode, isOpen]);

  const isClosed = ticketStatus === 'resolved' || ticketStatus === 'closed';
  const hasActiveTicket = Boolean(ticketCode) && !isClosed;

  const handleToggle = () => {
    playChatToggleSound();
    setIsOpen((v) => !v);
  };

  const handleStartNewChat = () => {
    playChatToggleSound();
    setTicketCode(null);
    setTicketStatus('open');
    setShowLiveInput(false);
    setDetails('');
    setMessages([WELCOME_MSG]);
    try {
      localStorage.removeItem(getChatStorageKey(user?.id));
    } catch {
      // ignore
    }
  };

  const handleOpenContact = () => {
    playChatToggleSound();
    setFormError(null);
    setShowLiveInput(true);
  };

  const handleTopicClick = (topic: (typeof TOPICS)[number]) => {
    setSelectedTopic(topic.key);
    setMessages((prev) => [
      ...prev,
      { id: `u_${Date.now()}`, sender: 'user', text: topic.label },
      {
        id: `b_${Date.now() + 1}`,
        sender: 'bot',
        text: topic.answer,
        link: { href: topic.href, label: topic.linkLabel },
      },
    ]);
    playChatMessageSound();
  };

  const startOrSendChat = async (messageText: string) => {
    setFormError(null);
    const trimmed = messageText.trim();
    if (!trimmed) {
      setFormError('Please enter your question or details.');
      return;
    }

    const resolvedName = name.trim() || user?.fullName || '';
    const resolvedEmail = email.trim() || user?.email || '';
    if (!resolvedName || !resolvedEmail) {
      setFormError('Please enter your full name and valid email address.');
      return;
    }

    setSending(true);
    const res = await fetch('/api/support-chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ticketCode: isClosed ? undefined : (ticketCode ?? undefined),
        name: resolvedName,
        email: resolvedEmail,
        topic: selectedTopic,
        message: trimmed,
      }),
    })
      .then((r) => r.json().catch(() => null))
      .catch(() => null);

    setSending(false);
    if (!res?.ok) {
      setFormError(res?.error || 'Could not send message.');
      return;
    }

    if (res.ticketId) setTicketCode(res.ticketId);
    setTicketStatus(res.status || 'open');
    setShowLiveInput(false);
    setDetails('');
    setInputMsg('');
    setMessages((prev) => [
      ...prev,
      { id: `u_${Date.now()}`, sender: 'user', text: trimmed },
      ...(res.message
        ? [{ id: `b_${Date.now() + 1}`, sender: 'bot' as const, text: res.message }]
        : []),
    ]);
    playChatMessageSound();
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    await startOrSendChat(inputMsg);
  };

  const handleFormStart = async (e: React.FormEvent) => {
    e.preventDefault();
    await startOrSendChat(details);
  };

  return (
    <div className="fixed right-5 bottom-5 z-50">
      {/* Smooth Animated Live Support Window */}
      <div
        role="dialog"
        aria-label="Live Support Chat"
        aria-hidden={!isOpen}
        className={`mb-3 flex h-[480px] w-[340px] origin-bottom-right flex-col overflow-hidden rounded-2xl border border-[var(--primary)]/40 bg-[var(--bg-base)] shadow-[0_16px_50px_rgba(0,0,0,0.7)] transition-all duration-300 ease-out sm:w-[380px] ${
          isOpen
            ? 'pointer-events-auto translate-y-0 scale-100 opacity-100'
            : 'pointer-events-none translate-y-4 scale-95 opacity-0'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--border)] bg-[var(--bg-card-solid)] px-4 py-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--primary)]/20 text-[var(--primary-text)]">
              <Headphones className="h-4 w-4" />
            </div>
            <div>
              <p className="font-['Outfit'] text-sm font-extrabold text-white">
                Live Support Team
              </p>
              <p className="flex items-center gap-1.5 text-[11px] text-[var(--success)]">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[var(--success)]" />
                Online Now {ticketCode ? `• ${ticketCode}` : ''}
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close support chat"
            onClick={handleToggle}
            className="rounded-lg p-1 text-[var(--text-muted)] hover:bg-white/5 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Namecheap-style Contact Support Form OR Live Messages */}
        {showLiveInput && !hasActiveTicket && !isClosed ? (
          <form
            onSubmit={handleFormStart}
            noValidate
            className="royale-scroll flex flex-1 flex-col gap-3 overflow-y-auto p-4"
          >
            <button
              type="button"
              onClick={() => setShowLiveInput(false)}
              className="inline-flex items-center gap-1 self-start text-xs font-bold text-[var(--primary-text)] hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Topics
            </button>
            <div>
              <h3 className="font-['Outfit'] text-base font-extrabold text-white">
                Contact Support Team
              </h3>
              <p className="text-[11px] text-[var(--text-muted)]">
                Fill in your details below to start a live chat with an available agent.
              </p>
            </div>
            {formError && (
              <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs font-semibold text-red-400">
                {formError}
              </p>
            )}
            <div>
              <label className="mb-1 block text-[11px] font-bold text-[var(--text-muted)] uppercase">
                Full Name
              </label>
              <input
                type="text"
                placeholder="Your Name"
                value={name || user?.fullName || ''}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-input)] px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold text-[var(--text-muted)] uppercase">
                Email Address
              </label>
              <input
                type="email"
                placeholder="you@example.com"
                value={email || user?.email || ''}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-input)] px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold text-[var(--text-muted)] uppercase">
                Reason / Purpose
              </label>
              <select
                value={selectedTopic}
                onChange={(e) => setSelectedTopic(e.target.value as TopicKey)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-input)] px-3 py-2 text-xs text-white"
              >
                <option value="platform">Platform &amp; Rules</option>
                <option value="deposit">Deposits &amp; Credits</option>
                <option value="account">Game Account</option>
                <option value="withdrawal">Withdrawals / Cash-Out</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold text-[var(--text-muted)] uppercase">
                Details
              </label>
              <textarea
                rows={3}
                placeholder="How can our Support Team help you?"
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                required
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-input)] px-3 py-2 text-xs text-white"
              />
            </div>
            <button
              type="submit"
              disabled={sending}
              className="mt-auto flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--primary)] px-4 py-2.5 text-xs font-extrabold text-white disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" />
              {sending ? 'Connecting...' : 'Start Live Chat'}
            </button>
          </form>
        ) : (
          <>
            {/* Messages Area with Custom Scrollbar & Smooth Entrance */}
            <div className="royale-scroll flex-1 space-y-3 overflow-y-auto p-4">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`animate-in fade-in slide-in-from-bottom-2 flex flex-col duration-300 ${
                    m.sender === 'user' ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed transition-all duration-200 ${
                      m.sender === 'user'
                        ? 'bg-[var(--primary)] font-semibold text-white'
                        : 'border border-[var(--border)] bg-[var(--bg-card-solid)] text-[var(--text-body)]'
                    }`}
                  >
                    <p>{m.text}</p>
                    {m.link && (
                      <Link
                        href={m.link.href}
                        onClick={() => setIsOpen(false)}
                        className="mt-1.5 inline-block font-bold text-[var(--accent)] underline"
                      >
                        {m.link.label} →
                      </Link>
                    )}
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Footer: Closed -> Start New Chat, Active Ticket -> Live Input, Initial -> Topics + Contact Support */}
            <div className="border-t border-[var(--border)] bg-[var(--bg-card-solid)] p-3">
              {isClosed ? (
                <div className="space-y-2 text-center">
                  <p className="text-[11px] font-semibold text-[var(--text-muted)]">
                    Chat {ticketCode} has been closed.
                  </p>
                  <button
                    type="button"
                    onClick={handleStartNewChat}
                    className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-[var(--primary)] px-3 py-2.5 text-xs font-extrabold text-white hover:opacity-95"
                  >
                    <PlusCircle className="h-3.5 w-3.5" />
                    Start New Chat
                  </button>
                </div>
              ) : !hasActiveTicket ? (
                <div className="space-y-2.5">
                  <div className="flex flex-wrap gap-1.5">
                    {TOPICS.map((t) => (
                      <button
                        key={t.key}
                        type="button"
                        onClick={() => handleTopicClick(t)}
                        className="rounded-full border border-[var(--border)] bg-[var(--bg-input)] px-2.5 py-1 text-[10px] font-semibold text-white hover:border-[var(--primary)]"
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={handleOpenContact}
                    className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-[var(--primary)] px-3 py-2.5 text-xs font-extrabold text-white hover:opacity-95"
                  >
                    <Send className="h-3.5 w-3.5" />
                    Contact Support
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSend} noValidate className="space-y-2">
                  {formError && (
                    <p className="text-[11px] font-semibold text-red-400">{formError}</p>
                  )}
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      placeholder="Type a message to Support Team..."
                      value={inputMsg}
                      onChange={(e) => setInputMsg(e.target.value)}
                      className="flex-1 rounded-xl border border-[var(--border)] bg-[var(--bg-input)] px-3 py-2 text-xs text-white"
                    />
                    <button
                      type="submit"
                      aria-label="Send message"
                      disabled={sending}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--primary)] text-white hover:opacity-95 disabled:opacity-50"
                    >
                      <Send className="h-4 w-4" />
                    </button>
                  </div>
                </form>
              )}
            </div>
          </>
        )}
      </div>

      {/* Floating Toggle Button */}
      <button
        type="button"
        aria-label={isOpen ? 'Close support chat' : 'Open support chat'}
        onClick={handleToggle}
        className="ml-auto flex h-14 items-center gap-2 rounded-full border border-[var(--primary)]/50 bg-[var(--primary)] px-4 font-['Outfit'] text-sm font-extrabold text-white shadow-[0_8px_30px_rgba(124,61,255,0.5)] transition-all duration-200 hover:scale-105 active:scale-95"
      >
        {isOpen ? <X className="h-5 w-5" /> : <MessageCircle className="h-5 w-5" />}
        <span className="hidden sm:inline">{isOpen ? 'Close' : 'Contact Support'}</span>
      </button>
    </div>
  );
};
