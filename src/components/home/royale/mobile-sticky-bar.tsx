'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Play, MessageCircle } from 'lucide-react';

/** Hidden until the visitor scrolls past the hero, so the first screen stays clean. */
export function MobileStickyBar() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > window.innerHeight * 0.8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  if (!show) return null;
  return (
    <nav
      aria-label="Quick actions"
      className="border-royale-border fixed inset-x-0 bottom-0 z-40 flex gap-2 border-t bg-[#36167a] p-3 lg:hidden"
    >
      <a href="#games" className="royale-btn-gold flex-1 justify-center py-3">
        <Play className="h-4 w-4 fill-current" aria-hidden /> Play Now
      </a>
      <Link href="/contact" className="royale-btn-ghost flex-1 justify-center py-3">
        <MessageCircle className="h-4 w-4" aria-hidden /> Chat with us
      </Link>
    </nav>
  );
}
