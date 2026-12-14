'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Play, CheckCircle2, ArrowLeft, ShieldCheck } from 'lucide-react';
import { homeGames, gamePageHref, type HomeGame } from '@/content/home-games';
import { GameTile } from './game-tile';
import { track } from '@/lib/analytics';
import { playWinChime } from '@/lib/win-chime';
import { checkLead, checkPhone, MESSAGE_MAX, type LeadField } from '@/lib/lead-validation';

const GREETING = 'Tap Any Game to get free credits and start playing';

export function LeadRow({
  game,
  location = 'Hero Chat',
  inputId = 'lead-wa',
}: {
  game: Pick<HomeGame, 'id' | 'name'>;
  location?: string;
  inputId?: string;
}) {
  const [name, setName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [showOptional, setShowOptional] = useState(false);
  const [error, setError] = useState('');
  const [errorField, setErrorField] = useState<LeadField | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [started, setStarted] = useState(false);
  const errId = `${inputId}-err`;
  const trustId = `${inputId}-trust`;
  const nameId = `${inputId}-name`;
  const emailId = `${inputId}-email`;
  const msgId = `${inputId}-msg`;

  function markStarted() {
    if (started) return;
    setStarted(true);
    track('lead_form', { step: 'start', game: game.id, location });
  }

  function fieldId(field: LeadField) {
    return field === 'name' ? nameId : field === 'email' ? emailId : field === 'message' ? msgId : inputId;
  }

  function showError(field: LeadField, msg: string, reason: string) {
    if (field === 'email' || field === 'message') setShowOptional(true);
    setErrorField(field);
    setError(msg);
    track('lead_form', { step: 'error', game: game.id, location, error: reason });
    setTimeout(() => document.getElementById(fieldId(field))?.focus(), 0);
  }

  function clearIf(field: LeadField) {
    if (errorField === field) {
      setError('');
      setErrorField(null);
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const checked = checkLead({ name, whatsapp, email, message });
    if (!checked.ok) {
      showError(checked.field, checked.error, `invalid_${checked.field}`);
      return;
    }
    setError('');
    setErrorField(null);
    setBusy(true);
    try {
      const res = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          whatsapp,
          email,
          message,
          game: game.id,
        }),
      });
      const data = (await res.json()) as {
        ok: boolean;
        error?: string;
        field?: LeadField;
      };
      if (!data.ok) {
        setBusy(false);
        showError(data.field ?? 'whatsapp', data.error || 'Something went wrong', 'server_rejected');
        return;
      }
      track('cta_click', { cta: 'Lead Submit', location });
      track('lead_form', { step: 'submit', game: game.id, location });
      setDone(true);
    } catch (err) {
      setErrorField(null);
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
        Thanks{name.trim() ? `, ${name.trim()}` : ''}! We&apos;ll WhatsApp you shortly to set up{' '}
        {game.name} and your bonus.
      </p>
    );

  const invalid = (field: LeadField) => errorField === field;
  const describedBy = (field: LeadField) =>
    errorField === field ? `${errId} ${trustId}` : trustId;
  const errorLine = error && (
    <p id={errId} role="alert" className="text-xs font-semibold text-[#ffd0d6]">
      {error}
    </p>
  );

  return (
    <form
      onSubmit={submit}
      noValidate
      aria-label={`Get your ${game.name} login`}
      className="flex flex-col gap-2 text-left"
    >
      <input type="hidden" name="game" value={game.id} />

      <label htmlFor={nameId} className="sr-only">
        Your name
      </label>
      <input
        id={nameId}
        name="name"
        required
        type="text"
        autoComplete="name"
        maxLength={60}
        value={name}
        onFocus={markStarted}
        onChange={(e) => {
          setName(e.target.value);
          markStarted();
          clearIf('name');
        }}
        placeholder="Your name"
        aria-invalid={invalid('name')}
        aria-describedby={describedBy('name')}
        className="royale-input min-h-[44px] w-full"
      />
      {invalid('name') && errorLine}

      <label htmlFor={inputId} className="sr-only">
        Your WhatsApp number with country code, so our team can set up your {game.name} login
      </label>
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
          clearIf('whatsapp');
        }}
        onBlur={() => {
          if (!whatsapp.trim()) return;
          const c = checkPhone(whatsapp);
          if (!c.ok) {
            setErrorField('whatsapp');
            setError(c.error);
          }
        }}
        placeholder="WhatsApp with country code, e.g. +1…"
        aria-invalid={invalid('whatsapp')}
        aria-describedby={describedBy('whatsapp')}
        className="royale-input min-h-[44px] w-full"
      />
      {(invalid('whatsapp') || (!errorField && error)) && errorLine}

      {!showOptional ? (
        <button
          type="button"
          onClick={() => setShowOptional(true)}
          className="inline-flex min-h-[44px] items-center self-start px-1 text-xs font-semibold text-white/85 underline underline-offset-4 hover:text-white"
          aria-expanded={false}
        >
          + Add email or a message (optional)
        </button>
      ) : (
        <>
          <label htmlFor={emailId} className="sr-only">
            Email (optional)
          </label>
          <input
            id={emailId}
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            maxLength={120}
            value={email}
            onFocus={markStarted}
            onChange={(e) => {
              setEmail(e.target.value);
              clearIf('email');
            }}
            placeholder="Email (optional)"
            aria-invalid={invalid('email')}
            aria-describedby={describedBy('email')}
            className="royale-input min-h-[44px] w-full"
          />
          {invalid('email') && errorLine}

          <label htmlFor={msgId} className="sr-only">
            Message (optional)
          </label>
          <textarea
            id={msgId}
            name="message"
            rows={2}
            maxLength={MESSAGE_MAX}
            value={message}
            onFocus={markStarted}
            onChange={(e) => {
              setMessage(e.target.value);
              clearIf('message');
            }}
            placeholder="Message (optional)"
            aria-invalid={invalid('message')}
            aria-describedby={describedBy('message')}
            className="royale-input field-sizing-content max-h-[160px] min-h-[64px] w-full resize-none !rounded-2xl py-2.5"
          />
          {invalid('message') && errorLine}
        </>
      )}

      <button
        type="submit"
        disabled={busy}
        className="royale-btn-gold min-h-[44px] w-full justify-center px-4 py-2 text-sm"
      >
        {busy ? 'Sending…' : 'Get Login'}
      </button>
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
