'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ShieldCheck } from 'lucide-react';
import { Logo } from '@/components/ui/logo';
import { footerContent } from '@/content/footer';

export const Footer: React.FC = () => {
  const pathname = usePathname();

  // Hide 4-column footer on auth and blocked pages per design specs
  const isAuthPage =
    pathname === '/login' ||
    pathname === '/signup' ||
    pathname === '/forgot-password' ||
    pathname === '/verify-email' ||
    pathname === '/not-available';

  if (isAuthPage) return null;

  const handleOpenCookieSettings = () => {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('open-cookie-settings'));
    }
  };

  return (
    <footer className="mt-24 w-full border-t border-[var(--border)] border-t-[var(--border-strong)] bg-[var(--bg-deep)]/80 shadow-[0_-20px_60px_rgba(124,61,255,0.12)] backdrop-blur-md">
      <div className="mx-auto max-w-[1140px] px-6 py-16 sm:py-20">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Column 1: Brand & Responsible Gaming */}
          <div className="flex flex-col items-start gap-4 lg:col-span-5">
            <Logo size={36} showWordmark={true} />
            <p className="max-w-sm font-['Inter'] text-[15px] leading-[24px] text-[var(--text-body)]">
              {footerContent.description}
            </p>
            {/* Responsible Gaming Badge */}
            <div className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-[var(--tint-amber-border)] bg-[var(--tint-amber-bg)] px-3 py-1 font-['Inter'] text-[12px] font-bold tracking-wider text-[var(--accent)] uppercase">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>{footerContent.responsibleGamingBadge}</span>
            </div>
          </div>

          {/* Columns 2-4: Games, Company, Legal */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
            {footerContent.columns.map((column) => (
              <div key={column.title} className="flex flex-col gap-4">
                <span className="font-['Outfit'] text-[13px] font-extrabold tracking-widest text-[var(--accent)] uppercase">
                  {column.title}
                </span>
                <ul className="flex flex-col gap-2.5">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="font-['Inter'] text-[15px] text-[var(--text-body)] transition-colors hover:text-white"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <p className="mt-12 flex items-center gap-2 rounded-xl border border-[var(--tint-amber-border)] bg-[var(--tint-amber-bg)] px-4 py-3 font-['Inter'] text-[13px] text-[var(--text-heading)]">
          <span className="rounded-md bg-[var(--accent)] px-1.5 py-0.5 text-[12px] font-black text-[var(--on-gold)]">
            18+
          </span>
          {footerContent.ageNotice}
        </p>

        {/* Bottom Bar */}
        <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-[var(--border)] pt-8 sm:flex-row">
          <p className="font-['Inter'] text-[13px] text-[var(--text-muted)]">
            {footerContent.bottomBar.copyright}
          </p>
          <div className="flex flex-wrap items-center gap-4 text-[13px] text-[var(--text-body)]">
            {footerContent.bottomBar.links.map((link, idx) => (
              <React.Fragment key={link.label}>
                <Link href={link.href} className="transition-colors hover:text-white">
                  {link.label}
                </Link>
                {idx < footerContent.bottomBar.links.length - 1 && (
                  <span className="text-[var(--text-muted)]">·</span>
                )}
              </React.Fragment>
            ))}
            <span className="text-[var(--text-muted)]">·</span>
            <button
              type="button"
              onClick={handleOpenCookieSettings}
              className="text-[var(--text-body)] underline transition-colors hover:text-white"
            >
              Cookie Settings
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
