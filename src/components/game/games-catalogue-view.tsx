'use client';

import React, { useState, useEffect, useTransition, useCallback } from 'react';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { FilterTabs } from '@/components/ui/filter-tabs';
import { SearchInput } from '@/components/ui/search-input';
import { Pagination } from '@/components/ui/pagination';
import { GameCard, GameItem } from '@/components/game/game-card';
import { PlayModal } from '@/components/game/play-modal';
import { filterAndPaginateGames } from '@/lib/games';

const CATEGORY_TABS = [
  { id: 'all', label: 'All' },
  { id: 'slots', label: 'Slots' },
  { id: 'table', label: 'Table Games' },
  { id: 'jackpot', label: 'Jackpots' },
  { id: 'new', label: 'New' },
  { id: 'popular', label: 'Popular' },
];

export const GamesCatalogueView: React.FC = () => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [, startTransition] = useTransition();

  // Read URL query parameters as single source of truth
  const activeTab = searchParams.get('category') || 'all';
  const queryParam = searchParams.get('q') || '';
  const currentPage = parseInt(searchParams.get('page') || '1', 10);

  // Local state for debouncing search input
  const [searchInput, setSearchInput] = useState(queryParam);
  const [selectedGame, setSelectedGame] = useState<GameItem | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Helper to push updated query parameters to router
  const updateUrl = useCallback(
    (newCategory: string, newQuery: string, newPage: number) => {
      const params = new URLSearchParams();
      if (newCategory && newCategory !== 'all') params.set('category', newCategory);
      if (newQuery.trim()) params.set('q', newQuery.trim());
      if (newPage > 1) params.set('page', newPage.toString());

      startTransition(() => {
        const queryString = params.toString();
        router.push(`${pathname}${queryString ? `?${queryString}` : ''}`, { scroll: false });
      });
    },
    [pathname, router]
  );

  // Debounced search effect
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchInput !== queryParam) {
        updateUrl(activeTab, searchInput, 1);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchInput, queryParam, activeTab, updateUrl]);

  const handleTabChange = (tabId: string) => {
    updateUrl(tabId, searchInput, 1);
  };

  const handleSearchChange = (val: string) => {
    setSearchInput(val);
  };

  const handleClearSearch = () => {
    setSearchInput('');
    updateUrl(activeTab, '', 1);
  };

  const handlePageChange = (page: number) => {
    updateUrl(activeTab, searchInput, page);
  };

  const handlePlayNow = (game: GameItem) => {
    setSelectedGame(game);
    setIsModalOpen(true);
  };

  // Compute filtered & paginated games
  const result = filterAndPaginateGames({
    category: activeTab,
    q: searchInput,
    page: currentPage,
    pageSize: 12,
  });

  return (
    <>
      {/* Controls Bar (Figma 34:1245, glass, r24, padding 24) */}
      <div className="glass-card mb-10 flex flex-col items-center justify-between gap-6 rounded-[24px] p-6 lg:flex-row lg:gap-4">
        {/* Filter Pills */}
        <FilterTabs
          tabs={CATEGORY_TABS}
          activeTab={activeTab}
          onChange={handleTabChange}
          variant="segmented"
          className="w-full lg:w-auto"
        />

        {/* Search Input (34:1259, 280px pill) */}
        <div className="w-full lg:w-72">
          <SearchInput
            value={searchInput}
            onChange={handleSearchChange}
            onClear={handleClearSearch}
            placeholder="Search game titles..."
            className="h-11 w-full"
          />
        </div>
      </div>

      {/* Game Grid (Figma 34:1264, 4 columns x 3 rows = 12 cards, gap 20) */}
      {result.games.length > 0 ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {result.games.map((game) => (
            <GameCard
              key={game.slug}
              game={game}
              variant="catalogue"
              onPlay={handlePlayNow}
            />
          ))}
        </div>
      ) : (
        /* Empty State */
        <div className="glass-card my-12 flex flex-col items-center justify-center rounded-[24px] py-16 px-6 text-center">
          <p className="font-['Outfit'] text-2xl font-bold text-[var(--text-heading)]">
            No games match your search.
          </p>
          <p className="mt-2 font-['Inter'] text-[14px] text-[var(--text-muted)]">
            Try adjusting your search keywords or switching category filters.
          </p>
          <button
            onClick={() => {
              setSearchInput('');
              updateUrl('all', '', 1);
            }}
            className="mt-6 rounded-full bg-[var(--primary)] px-6 py-2.5 font-['Inter'] text-[13px] font-bold text-white shadow-cta-glow transition-all hover:bg-opacity-90"
          >
            Reset Filters
          </button>
        </div>
      )}

      {/* Pagination (Figma 34:1579) */}
      <div className="mt-12 flex justify-center">
        <Pagination
          currentPage={result.currentPage}
          totalPages={result.total > 0 ? Math.max(result.totalPages, 8) : 1}
          onPageChange={handlePageChange}
        />
      </div>

      {/* Modal Placeholder for Play Now */}
      <PlayModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        gameTitle={selectedGame?.title}
        isLoggedIn={false}
      />
    </>
  );
};
