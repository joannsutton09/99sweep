'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ShieldCheck } from 'lucide-react';
import { Logo } from '@/components/ui/logo';
import { footerContent } from '@/content/footer';
import { useSiteSettings } from '@/lib/use-site-settings';
import { BRAND_FACEBOOK_URL, BRAND_LINKEDIN_URL } from '@/components/seo/json-ld';

const socialLinks = [
  {
    name: 'Facebook',
    href: BRAND_FACEBOOK_URL,
    label: 'Follow 99Sweepstakes on Facebook',
    icon: (
      <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
      </svg>
    ),
  },
  {
    name: 'LinkedIn',
    href: BRAND_LINKEDIN_URL,
    label: 'Follow 99Sweepstakes on LinkedIn',
    icon: (
      <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
      </svg>
    ),
  },
];

export const Footer: React.FC = () => {
  const pathname = usePathname();
  const siteSettings = useSiteSettings();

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
    <footer className="royale-band mt-24 w-full border-b-0">
      <div className="mx-auto max-w-[1140px] px-6 py-12 sm:py-16">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Column 1: Brand & Responsible Gaming */}
          <div className="flex flex-col items-start gap-4 lg:col-span-5">
            <Logo size={36} showWordmark={true} />
            <p className="max-w-sm font-['Inter'] text-[15px] leading-[24px] text-[var(--text-body)]">
              {footerContent.description}
            </p>
            <nav
              aria-label="99Sweepstakes on social media"
              className="mt-1 flex items-center gap-2"
            >
              {socialLinks.map((link) => (
                <a
                  key={link.name}
                  href={link.href}
                  target="_blank"
                  rel="noopener me"
                  aria-label={link.label}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border)] text-[var(--text-body)] transition-colors hover:border-[var(--accent)] hover:text-white"
                >
                  {link.icon}
                </a>
              ))}
            </nav>
            {/* Responsible Gaming Badge */}
            <div className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-[var(--tint-amber-border)] bg-[var(--tint-amber-bg)] px-3 py-1 font-['Inter'] text-[12px] font-bold tracking-wider text-[var(--accent)] uppercase">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>{footerContent.responsibleGamingBadge}</span>
            </div>
          </div>

          {/* Columns 2-4: Games, Company, Legal */}
          <div className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-4 lg:col-span-7">
            {footerContent.columns.map((column) => (
              <div key={column.title} className="flex flex-col gap-4">
                <span className="font-['Outfit'] text-[13px] font-extrabold tracking-widest text-[var(--accent)] uppercase">
                  {column.title}
                </span>
                <ul className="flex flex-col">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="inline-flex min-h-[44px] min-w-[44px] items-center font-['Inter'] text-[15px] text-[var(--text-body)] transition-colors hover:text-white"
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
          {siteSettings.footerTagline || footerContent.ageNotice}
          {siteSettings.supportEmail && (
            <span className="ml-auto hidden text-xs text-[var(--text-muted)] sm:inline">
              Support:{' '}
              <a href={`mailto:${siteSettings.supportEmail}`} className="underline hover:text-white">
                {siteSettings.supportEmail}
              </a>
            </span>
          )}
        </p>

        {/* Bottom Bar */}
        <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-[var(--border)] pt-8 sm:flex-row">
          <p className="font-['Inter'] text-[13px] text-[var(--text-muted)]">
            {footerContent.bottomBar.copyright}
          </p>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-0 text-[13px] text-[var(--text-body)]">
            {footerContent.bottomBar.links.map((link, idx) => (
              <React.Fragment key={link.label}>
                <Link
                  href={link.href}
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center transition-colors hover:text-white"
                >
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
              className="min-h-[44px] text-[var(--text-body)] underline transition-colors hover:text-white"
            >
              Cookie Settings
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
