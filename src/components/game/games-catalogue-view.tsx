'use client';

import React, { useEffect, useState } from 'react';
import { SearchInput } from '@/components/ui/search-input';
import { GameCard, type GameItem } from '@/components/game/game-card';
import { gamesCatalogue } from '@/content/games-data';

/**
 * Searchable game grid. Shows API-allowed games when the Gateway API is configured,
 * or the default static gamesCatalogue when not configured.
 */
export const GamesCatalogueView: React.FC = () => {
  const [query, setQuery] = useState('');
  const [sourceGames, setSourceGames] = useState<GameItem[]>(gamesCatalogue);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/games')
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { source?: string; games?: GameItem[] } | null) => {
        if (!cancelled && data?.source === 'gateway' && Array.isArray(data.games)) {
          setSourceGames(data.games);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const q = query.trim().toLowerCase();
  const games = q
    ? sourceGames.filter(
        (g) =>
          g.title.toLowerCase().includes(q) ||
          (g.description ?? '').toLowerCase().includes(q),
      )
    : sourceGames;

  return (
    <>
      <div className="glass-card mb-8 flex flex-col items-center justify-between gap-3 rounded-[24px] p-4 sm:mb-10 sm:flex-row sm:gap-4 sm:p-6">
        <p className="font-['Inter'] text-[15px] text-[var(--text-body)]" aria-live="polite">
          {query
            ? `${games.length} matching games`
            : 'Pick a game: create your login and manage credits right on the game page'}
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

      {games.length > 0 ? (
        <div className="grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
          {games.map((game, i) => (
            <GameCard key={game.slug} game={game} variant="catalogue" priority={!query && i < 2} />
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
