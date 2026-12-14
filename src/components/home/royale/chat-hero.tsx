'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Gift, Play, CheckCircle2, ArrowLeft, ShieldCheck } from 'lucide-react';
import { homeGames, gamePageHref, type HomeGame } from '@/content/home-games';
import { GameTile } from './game-tile';
import { track } from '@/lib/analytics';
import { playWinChime } from '@/lib/win-chime';

const GREETING = 'Tap Any Game to get free credits and start playing';
/** Same rule as the /api/lead schema, so the visitor sees the error before submitting. */
const WHATSAPP_RE = /^\+?[0-9 ()-]{7,20}$/;
const WHATSAPP_ERROR = 'Please enter a valid WhatsApp number, e.g. +1 555 123 4567';

export function LeadRow({
  game,
  location = 'Hero Chat',
  inputId = 'lead-wa',
}: {
  game: Pick<HomeGame, 'id' | 'name'>;
  location?: string;
  inputId?: string;
}) {
  const [whatsapp, setWhatsapp] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [started, setStarted] = useState(false);
  const errId = `${inputId}-err`;
  const trustId = `${inputId}-trust`;

  function markStarted() {
    if (started) return;
    setStarted(true);
    track('lead_form', { step: 'start', game: game.id, location });
  }

  function validate(value: string) {
    return WHATSAPP_RE.test(value.trim()) ? '' : WHATSAPP_ERROR;
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const clientError = validate(whatsapp);
    if (clientError) {
      setError(clientError);
      track('lead_form', { step: 'error', game: game.id, location, error: 'invalid_number' });
      document.getElementById(inputId)?.focus();
      return;
    }
    setError('');
    setBusy(true);
    try {
      const res = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ whatsapp, game: game.id }),
      });
      const data = (await res.json()) as { ok: boolean; error?: string };
      if (!data.ok) throw new Error(data.error || 'Something went wrong');
      track('cta_click', { cta: 'Lead Submit', location });
      track('lead_form', { step: 'submit', game: game.id, location });
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
      track('lead_form', { step: 'error', game: game.id, location, error: 'server' });
    } finally {
      setBusy(false);
    }
  }

  if (done)
    return (
      <p
        role="status"
        className="flex items-center gap-2 rounded-2xl bg-white/12 px-3 py-2.5 text-sm font-semibold"
      >
        <CheckCircle2 className="h-5 w-5 shrink-0 text-[#4dffb8]" aria-hidden />
        Thanks! We&apos;ll WhatsApp you shortly to set up {game.name} and your bonus.
      </p>
    );

  return (
    <form
      onSubmit={submit}
      noValidate
      aria-label={`Get your ${game.name} login`}
      className="flex flex-col gap-1.5"
    >
      <label htmlFor={inputId} className="sr-only">
        Your WhatsApp number, so our team can set up your {game.name} login
      </label>
      <div className="flex items-center gap-2">
        <Gift className="text-royale-gold hidden h-5 w-5 shrink-0 sm:block" aria-hidden />
        <input type="hidden" name="game" value={game.id} />
        <input
          id={inputId}
          name="whatsapp"
          required
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          value={whatsapp}
          onFocus={markStarted}
          onChange={(e) => {
            setWhatsapp(e.target.value);
            markStarted();
            if (error) setError(validate(e.target.value));
          }}
          onBlur={() => whatsapp.trim() && setError(validate(whatsapp))}
          placeholder="WhatsApp number"
          aria-invalid={!!error}
          aria-describedby={error ? `${errId} ${trustId}` : trustId}
          className="royale-input min-h-[44px] flex-1"
        />
        <button
          type="submit"
          disabled={busy}
          className="royale-btn-gold min-h-[44px] shrink-0 px-4 py-2 text-sm"
        >
          {busy ? 'Sending…' : 'Get Login'}
        </button>
      </div>
      {error && (
        <p id={errId} role="alert" className="text-xs font-semibold text-[#ffd0d6]">
          {error}
        </p>
      )}
      <p id={trustId} className="text-royale-muted flex items-start gap-1.5 text-xs leading-snug">
        <ShieldCheck className="text-royale-gold mt-px h-3.5 w-3.5 shrink-0" aria-hidden />
        No sign-up or password needed. Our team messages you on WhatsApp to set up your login.
      </p>
    </form>
  );
}

