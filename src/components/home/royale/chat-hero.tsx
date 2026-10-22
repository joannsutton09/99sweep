'use client';

import React, { useEffect, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Gift, Play, CheckCircle2 } from 'lucide-react';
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

/** Types the greeting in a few chunks (≈12 renders, then stops for good). */
function TypedGreeting() {
  const reduced = usePrefersReducedMotion();
  const [n, setN] = useState(0);
  useEffect(() => {
    if (reduced || n >= GREETING.length) return;
    const t = setTimeout(() => setN((v) => Math.min(GREETING.length, v + 4)), n === 0 ? 300 : 55);
    return () => clearTimeout(t);
  }, [n, reduced]);
  const shown = reduced ? GREETING : GREETING.slice(0, n);
  return (
    <>
      <span className="sr-only">{GREETING}</span>
      <span aria-hidden>
        {shown}
        {!reduced && n < GREETING.length && <span className="royale-caret" />}
        {/* reserve the final width so the bubble never resizes */}
        <span className="invisible">{GREETING.slice(shown.length)}</span>
      </span>
    </>
  );
}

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
      <label htmlFor="lead-wa" className="flex items-center gap-1.5 text-sm font-bold">
        <Gift className="text-royale-gold h-4 w-4" aria-hidden /> Claim your free play bonus
      </label>
      <div className="flex gap-2">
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
      className="royale-panel flex min-w-0 scroll-mt-28 flex-col gap-3 rounded-3xl p-3.5 text-white sm:p-5 lg:max-h-[calc(100vh-150px)]"
      aria-label="Chat with our host"
    >
      <div className="flex items-start gap-2.5">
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
          <TypedGreeting />
        </div>
      </div>

      <div
        role="listbox"
        aria-label="Choose a game"
        aria-orientation="horizontal"
        className="royale-chips -mx-3.5 flex snap-x gap-2 overflow-x-auto px-3.5 pt-1 pb-1 sm:mx-0 sm:grid sm:grid-cols-7 sm:overflow-visible sm:px-0"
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
              className={`flex w-[64px] shrink-0 snap-start flex-col items-center gap-1 rounded-xl p-1 sm:w-auto ${
                isSel ? 'bg-royale-gold/25 ring-royale-gold ring-2' : ''
              }`}
            >
              <GameTile game={g} sizes="64px" priority={i < 5} className="w-full rounded-xl" />
              <span className="w-full truncate text-center text-[10px] leading-tight font-semibold">
                {g.name}
              </span>
            </button>
          );
        })}
      </div>

      {/* Fixed-height reply area: selecting a game never pushes the page around */}
      <div
        aria-live="polite"
        className="flex min-h-[156px] flex-col justify-center gap-2.5 rounded-2xl bg-[#2a1060]/70 p-3"
      >
        {selected ? (
          <>
            <div className="flex items-center gap-3">
              <GameTile game={selected} sizes="48px" className="w-12 shrink-0 rounded-lg" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-['Outfit'] text-base leading-tight sm:text-lg font-black">
                  {selected.name}
                </p>
                <p className="text-royale-muted truncate text-xs">
                  {selected.formerly
                    ? `formerly ${selected.formerly}`
                    : 'Great pick, ready when you are'}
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
            <LeadRow key={selected.id} game={selected} />
          </>
        ) : (
          <p className="text-royale-muted text-center text-sm font-semibold">
            Tap a game above to get your Play Now link and free play bonus.
          </p>
        )}
      </div>
    </div>
  );
}
