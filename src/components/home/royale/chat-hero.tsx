'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Gift, Play, CheckCircle2 } from 'lucide-react';
import { homeGames, gamePageHref, type HomeGame } from '@/content/home-games';
import { GameTile } from './game-tile';
import { track } from '@/lib/analytics';

const GREETING = 'Tap Any Game to get free credits and start playing';
function LeadRow({ game }: { game: HomeGame }) {
  const [whatsapp, setWhatsapp] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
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
      track('cta_click', { cta: 'Lead Submit', location: 'Hero Chat' });
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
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
      aria-label="Claim your free play bonus"
      className="flex flex-col gap-1.5"
    >
      <label htmlFor="lead-wa" className="sr-only">
        WhatsApp number to claim your free play bonus
      </label>
      <div className="flex items-center gap-2">
        <Gift className="text-royale-gold h-5 w-5 shrink-0" aria-hidden />
        <input type="hidden" name="game" value={game.id} />
        <input
          id="lead-wa"
          name="whatsapp"
          required
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          value={whatsapp}
          onChange={(e) => setWhatsapp(e.target.value)}
          placeholder="WhatsApp number"
          aria-invalid={!!error}
          aria-describedby={error ? 'lead-err' : undefined}
          className="royale-input flex-1"
        />
        <button
          type="submit"
          disabled={busy}
          className="royale-btn-gold shrink-0 px-4 py-2 text-sm"
        >
          {busy ? 'Sending…' : 'Claim'}
        </button>
      </div>
      {error && (
        <p id="lead-err" role="alert" className="text-xs font-semibold text-[#ffd0d6]">
          {error}
        </p>
      )}
    </form>
  );
}

export function ChatHero() {
  const [selected, setSelected] = useState<HomeGame | null>(null);

  function pick(g: HomeGame) {
    setSelected(g);
    track('cta_click', { cta: `Chat pick ${g.name}`, location: 'Hero Chat' });
  }

  return (
    <div
      id="chat"
      className="royale-panel flex min-w-0 scroll-mt-28 flex-col gap-3 rounded-3xl p-2.5 text-white sm:p-5 lg:max-h-[calc(100vh-150px)]"
      aria-label="Chat with our host"
    >
      <div className="hidden items-start gap-2.5 sm:flex">
        <div className="ring-royale-gold relative h-9 w-9 shrink-0 overflow-hidden rounded-full bg-[#2a1060] ring-2">
          <Image
            src="/brand/99-mark-small@2x.webp"
            alt=""
            fill
            sizes="36px"
            className="object-contain p-1"
          />
        </div>
        <div className="rounded-2xl rounded-tl-md bg-white px-3.5 py-2 text-[15px] leading-snug font-semibold text-[#2a1060]">
          {GREETING}
        </div>
      </div>

      <div
        role="listbox"
        aria-label="Choose a game"
                className="grid grid-cols-4 gap-x-1.5 gap-y-2 sm:flex sm:flex-wrap sm:justify-center sm:gap-2"
      >
        {homeGames.map((g, i) => {
          const isSel = selected?.id === g.id;
          return (
            <button
              key={g.id}
              type="button"
              role="option"
              aria-selected={isSel}
              aria-label={g.name}
              onClick={() => pick(g)}
              className={`flex w-full min-w-0 flex-col items-center gap-1 rounded-xl p-1 sm:w-[106px] ${
                isSel ? 'bg-royale-gold/25 ring-royale-gold ring-2' : ''
              }`}
            >
              <GameTile game={g} sizes="(min-width: 640px) 106px, 80px" priority={i < 5} className="w-full rounded-xl" />
              <span className="w-full text-center sm:min-h-[2.5em] text-[11px] leading-[1.25] font-semibold break-words whitespace-normal sm:text-xs">
                {g.name}
              </span>
            </button>
          );
        })}
      </div>

      <div aria-live="polite">
        {selected && (
          <div
            key={selected.id}
            className="royale-fade-in flex flex-col gap-2.5 rounded-2xl bg-[#2a1060]/70 p-3"
          >
            <div className="flex items-center gap-3">
              <GameTile game={selected} sizes="48px" className="w-12 shrink-0 rounded-lg" />
              <div className="min-w-0 flex-1">
                <p className="font-['Outfit'] text-base leading-tight font-black sm:text-lg">
                  {selected.name}
                </p>
              </div>
              <Link
                href={gamePageHref(selected)}
                className="royale-btn-gold shrink-0 px-3.5 py-2.5 text-sm sm:px-4 sm:text-base"
                onClick={() =>
                  track('cta_click', { cta: `Play ${selected.name}`, location: 'Hero Chat' })
                }
              >
                <Play className="h-4 w-4 fill-current" aria-hidden /> Play Now
              </Link>
            </div>
            <LeadRow game={selected} />
          </div>
        )}
      </div>
    </div>
  );
}
