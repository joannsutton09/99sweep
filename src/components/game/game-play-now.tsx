'use client';

import { Play } from 'lucide-react';

/**
 * Game-page primary CTA. A real crawlable in-page link (#get-started) that, with JS, also scrolls to
 * the WhatsApp form and focuses the number field so the visitor can type straight away.
 */
export function GamePlayNow({
  gameName,
  targetId = 'get-started',
  inputId = 'lead-wa',
  className = '',
}: {
  gameName: string;
  targetId?: string;
  inputId?: string;
  className?: string;
}) {
  return (
    <a
      href={`#${targetId}`}
      data-track-cta="Play Now"
      data-track-location={`Game Page Hero: ${gameName}`}
      onClick={(e) => {
        const input = document.getElementById(inputId) as HTMLInputElement | null;
        const target = document.getElementById(targetId);
        if (!input || !target) return;
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
        window.setTimeout(() => input.focus({ preventScroll: true }), 350);
      }}
      className={`royale-btn-gold min-h-[48px] justify-center py-3.5 text-lg ${className}`}
    >
      <Play className="h-5 w-5 fill-current" aria-hidden /> Play Now
    </a>
  );
}
