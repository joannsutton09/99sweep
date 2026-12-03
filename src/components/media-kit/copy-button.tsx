'use client';

import React, { useState } from 'react';

/** One-click copy. Value is also visible in the HTML next to the button. */
export function CopyButton({
  text,
  label = 'Copy',
  srLabel,
}: {
  text: string;
  label?: string;
  srLabel: string;
}) {
  const [done, setDone] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    setDone(true);
    window.setTimeout(() => setDone(false), 1600);
  }
  return (
    <button type="button" className="mk-btn" onClick={copy} aria-label={`${label} ${srLabel}`}>
      <span aria-live="polite">{done ? 'Copied' : label}</span>
    </button>
  );
}
