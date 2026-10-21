'use client';

import React, { useState } from 'react';
import { SearchInput } from '@/components/ui/search-input';
import { GameCard, GameItem } from '@/components/game/game-card';
import { PlayModal } from '@/components/game/play-modal';
import { searchGames } from '@/lib/games';
import { GAME_COUNT } from '@/content/games-data';

export const GamesCatalogueView: React.FC = () => {
  const [query, setQuery] = useState('');
  const [selectedGame, setSelectedGame] = useState<GameItem | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const games = searchGames(query);

  return (
    <>
      <div className="glass-card mb-10 flex flex-col items-center justify-between gap-4 rounded-[24px] p-6 sm:flex-row">
        <p className="font-['Inter'] text-[15px] text-[var(--text-body)]" aria-live="polite">
          Showing {games.length} of {GAME_COUNT} games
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
            className="bg-gradient-cta shadow-cta-glow mt-6 min-h-[48px] rounded-xl px-7 font-['Inter'] text-[15px] font-extrabold text-white transition-all hover:brightness-105"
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
