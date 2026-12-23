'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { MessageCircle, X, Send, Headphones, ArrowLeft } from 'lucide-react';
import { useAuth } from '@/lib/auth-client';

type TopicKey = 'platform' | 'deposit' | 'account' | 'withdrawal' | 'other';

interface ChatMessage {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  link?: { href: string; label: string };
}

const TOPICS: Array<{ key: TopicKey; label: string; answer: string; href: string; linkLabel: string }> = [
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
      'Minimum deposit is $10 (100% first-deposit bonus). You can transfer credits (min 5) between your wallet and any game account directly on the game page.',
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
      'Minimum redemption is 20.00 SC (1x playthrough, 20–25 min gameplay, no back-to-back requests). Submit requests from your Account -> Redeem tab.',
    href: '/account',
    linkLabel: 'Go to Redeem',
  },
];

export const SupportChatWidget: React.FC = () => {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [showContactForm, setShowContactForm] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState<TopicKey>('platform');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'bot',
      text: 'Hi! Need help with the platform, deposits, game accounts, or withdrawals? Pick a topic below or message our 24/7 staff.',
    },
  ]);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [staffMessage, setStaffMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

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
  };

  const handleStaffSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSending(true);

    const payload = {
      name: name.trim() || user?.fullName || '',
      email: email.trim() || user?.email || '',
      topic: selectedTopic,
      message: staffMessage.trim(),
    };

    const res = await fetch('/api/support-chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
      .then((r) => r.json().catch(() => null))
      .catch(() => null);

    setSending(false);
    if (!res?.ok) {
      setFormError(res?.error || 'Could not send message. Please check your details.');
      return;
    }

    setMessages((prev) => [
      ...prev,
      { id: `u_${Date.now()}`, sender: 'user', text: payload.message },
      { id: `b_${Date.now() + 1}`, sender: 'bot', text: res.message },
    ]);
    setStaffMessage('');
    setShowContactForm(false);
  };

  return (
    <div className="fixed right-5 bottom-5 z-50">
      {isOpen && (
        <div
          role="dialog"
          aria-label="24/7 Support Chat"
          className="mb-3 flex h-[470px] w-[340px] flex-col overflow-hidden rounded-2xl border border-[var(--primary)]/40 bg-[var(--bg-base)] shadow-[0_16px_50px_rgba(0,0,0,0.65)] sm:w-[370px]"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-[var(--border)] bg-[var(--bg-card-solid)] px-4 py-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--primary)]/20 text-[var(--primary-text)]">
                <Headphones className="h-4 w-4" />
              </div>
              <div>
                <p className="font-['Outfit'] text-sm font-extrabold text-white">
                  99Sweepstakes Support
                </p>
                <p className="flex items-center gap-1.5 text-[11px] text-[var(--success)]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--success)]" />
                  24/7 Staff &amp; Quick Help
                </p>
              </div>
            </div>
            <button
              type="button"
              aria-label="Close support chat"
              onClick={() => setIsOpen(false)}
              className="rounded-lg p-1 text-[var(--text-muted)] hover:bg-white/5 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Body */}
          {showContactForm ? (
            <form onSubmit={handleStaffSubmit} className="flex flex-1 flex-col gap-3 overflow-y-auto p-4">
              <button
                type="button"
                onClick={() => setShowContactForm(false)}
                className="inline-flex items-center gap-1 self-start text-xs font-bold text-[var(--primary-text)] hover:underline"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to Chat
              </button>
              <p className="text-xs text-[var(--text-body)]">
                Send a message directly to our admin &amp; support team:
              </p>
              {formError && (
                <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-400">
                  {formError}
                </p>
              )}
              <input
                type="text"
                placeholder="Your Name"
                value={name || user?.fullName || ''}
                onChange={(e) => setName(e.target.value)}
                required
                className="rounded-xl border border-[var(--border)] bg-[var(--bg-input)] px-3 py-2 text-xs text-white"
              />
              <input
                type="email"
                placeholder="Your Email"
                value={email || user?.email || ''}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="rounded-xl border border-[var(--border)] bg-[var(--bg-input)] px-3 py-2 text-xs text-white"
              />
              <select
                value={selectedTopic}
                onChange={(e) => setSelectedTopic(e.target.value as TopicKey)}
                className="rounded-xl border border-[var(--border)] bg-[var(--bg-input)] px-3 py-2 text-xs text-white"
              >
                <option value="platform">Platform &amp; Rules</option>
                <option value="deposit">Deposit &amp; Wallet</option>
                <option value="account">Game Account</option>
                <option value="withdrawal">Withdrawal / Cash-Out</option>
                <option value="other">Other</option>
              </select>
              <textarea
                rows={4}
                placeholder="Describe how we can help..."
                value={staffMessage}
                onChange={(e) => setStaffMessage(e.target.value)}
                required
                className="rounded-xl border border-[var(--border)] bg-[var(--bg-input)] px-3 py-2 text-xs text-white"
              />
              <button
                type="submit"
                disabled={sending}
                className="mt-auto inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--primary)] px-4 py-2.5 text-xs font-extrabold text-white disabled:opacity-50"
              >
                <Send className="h-3.5 w-3.5" />
                {sending ? 'Sending...' : 'Send to Admin / Staff'}
              </button>
            </form>
          ) : (
            <>
              <div className="flex-1 space-y-3 overflow-y-auto p-4">
                {messages.map((m) => (
                  <div
                    key={m.id}
                    className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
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
              </div>

              {/* Quick Topics & Staff Button */}
              <div className="border-t border-[var(--border)] bg-[var(--bg-card-solid)] p-3">
                <div className="flex flex-wrap gap-1.5">
                  {TOPICS.map((t) => (
                    <button
                      key={t.key}
                      type="button"
                      onClick={() => handleTopicClick(t)}
                      className="rounded-full border border-[var(--border)] bg-[var(--bg-input)] px-2.5 py-1 text-[11px] font-semibold text-white hover:border-[var(--primary)]"
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setShowContactForm(true)}
                  className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-xl bg-[var(--primary)] px-3 py-2 text-xs font-extrabold text-white hover:opacity-95"
                >
                  <Send className="h-3.5 w-3.5" />
                  Contact Admin / Staff
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {/* Floating Toggle Button */}
      <button
        type="button"
        aria-label={isOpen ? 'Close support chat' : 'Open support chat'}
        onClick={() => setIsOpen((v) => !v)}
        className="ml-auto flex h-14 items-center gap-2 rounded-full border border-[var(--primary)]/50 bg-[var(--primary)] px-4 font-['Outfit'] text-sm font-extrabold text-white shadow-[0_8px_30px_rgba(124,61,255,0.5)] transition-transform hover:scale-105"
      >
        {isOpen ? <X className="h-5 w-5" /> : <MessageCircle className="h-5 w-5" />}
        <span className="hidden sm:inline">{isOpen ? 'Close' : 'Support Chat'}</span>
      </button>
    </div>
  );
};
