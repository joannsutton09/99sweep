'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { SearchInput } from '@/components/ui/search-input';
import { GameCard, GameItem } from '@/components/game/game-card';
import { PlayModal } from '@/components/game/play-modal';
import { searchGames } from '@/lib/games';

interface UapiCatalogueEntry {
  code: string;
  slug: string;
  name: string;
  category?: string;
  logo_url?: string;
}

export const GamesCatalogueView: React.FC = () => {
  const [query, setQuery] = useState('');
  const [selectedGame, setSelectedGame] = useState<GameItem | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [status, setStatus] = useState<'loading' | 'uapi' | 'local_fallback' | 'error'>('loading');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [uapiGames, setUapiGames] = useState<UapiCatalogueEntry[]>([]);

  useEffect(() => {
    let active = true;
    fetch('/api/uapi/games')
      .then(async (r) => {
        const res = await r.json().catch(() => null);
        if (!active) return;
        if (r.ok && res?.success && res.source === 'uapi' && Array.isArray(res.data)) {
          setUapiGames(res.data);
          setStatus('uapi');
        } else if (r.ok && res?.success && res.source === 'local_fallback') {
          setStatus('local_fallback');
        } else {
          setErrorMsg(res?.message || res?.error || `UApi returned HTTP ${r.status}`);
          setStatus('error');
        }
      })
      .catch((err) => {
        if (!active) return;
        setErrorMsg((err as Error)?.message || 'Failed to load games from UApi.');
        setStatus('error');
      });
    return () => {
      active = false;
    };
  }, []);

  const games = useMemo(() => {
    if (status === 'loading' || status === 'error') return [];
    if (status === 'local_fallback') return searchGames(query);

    const localBySlug = new Map(searchGames('').map((g) => [g.slug, g]));
    const q = query.toLowerCase().trim();

    return uapiGames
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
  }, [query, status, uapiGames]);

  return (
    <>
      <div className="glass-card mb-10 flex flex-col items-center justify-between gap-4 rounded-[24px] p-6 sm:flex-row">
        <p className="font-['Inter'] text-[15px] text-[var(--text-body)]" aria-live="polite">
          {status === 'loading'
            ? 'Loading active games...'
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
        <div className="glass-card my-12 flex flex-col items-center justify-center rounded-[24px] px-6 py-16 text-center">
          <p className="font-['Outfit'] text-xl font-bold text-[var(--text-heading)]">
            Fetching games from UApi...
          </p>
        </div>
      ) : status === 'error' ? (
        <div className="glass-card my-12 flex flex-col items-center justify-center rounded-[24px] px-6 py-16 text-center">
          <p className="font-['Outfit'] text-2xl font-bold text-[var(--text-heading)]">
            Unable to load UApi games
          </p>
          <p className="mt-2 font-['Inter'] text-sm text-[var(--text-muted)]">{errorMsg}</p>
        </div>
      ) : games.length > 0 ? (
        <div className="grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
          {games.map((game) => (
            <GameCard
              key={game.slug}
              game={game}
              variant="catalogue"
              onPlay={(g) => {
                setSelectedGame(g);
                setIsModalOpen(true);
              }}
            />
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

      <PlayModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        gameTitle={selectedGame?.title}
        isLoggedIn={false}
      />
    </>
  );
};
