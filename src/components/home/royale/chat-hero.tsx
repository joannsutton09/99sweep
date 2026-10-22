'use client';

import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Gift, Play, Send, CheckCircle2 } from 'lucide-react';
import { homeGames, gamePageHref, type HomeGame } from '@/content/home-games';
import { GameTile } from './game-tile';
import { track } from '@/lib/analytics';

const GREETING = 'Hey! Which game do you want to play today?';

const RM_QUERY = '(prefers-reduced-motion: reduce)';
function usePrefersReducedMotion() {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(RM_QUERY);
      mq.addEventListener('change', cb);
      return () => mq.removeEventListener('change', cb);
    },
    () => window.matchMedia(RM_QUERY).matches,
    () => false,
  );
}

function HostAvatar() {
  return (
    <div className="bg-royale-surface-2 ring-royale-gold/70 relative h-10 w-10 shrink-0 overflow-hidden rounded-full shadow-[var(--royale-glow-gold)] ring-2">
      <Image
        src="/brand/99-mark-small@2x.webp"
        alt=""
        fill
        sizes="40px"
        className="object-contain p-1"
      />
    </div>
  );
}

function HostBubble({ children, label }: { children: React.ReactNode; label?: string }) {
  return (
    <div className="flex items-end gap-2.5">
      <HostAvatar />
      <div
        className="border-royale-border bg-royale-surface-2 text-royale-text max-w-[85%] rounded-2xl rounded-bl-md border px-4 py-3 text-[15px] leading-relaxed"
        aria-label={label}
      >
        {children}
      </div>
    </div>
  );
}

function UserBubble({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex justify-end">
      <div className="from-royale-purple to-royale-magenta max-w-[80%] rounded-2xl rounded-br-md bg-gradient-to-br px-4 py-2.5 text-[15px] font-semibold text-white">
        {children}
      </div>
    </div>
  );
}

type Method = 'whatsapp' | 'phone' | 'messenger';

