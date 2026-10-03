'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { Logo } from '@/components/ui/logo';
import { Button } from '@/components/ui/button';
import { navLinks, navAuthButtons } from '@/content/nav';

export interface NavbarProps {
  variant?: 'default' | 'auth';
  className?: string;
}

export const Navbar: React.FC<NavbarProps> = ({ variant = 'default', className = '' }) => {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isAuthVariant =
    variant === 'auth' ||
    pathname === '/login' ||
    pathname === '/signup' ||
    pathname === '/forgot-password' ||
    pathname === '/verify-email';

  // Close mobile drawer on Escape key
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  return (
    <div className={`fixed top-6 right-0 left-0 z-50 flex justify-center px-4 ${className}`}>
      <header
        className="glass-nav flex h-[76px] w-full max-w-[1140px] items-center justify-between rounded-full px-4 shadow-[0_12px_40px_rgba(4,5,14,0.55),0_0_30px_rgba(124,61,255,0.2)] sm:px-6"
        role="navigation"
        aria-label="Main Navigation"
      >
        {/* Left: Brand Logo */}
        <Logo size={40} showWordmark={true} />

        {/* Center: Desktop Navigation Links (Hidden on Auth pages) */}
        {!isAuthVariant && (
          <nav className="hidden items-center gap-2 md:flex lg:gap-3" aria-label="Desktop Menu">
            {navLinks.map((item) => {
              const isActive =
                item.href === '/' ? pathname === '/' : pathname?.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex min-h-[44px] items-center rounded-full px-4 py-2 font-['Inter'] text-[15px] transition-all duration-150 ${
                    isActive
                      ? 'border border-[var(--tint-purple-border-badge)] bg-[var(--tint-nav-active-bg)] font-bold text-white shadow-[0_0_18px_rgba(124,61,255,0.35)]'
                      : 'font-medium text-[var(--text-body)] hover:bg-white/[0.08] hover:text-white'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        )}

        {/* Right: Auth Action Buttons */}
        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            href={navAuthButtons.signIn.href}
            className="flex min-h-[44px] items-center rounded-full px-4 py-2.5 font-['Inter'] text-[15px] font-semibold text-[var(--text-heading)] transition-colors hover:text-[var(--accent)]"
          >
            {navAuthButtons.signIn.label}
          </Link>
          <Button
            href={navAuthButtons.join.href}
            variant="primary-solid"
            size="sm"
            className="hidden sm:inline-flex"
          >
            {navAuthButtons.join.label}
          </Button>

          {/* Mobile Menu Hamburger */}
          {!isAuthVariant && (
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="flex h-11 w-11 items-center justify-center rounded-full text-[var(--text-heading)] transition-colors hover:bg-white/10"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation-drawer"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          )}
        </div>
      </header>

      {/* Mobile Menu Drawer Overlay & Container */}
      {!isAuthVariant && mobileMenuOpen && (
        <>
          <div
            className="fixed inset-0 z-30 bg-black/60 backdrop-blur-xs md:hidden"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <div
            id="mobile-navigation-drawer"
            className="animate-in fade-in zoom-in-95 fixed top-[110px] right-4 left-4 z-40 rounded-3xl border border-[var(--border-strong)] bg-[var(--surface-overlay)] p-6 shadow-2xl backdrop-blur-xl duration-200 md:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile Navigation Menu"
          >
            <div className="flex flex-col gap-2">
              {navLinks.map((item) => {
                const isActive =
                  item.href === '/' ? pathname === '/' : pathname?.startsWith(item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex min-h-[44px] items-center rounded-xl px-4 py-3 font-['Inter'] text-base ${
                      isActive
                        ? 'bg-gradient-cta font-bold text-white'
                        : 'text-[var(--text-body)] hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
              <div className="mt-4 flex flex-col gap-2 border-t border-[var(--border)] pt-4">
                <Button
                  href={navAuthButtons.join.href}
                  variant="primary-gradient"
                  size="md"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full"
                >
                  {navAuthButtons.join.label}
                </Button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
