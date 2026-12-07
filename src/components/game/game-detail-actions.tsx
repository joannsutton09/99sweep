'use client';

import React, { useState, useSyncExternalStore } from 'react';
import dynamic from 'next/dynamic';
import { Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { GameDetailItem } from '@/content/games-data';

const PlayModal = dynamic(
  () => import('@/components/game/play-modal').then((m) => m.PlayModal),
  { ssr: false },
);

export interface GameDetailActionsProps {
  game: GameDetailItem;
}

const subscribe = (callback: () => void) => {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener('storage', callback);
  window.addEventListener('favorites-changed', callback);
  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener('favorites-changed', callback);
  };
};

const getSnapshot = () => {
  if (typeof window === 'undefined') return '[]';
  try {
    return localStorage.getItem('99_favorites') || '[]';
  } catch {
    return '[]';
  }
};

const getServerSnapshot = () => '[]';

export const GameDetailActions: React.FC<GameDetailActionsProps> = ({ game }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const favoritesRaw = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  let isFavorite = false;
  try {
    const list: string[] = JSON.parse(favoritesRaw);
    isFavorite = Array.isArray(list) && list.includes(game.slug);
  } catch {
    isFavorite = false;
  }

  const toggleFavorite = () => {
    try {
      const stored = localStorage.getItem('99_favorites');
      let favs: string[] = stored ? JSON.parse(stored) : [];
      if (favs.includes(game.slug)) {
        favs = favs.filter((s) => s !== game.slug);
      } else {
        favs.push(game.slug);
      }
      localStorage.setItem('99_favorites', JSON.stringify(favs));
      window.dispatchEvent(new Event('favorites-changed'));
      fetch('/api/favorites', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug: game.slug }),
      }).catch(() => null);
    } catch {
      // Ignore local storage error
    }
  };

  return (
    <>
      <div className="flex flex-wrap items-center gap-4">
        {/* Play Now Button (Figma 34:1662, purple, padding 16/36, glow) */}
        <Button
          variant="primary-solid"
          size="lg"
          onClick={() => setIsModalOpen(true)}
          className="shadow-cta-glow px-9 py-4 font-extrabold"
        >
          Play Now
        </Button>

        {/* Add to Favorites (Figma 34:1662, ghost, heart, border strong, padding 16/24) */}
        <Button
          variant="ghost"
          size="lg"
          onClick={toggleFavorite}
          className={`border border-[var(--border-strong)] px-6 py-4 font-bold transition-all ${
            isFavorite
              ? 'border-red-500/40 bg-red-500/10 text-red-400 hover:text-red-300'
              : 'text-[var(--text-heading)] hover:text-white'
          }`}
          aria-label={isFavorite ? 'Remove from Favorites' : 'Add to Favorites'}
        >
          <Heart
            className={`mr-2 h-4 w-4 transition-colors ${
              isFavorite ? 'fill-current text-red-500' : 'text-white/60'
            }`}
          />
          {isFavorite ? 'In Favorites' : 'Add to Favorites'}
        </Button>
      </div>

      <PlayModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        gameTitle={game.title}
        isLoggedIn={false}
      />
    </>
  );
};
