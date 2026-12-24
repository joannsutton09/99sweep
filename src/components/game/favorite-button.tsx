'use client';

import React, { useSyncExternalStore } from 'react';
import { useRouter } from 'next/navigation';
import { Heart } from 'lucide-react';
import { useAuth } from '@/lib/auth-client';
import { getActiveLocalUserId } from '@/lib/wallet-ledger';

function getFavoritesKey(): string {
  return `99_favorites_${getActiveLocalUserId()}`;
}

const subscribe = (cb: () => void) => {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener('storage', cb);
  window.addEventListener('favorites-changed', cb);
  return () => {
    window.removeEventListener('storage', cb);
    window.removeEventListener('favorites-changed', cb);
  };
};

const getSnapshot = () => {
  if (typeof window === 'undefined') return '[]';
  try {
    return localStorage.getItem(getFavoritesKey()) || '[]';
  } catch {
    return '[]';
  }
};

const getServerSnapshot = () => '[]';

export const FavoriteButton: React.FC<{ slug: string; title: string; className?: string }> = ({
  slug,
  title,
  className = '',
}) => {
  const router = useRouter();
  const { user, isLoggedIn, isSupabaseEnabled } = useAuth();
  const raw = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  if (user?.role === 'admin' || user?.role === 'staff') {
    return null;
  }

  let list: string[] = [];
  try {
    const parsed = JSON.parse(raw);
    list = Array.isArray(parsed) ? parsed : [];
  } catch {
    list = [];
  }

  const isFav = list.includes(slug);

  const toggle = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isLoggedIn) {
      router.push(`/login?next=/games/${slug}`);
      return;
    }

    const nextList = isFav ? list.filter((s) => s !== slug) : [...list, slug];
    try {
      localStorage.setItem(getFavoritesKey(), JSON.stringify(nextList));
      window.dispatchEvent(new Event('favorites-changed'));
    } catch {
      // ignore
    }

    if (isSupabaseEnabled) {
      void fetch('/api/favorites', {
        method: isFav ? 'DELETE' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug }),
      }).catch(() => {});
    }
  };

  return (
    <button
      type="button"
      onClick={(e) => void toggle(e)}
      aria-label={isFav ? `Remove ${title} from favorites` : `Add ${title} to favorites`}
      aria-pressed={isFav}
      title={isFav ? 'Remove from Favorites' : 'Add to Favorites'}
      className={`flex h-9 w-9 items-center justify-center rounded-full border transition-all ${
        isFav
          ? 'border-pink-500/60 bg-pink-500/20 text-pink-400'
          : 'border-white/20 bg-black/50 text-white/80 hover:border-pink-400 hover:text-pink-300'
      } ${className}`}
    >
      <Heart className={`h-4 w-4 ${isFav ? 'fill-current' : ''}`} />
    </button>
  );
};
