'use client';

import { useEffect, useRef, useState } from 'react';

interface CacheEntry<T> {
  data: T;
  ts: number;
}

const memoryCache = new Map<string, CacheEntry<unknown>>();

function readCached<T>(key: string): T | null {
  const mem = memoryCache.get(key) as CacheEntry<T> | undefined;
  if (mem) return mem.data;
  if (typeof window === 'undefined') return null;
  try {
    const raw = sessionStorage.getItem(`99_swr_${key}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CacheEntry<T>;
    memoryCache.set(key, parsed);
    return parsed.data;
  } catch {
    return null;
  }
}

function writeCached<T>(key: string, data: T) {
  const entry: CacheEntry<T> = { data, ts: Date.now() };
  memoryCache.set(key, entry);
  if (typeof window !== 'undefined') {
    try {
      sessionStorage.setItem(`99_swr_${key}`, JSON.stringify(entry));
    } catch {
      // ignore storage quota errors
    }
  }
}

export function useSwrFetch<T>(
  url: string | null,
  options?: { dedupingIntervalMs?: number },
) {
  const dedupeMs = options?.dedupingIntervalMs ?? 30_000;
  const cachedInitial = url ? readCached<T>(url) : null;

  const [data, setData] = useState<T | null>(cachedInitial);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(Boolean(url && !cachedInitial));
  const [isValidating, setIsValidating] = useState<boolean>(false);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (!url) return;

    const existing = memoryCache.get(url);
    const isFresh = existing && Date.now() - existing.ts < dedupeMs;
    if (existing) {
      setData(existing.data as T);
      setIsLoading(false);
    }
    if (isFresh) return;

    let active = true;
    setIsValidating(true);

    fetch(url)
      .then(async (r) => {
        const json = await r.json().catch(() => null);
        if (!active || !mountedRef.current) return;
        if (!r.ok) {
          setError(json?.message || json?.error || `HTTP ${r.status}`);
          setIsLoading(false);
          setIsValidating(false);
          return;
        }
        writeCached(url, json as T);
        setData(json as T);
        setError(null);
        setIsLoading(false);
        setIsValidating(false);
      })
      .catch((err) => {
        if (!active || !mountedRef.current) return;
        setError((err as Error)?.message || 'Network error');
        setIsLoading(false);
        setIsValidating(false);
      });

    return () => {
      active = false;
    };
  }, [url, dedupeMs]);

  return { data, error, isLoading, isValidating };
}
