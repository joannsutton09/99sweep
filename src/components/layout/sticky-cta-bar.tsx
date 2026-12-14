'use client';

import { useEffect, useState } from 'react';
import { Play, Mail, MessageCircle } from 'lucide-react';
import { CONTACT_EMAILS } from '@/content/contact';

export interface StickyCtaBarProps {
  /** Where the primary button goes (an in-page anchor or a URL). */
  primaryHref: string;
  primaryLabel: string;
  /** Element id: the bar stays hidden while this element is on screen (e.g. the hero CTA / lead form). */
  watchId?: string;
  /** If set, tapping the primary button focuses this input (e.g. the WhatsApp field). */
  focusId?: string;
  secondary?: 'email' | 'contact';
  location: string;
}

/**
 * Mobile-only bottom action bar. Never shown on arrival: it appears only after the visitor has
 * scrolled past the first screen / the watched hero block, and hides again over the footer so it
 * never covers footer links.
 */
export function StickyCtaBar({
  primaryHref,
  primaryLabel,
  watchId,
  focusId,
  secondary = 'email',
  location,
}: StickyCtaBarProps) {
  const [pastHero, setPastHero] = useState(false);
  const [footerVisible, setFooterVisible] = useState(false);

  useEffect(() => {
    const cleanups: Array<() => void> = [];
    const watched = watchId ? document.getElementById(watchId) : null;
    if (watched) {
      const io = new IntersectionObserver(([entry]) =>
        setPastHero(!entry.isIntersecting && entry.boundingClientRect.top < 0),
      );
      io.observe(watched);
      cleanups.push(() => io.disconnect());
    } else {
      const onScroll = () => setPastHero(window.scrollY > window.innerHeight * 0.8);
      onScroll();
      window.addEventListener('scroll', onScroll, { passive: true });
      cleanups.push(() => window.removeEventListener('scroll', onScroll));
    }
    const footer = document.querySelector('footer');
    if (footer) {
      const io = new IntersectionObserver(([entry]) => setFooterVisible(entry.isIntersecting));
      io.observe(footer);
      cleanups.push(() => io.disconnect());
    }
    return () => cleanups.forEach((fn) => fn());
  }, [watchId]);

  if (!pastHero || footerVisible) return null;

  const onPrimary = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!focusId || !primaryHref.startsWith('#')) return;
    const target = document.getElementById(primaryHref.slice(1));
    const input = document.getElementById(focusId) as HTMLInputElement | null;
    if (target && input) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      window.setTimeout(() => input.focus({ preventScroll: true }), 350);
    }
  };

  return (
    <nav
      aria-label="Quick actions"
      className="border-royale-border fixed inset-x-0 bottom-0 z-40 flex gap-2 border-t bg-[#36167a] p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden"
    >
      <a
        href={primaryHref}
        onClick={onPrimary}
        data-track-cta={`Sticky: ${primaryLabel}`}
        data-track-location={location}
        className="royale-btn-gold min-h-[48px] flex-[1.4] justify-center py-3"
      >
        <Play className="h-4 w-4 fill-current" aria-hidden /> {primaryLabel}
      </a>
      {secondary === 'email' ? (
        <a
          href={`mailto:${CONTACT_EMAILS.support}`}
          data-track-location={`${location} sticky bar`}
          className="royale-btn-ghost min-h-[48px] flex-1 justify-center py-3"
        >
          <Mail className="h-4 w-4" aria-hidden /> Email us
        </a>
      ) : (
        <a
          href="/contact"
          data-track-cta="Sticky: Contact"
          data-track-location={location}
          className="royale-btn-ghost min-h-[48px] flex-1 justify-center py-3"
        >
          <MessageCircle className="h-4 w-4" aria-hidden /> Contact us
        </a>
      )}
    </nav>
  );
}