function LeadForm({ game, onDone }: { game: HomeGame; onDone: (name: string) => void }) {
  const [name, setName] = useState('');
  const [method, setMethod] = useState<Method>('whatsapp');
  const [contact, setContact] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const res = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, contactMethod: method, contact, game: game.name }),
      });
      const data = (await res.json()) as { ok: boolean; error?: string };
      if (!data.ok) throw new Error(data.error || 'Something went wrong');
      track('cta_click', { cta: 'Lead Submit', location: 'Hero Chat' });
      onDone(name.trim());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setBusy(false);
    }
  }

  const methods: { id: Method; label: string }[] = [
    { id: 'whatsapp', label: 'WhatsApp' },
    { id: 'phone', label: 'Phone' },
    { id: 'messenger', label: 'Messenger' },
  ];

  return (
    <form
      onSubmit={submit}
      className="border-royale-gold/40 bg-royale-surface ml-12 flex flex-col gap-3 rounded-2xl border p-4"
      aria-label="Claim your free play bonus"
    >
      <label className="text-royale-text flex flex-col gap-1 text-sm font-semibold">
        Your name
        <input
          required
          minLength={2}
          maxLength={80}
          value={name}
          onChange={(e) => setName(e.target.value)}
          autoComplete="given-name"
          className="royale-input"
          placeholder="e.g. Alex"
        />
      </label>
      <fieldset className="flex flex-col gap-1">
        <legend className="text-royale-text mb-1 text-sm font-semibold">
          Best way to reach you
        </legend>
        <div className="flex flex-wrap gap-2" role="radiogroup">
          {methods.map((m) => (
            <button
              key={m.id}
              type="button"
              role="radio"
              aria-checked={method === m.id}
              onClick={() => setMethod(m.id)}
              className={`rounded-full border px-3 py-1.5 text-sm font-semibold transition-colors ${
                method === m.id
                  ? 'border-royale-gold bg-royale-gold/15 text-royale-gold'
                  : 'border-royale-border text-royale-muted hover:text-royale-text'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </fieldset>
      <label className="text-royale-text flex flex-col gap-1 text-sm font-semibold">
        {method === 'messenger'
          ? 'Messenger name / handle'
          : `${method === 'whatsapp' ? 'WhatsApp' : 'Phone'} number`}
        <input
          required
          value={contact}
          onChange={(e) => setContact(e.target.value)}
          inputMode={method === 'messenger' ? 'text' : 'tel'}
          autoComplete={method === 'messenger' ? 'off' : 'tel'}
          className="royale-input"
          placeholder={method === 'messenger' ? '@yourname' : '+1 555 123 4567'}
        />
      </label>
      {error && (
        <p role="alert" className="text-sm font-semibold text-[var(--danger-text)]">
          {error}
        </p>
      )}
      <button type="submit" disabled={busy} className="royale-btn-gold justify-center py-3">
        <Send className="h-4 w-4" aria-hidden /> {busy ? 'Sending…' : 'Claim my bonus'}
      </button>
      <p className="text-royale-muted text-xs">
        18+ only. We only use this to set up your account.
      </p>
    </form>
  );
}

export function ChatHero() {
  const reduced = usePrefersReducedMotion();
  const [typed, setTyped] = useState(0);
  const [selected, setSelected] = useState<HomeGame | null>(null);
  const [step, setStep] = useState<'card' | 'form' | 'done'>('card');
  const [leadName, setLeadName] = useState('');
  const replyRef = useRef<HTMLDivElement>(null);

  const done = reduced || typed >= GREETING.length;

  useEffect(() => {
    if (reduced || typed >= GREETING.length) return;
    const t = setTimeout(() => setTyped((n) => n + 1), typed === 0 ? 450 : 32);
    return () => clearTimeout(t);
  }, [typed, reduced]);

  function pick(g: HomeGame) {
    setSelected(g);
    setStep('card');
    track('cta_click', { cta: `Chat pick ${g.name}`, location: 'Hero Chat' });
    requestAnimationFrame(() =>
      replyRef.current?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'nearest' }),
    );
  }

  return (
    <div
      id="chat"
      className="royale-panel relative flex flex-col gap-4 rounded-3xl p-4 sm:p-6"
      aria-label="Chat with our host"
    >
      <div className="border-royale-border flex items-center gap-2 border-b pb-3 text-sm">
        <span
          className="h-2.5 w-2.5 rounded-full bg-[var(--success)] shadow-[0_0_10px_var(--success)]"
          aria-hidden
        />
        <span className="text-royale-text font-bold">99sweepstakes Host</span>
        <span className="text-royale-muted">· 24/7 support</span>
      </div>

      <HostBubble label={GREETING}>
        <span aria-hidden>{reduced ? GREETING : GREETING.slice(0, typed)}</span>
        {!done && <span className="royale-caret" aria-hidden />}
      </HostBubble>

      <div
        role="listbox"
        aria-label="Choose a game"
        className={`grid grid-cols-4 gap-2 sm:grid-cols-5 lg:grid-cols-5 ${done ? 'royale-fade-in' : 'invisible'}`}
      >
        {homeGames.map((g, i) => {
          const isSel = selected?.id === g.id;
          return (
            <button
              key={g.id}
              type="button"
              role="option"
              aria-selected={isSel}
              aria-label={`Play ${g.name}`}
              onClick={() => pick(g)}
              className={`group flex flex-col items-center gap-1 rounded-2xl p-1 transition-transform motion-safe:hover:-translate-y-0.5 ${
                isSel ? 'bg-royale-gold/15 ring-royale-gold ring-2' : ''
              }`}
            >
              <GameTile game={g} sizes="80px" priority={i < 8} className="w-full" />
              <span className="text-royale-text text-center text-[11px] leading-tight font-semibold">
                {g.name}
              </span>
            </button>
          );
        })}
      </div>

      <div ref={replyRef} aria-live="polite" className="flex flex-col gap-4">
        {selected && (
          <>
            <UserBubble>I want to play {selected.name}!</UserBubble>
            <HostBubble>
              <p>
                Great pick! <strong className="text-royale-gold">{selected.name}</strong> is ready
                for you.
              </p>
              <div className="border-royale-border bg-royale-midnight/60 mt-3 flex items-center gap-3 rounded-xl border p-2.5">
                <GameTile game={selected} sizes="64px" className="w-16 shrink-0" />
                <div className="min-w-0">
                  <p className="font-['Outfit'] text-lg font-black text-white">{selected.name}</p>
                  {selected.formerly && (
                    <p className="text-royale-muted text-xs">formerly {selected.formerly}</p>
                  )}
                </div>
              </div>
              <Link
                href={gamePageHref(selected)}
                className="royale-btn-gold mt-3 w-full justify-center py-3.5 text-lg"
                onClick={() =>
                  track('cta_click', { cta: `Play ${selected.name}`, location: 'Hero Chat' })
                }
              >
                <Play className="h-5 w-5 fill-current" aria-hidden /> Play Now
              </Link>
              {step === 'card' && (
                <button
                  type="button"
                  onClick={() => setStep('form')}
                  className="border-royale-magenta/60 text-royale-text hover:bg-royale-magenta/15 mt-2 flex w-full items-center justify-center gap-2 rounded-full border px-4 py-2.5 text-sm font-bold"
                >
                  <Gift className="text-royale-magenta h-4 w-4" aria-hidden /> Claim your free play
                  bonus
                </button>
              )}
            </HostBubble>
            {step === 'form' && (
              <LeadForm
                game={selected}
                onDone={(n) => {
                  setLeadName(n);
                  setStep('done');
                }}
              />
            )}
            {step === 'done' && (
              <HostBubble>
                <p className="flex items-start gap-2">
                  <CheckCircle2
                    className="mt-0.5 h-5 w-5 shrink-0 text-[var(--success)]"
                    aria-hidden
                  />
                  <span>
                    Thanks {leadName}! You&apos;re on the list. Our team will message you shortly to
                    set up your {selected.name} account and bonus.
                  </span>
                </p>
              </HostBubble>
            )}
          </>
        )}
      </div>
    </div>
  );
}