export function ChatHero() {
  const [selected, setSelected] = useState<HomeGame | null>(null);

  function pick(g: HomeGame) {
    setSelected(g);
    playWinChime();
    if (window.innerWidth < 1024)
      document.getElementById('chat')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    track('cta_click', { cta: `Chat pick ${g.name}`, location: 'Hero Chat' });
  }

  return (
    <div
      id="chat"
      className="royale-panel flex min-w-0 scroll-mt-28 flex-col gap-3 rounded-3xl p-2.5 text-white sm:p-5"
      aria-label="Chat with our host"
    >
      <div className={`hidden items-start gap-2.5 ${selected ? '' : 'sm:flex'}`}>
        <div className="ring-royale-gold relative h-9 w-9 shrink-0 overflow-hidden rounded-full bg-[#36167a] ring-2">
          <Image
            src="/brand/99-mark-small@2x.webp"
            alt=""
            fill
            sizes="36px"
            className="object-contain p-1"
          />
        </div>
        <div className="rounded-2xl rounded-tl-md bg-white px-3.5 py-2 text-[15px] leading-snug font-semibold text-[#36167a]">
          {GREETING}
        </div>
      </div>

      {selected ? (
        <div
          key={selected.id}
          className="royale-fade-in flex flex-col items-center gap-4 py-2 text-center lg:grid lg:grid-cols-[auto_1fr] lg:items-center lg:gap-x-6 lg:gap-y-3 lg:text-left"
        >
          <button
            type="button"
            onClick={() => setSelected(null)}
            className="self-start text-sm font-semibold text-white/80 hover:text-white lg:col-span-2 lg:justify-self-start"
          >
            <ArrowLeft className="mr-1 inline h-4 w-4" aria-hidden /> All games
          </button>
          <span className="royale-pop rounded-full bg-[#4dffb8]/20 px-3 py-1 text-xs font-extrabold tracking-wide text-[#4dffb8] uppercase lg:col-span-2 lg:justify-self-start">
            🎉 Free play unlocked!
          </span>
          <div className="relative lg:row-span-4">
            <span aria-hidden className="royale-sparkle absolute -top-3 -left-4 text-2xl">
              ✨
            </span>
            <span
              aria-hidden
              className="royale-sparkle absolute top-6 -right-4 text-xl [animation-delay:.4s]"
            >
              ⭐
            </span>
            <span
              aria-hidden
              className="royale-sparkle absolute -bottom-2 -left-3 text-lg [animation-delay:.8s]"
            >
              💰
            </span>
            <span
              aria-hidden
              className="royale-sparkle absolute -right-3 -bottom-3 text-2xl [animation-delay:1.2s]"
            >
              ✨
            </span>
            <GameTile
              hero
              game={selected}
              sizes="200px"
              priority
              className="w-[170px] rounded-2xl shadow-[0_0_30px_rgba(255,210,63,.45)] sm:w-[200px] lg:w-[150px]"
            />
          </div>
          <p className="font-['Outfit'] text-2xl font-black sm:text-3xl">{selected.name}</p>
          <p className="royale-text-gradient -mt-2 font-['Outfit'] text-lg font-extrabold">
            Big wins await!
          </p>
          <ul className="flex flex-wrap justify-center gap-2 text-xs font-bold text-white lg:justify-start">
            <li className="rounded-full bg-white/12 px-2.5 py-1">🎁 Free credits ready</li>
            <li className="rounded-full bg-white/12 px-2.5 py-1">⚡ Instant setup</li>
            <li className="rounded-full bg-white/12 px-2.5 py-1">🔥 Hot jackpots</li>
          </ul>
          <Link
            href={gamePageHref(selected)}
            className="royale-btn-gold w-full max-w-[340px] justify-center py-4 text-xl lg:col-span-2 lg:max-w-none lg:py-3"
            onClick={() =>
              track('cta_click', { cta: `Play ${selected.name}`, location: 'Hero Chat' })
            }
          >
            <Play className="h-6 w-6 fill-current" aria-hidden /> Play Now
          </Link>
          <div className="w-full max-w-[340px] lg:col-span-2 lg:max-w-none" aria-live="polite">
            <LeadRow game={selected} />
          </div>
        </div>
      ) : (
        <div
          role="listbox"
          aria-label="Choose a game"
          className="grid grid-cols-4 gap-x-1.5 gap-y-2 sm:flex sm:flex-wrap sm:justify-center sm:gap-2"
        >
          {homeGames.map((g, i) => (
            <button
              key={g.id}
              type="button"
              role="option"
              aria-selected={false}
              aria-label={g.name}
              onClick={() => pick(g)}
              className="flex w-full min-w-0 flex-col items-center gap-1 rounded-xl p-1 sm:w-[92px]"
            >
              <GameTile
                hero
                game={g}
                sizes="(min-width: 640px) 92px, 80px"
                priority={i < 5}
                className="w-full rounded-xl"
              />
              <span className="w-full text-center text-[11px] leading-[1.25] font-semibold break-words whitespace-normal sm:min-h-[2.5em] sm:text-xs">
                {g.name}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
