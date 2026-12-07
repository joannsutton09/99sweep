'use client';

import React, { useMemo, useState } from 'react';
import { SearchInput } from '@/components/ui/search-input';
import { GameCard, GameItem } from '@/components/game/game-card';
import { searchGames } from '@/lib/games';
import { useSwrFetch } from '@/lib/swr-cache';

interface UapiCatalogueEntry {
  code: string;
  slug: string;
  name: string;
  category?: string;
  logo_url?: string;
}

interface GamesApiResponse {
  success?: boolean;
  source?: 'uapi' | 'local_fallback';
  data?: UapiCatalogueEntry[];
  message?: string;
  error?: string;
}

export const GamesCatalogueView: React.FC = () => {
  const [query, setQuery] = useState('');
  const { data: res, error, isLoading } = useSwrFetch<GamesApiResponse>('/api/uapi/games', {
    dedupingIntervalMs: 60_000,
  });

  const status: 'loading' | 'uapi' | 'local_fallback' | 'error' = isLoading
    ? 'loading'
    : error || (res && !res.success)
      ? 'error'
      : res?.source === 'local_fallback'
        ? 'local_fallback'
        : res?.source === 'uapi'
          ? 'uapi'
          : 'loading';

  const errorMsg = error || res?.message || res?.error || null;

  const games = useMemo(() => {
    if (status === 'loading' || status === 'error') return [];
    if (status === 'local_fallback') return searchGames(query);

    const localBySlug = new Map(searchGames('').map((g) => [g.slug, g]));
    const q = query.toLowerCase().trim();

    return (res?.data ?? [])
      .filter((ug) => !q || ug.name.toLowerCase().includes(q) || ug.code.toLowerCase().includes(q))
      .map((ug): GameItem => {
        const local = localBySlug.get(ug.slug);
        return {
          slug: ug.slug,
          title: ug.name,
          description: ug.category || local?.description || 'Sweepstakes game',
          logo: ug.logo_url || local?.logo,
          tileBg: local?.tileBg ?? '#f7f7f7',
        };
      });
  }, [query, status, res?.data]);

  return (
    <>
      <div className="glass-card mb-10 flex flex-col items-center justify-between gap-4 rounded-[24px] p-6 sm:flex-row">
        <p className="font-['Inter'] text-[15px] text-[var(--text-body)]" aria-live="polite">
          {status === 'loading'
            ? 'Loading games...'
            : query
              ? `${games.length} matching games`
              : 'Pick a game to see its details and rules'}
        </p>
        <div className="w-full sm:w-72">
          <SearchInput
            value={query}
            onChange={setQuery}
            onClear={() => setQuery('')}
            placeholder="Search games..."
            className="h-11 w-full"
          />
        </div>
      </div>

      {status === 'loading' ? (
        <div className="grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="royale-card flex animate-pulse flex-col rounded-2xl p-3">
              <div className="aspect-square w-full rounded-xl bg-white/10" />
              <div className="mt-3 h-5 w-2/3 rounded bg-white/10" />
              <div className="mt-3 h-10 w-full rounded-xl bg-white/10" />
              <div className="mt-2 h-9 w-full rounded-xl bg-white/10" />
            </div>
          ))}
        </div>
      ) : status === 'error' ? (
        <div className="glass-card my-12 flex flex-col items-center justify-center rounded-[24px] px-6 py-16 text-center">
          <p className="font-['Outfit'] text-2xl font-bold text-[var(--text-heading)]">
            Unable to load games
          </p>
          <p className="mt-2 font-['Inter'] text-sm text-[var(--text-muted)]">{errorMsg}</p>
        </div>
      ) : games.length > 0 ? (
        <div className="grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
          {games.map((game) => (
            <GameCard key={game.slug} game={game} variant="catalogue" />
          ))}
        </div>
      ) : (
        <div className="glass-card my-12 flex flex-col items-center justify-center rounded-[24px] px-6 py-16 text-center">
          <p className="font-['Outfit'] text-2xl font-bold text-[var(--text-heading)]">
            No games match your search.
          </p>
          <button
            onClick={() => setQuery('')}
            className="royale-btn-gold mt-6 min-h-[48px] px-7 text-[15px]"
          >
            Show all games
          </button>
        </div>
      )}
    </>
  );
};
