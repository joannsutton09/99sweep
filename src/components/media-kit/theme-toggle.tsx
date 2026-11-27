'use client';

import React, { useEffect, useState } from 'react';

type Mode = 'system' | 'light' | 'dark';
const KEY = 'mk-theme';

/** Light/dark switch for the media kit. Default follows the OS (prefers-color-scheme). */
export function ThemeToggle() {
  const [mode, setMode] = useState<Mode>('system');
  useEffect(() => {
    const saved = (localStorage.getItem(KEY) as Mode | null) ?? 'system';
    apply(saved);
    // Reading localStorage is only possible after mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMode(saved);
  }, []);
  function apply(m: Mode) {
    const el = document.getElementById('media-kit');
    if (!el) return;
    if (m === 'system') el.removeAttribute('data-theme');
    else el.setAttribute('data-theme', m);
  }
  function next() {
    const m: Mode = mode === 'system' ? 'light' : mode === 'light' ? 'dark' : 'system';
    localStorage.setItem(KEY, m);
    apply(m);
    setMode(m);
  }
  return (
    <button type="button" className="mk-btn mk-btn-ghost" onClick={next}>
      Theme: {mode === 'system' ? 'Auto' : mode === 'light' ? 'Light' : 'Dark'}
      <span className="sr-only"> (change color theme)</span>
    </button>
  );
}
