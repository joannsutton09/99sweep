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

  return (
    <div className={`fixed top-6 right-0 left-0 z-50 flex justify-center px-4 ${className}`}>
      <header
        className="glass-nav flex h-[76px] w-full max-w-[1140px] items-center justify-between rounded-full px-4 shadow-2xl sm:px-6"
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
                  className={`rounded-full px-4 py-2 font-['Inter'] text-[14px] transition-all duration-150 ${
                    isActive
                      ? 'bg-[var(--tint-nav-active-bg)] font-bold text-white shadow-sm'
                      : 'font-medium text-[var(--text-body)] hover:bg-white/[0.04] hover:text-white'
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
            className="rounded-full px-4 py-2.5 font-['Inter'] text-[14px] font-semibold text-[var(--text-heading)] transition-colors hover:text-white"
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
              className="flex h-10 w-10 items-center justify-center rounded-full text-[var(--text-heading)] hover:bg-white/10 md:hidden"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          )}
        </div>
      </header>

      {/* Mobile Menu Drawer */}
      {!isAuthVariant && mobileMenuOpen && (
        <div
          className="animate-in fade-in fixed top-[110px] right-4 left-4 z-40 rounded-3xl border border-[var(--border-strong)] bg-[#0E0E1A]/95 p-6 shadow-2xl backdrop-blur-xl duration-200 md:hidden"
          role="dialog"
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
                  onClick={() => setMobileMenuOpen(false)}
                  className={`rounded-xl px-4 py-3 font-['Inter'] text-base ${
                    isActive
                      ? 'bg-[var(--primary)] font-bold text-white'
                      : 'text-[var(--text-body)] hover:bg-white/5 hover:text-white'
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
      )}
    </div>
  );
};
