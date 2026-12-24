'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Menu, X, Wallet, User, ChevronDown, LogOut } from 'lucide-react';
import { Logo } from '@/components/ui/logo';
import { navLinks, navAuthButtons } from '@/content/nav';
import { NotificationBell } from '@/components/layout/notification-bell';
import { useAuth } from '@/lib/auth-client';
import { getLocalWallet } from '@/lib/wallet-ledger';

export interface NavbarProps {
  variant?: 'default' | 'auth';
  className?: string;
}

export const Navbar: React.FC<NavbarProps> = ({ variant = 'default', className = '' }) => {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const { user, isLoggedIn, isSupabaseEnabled, logout } = useAuth();
  const isStaffOrAdmin = user?.role === 'admin' || user?.role === 'staff';
  const [credits, setCredits] = useState<number>(5);

  useEffect(() => {
    if (!isLoggedIn) return;
    const syncCredits = () => {
      if (isSupabaseEnabled) {
        fetch('/api/wallet')
          .then((r) => (r.ok ? r.json() : null))
          .then((d: { sweepsCoins?: number } | null) => {
            if (d && typeof d.sweepsCoins === 'number') {
              setCredits(d.sweepsCoins);
            }
          })
          .catch(() => {});
      } else {
        setCredits(getLocalWallet().sweepsCoins);
      }
    };
    syncCredits();
    window.addEventListener('99s_wallet_updated', syncCredits);
    return () => window.removeEventListener('99s_wallet_updated', syncCredits);
  }, [isLoggedIn, isSupabaseEnabled]);

  const isAuthVariant = variant === 'auth';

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
        className="glass-nav flex h-[76px] w-full max-w-[1140px] items-center justify-between rounded-full px-4 shadow-[0_10px_28px_rgba(20,4,50,0.4)] sm:px-6"
        role="navigation"
        aria-label="Main Navigation"
      >
        {/* Left: Brand Logo */}
        <Logo size={40} showWordmark={true} />

        {/* Center: Desktop Navigation Links (Hidden on Auth pages) */}
        {!isAuthVariant && (
          <nav className="hidden items-center gap-1 xl:flex" aria-label="Desktop Menu">
            {navLinks.map((item) => {
              const isActive =
                item.href === '/' ? pathname === '/' : pathname?.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex min-h-[44px] items-center rounded-full px-3 py-2 font-['Inter'] text-[14px] transition-all duration-150 ${
                    isActive
                      ? 'border border-[var(--royale-gold)]/60 bg-[var(--tint-nav-active-bg)] font-bold text-[var(--royale-gold)]'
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
          {isLoggedIn && !isStaffOrAdmin && (
            <Link
              href="/account"
              title="My Credits Wallet"
              className="flex min-h-[40px] items-center gap-1.5 rounded-full border border-[var(--royale-gold)]/45 bg-[var(--surface)] px-3 py-1.5 font-['Inter'] text-xs font-extrabold text-white transition-colors hover:border-[var(--royale-gold)]"
            >
              <Wallet className="h-4 w-4 text-[var(--royale-gold)]" />
              <span>{credits.toFixed(2)} Credits</span>
            </Link>
          )}
          {isLoggedIn && isStaffOrAdmin && (
            <Link
              href="/admin"
              className="flex min-h-[40px] items-center gap-1.5 rounded-full border border-[var(--primary)]/60 bg-[var(--primary)]/20 px-3 py-1.5 font-['Inter'] text-xs font-extrabold text-white"
            >
              Admin Console
            </Link>
          )}
          {isLoggedIn && <NotificationBell audience={isStaffOrAdmin ? 'admin' : 'player'} />}
          {isLoggedIn && user ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setUserMenuOpen((v) => !v)}
                className="flex min-h-[40px] items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 font-['Inter'] text-xs font-bold text-white hover:border-[var(--primary)]"
              >
                <User className="h-4 w-4 text-[var(--primary-text)]" />
                <span className="hidden max-w-[110px] truncate sm:inline">{user.fullName}</span>
                <ChevronDown className="h-3.5 w-3.5 text-[var(--text-muted)]" />
              </button>
              {userMenuOpen && (
                <div className="absolute right-0 z-50 mt-2 w-48 overflow-hidden rounded-2xl border border-[var(--primary)]/40 bg-[var(--bg-base)] p-1.5 shadow-2xl">
                  <Link
                    href={isStaffOrAdmin ? '/admin' : '/account'}
                    onClick={() => setUserMenuOpen(false)}
                    className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold text-white hover:bg-white/10"
                  >
                    <Wallet className="h-3.5 w-3.5 text-[var(--royale-gold)]" />
                    {isStaffOrAdmin ? 'Admin Console' : 'Account'}
                  </Link>
                  {!isStaffOrAdmin && (
                    <Link
                      href="/profile"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold text-white hover:bg-white/10"
                    >
                      <User className="h-3.5 w-3.5 text-[var(--primary-text)]" />
                      Profile
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={async () => {
                      setUserMenuOpen(false);
                      await logout();
                      router.push('/');
                    }}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-bold text-red-400 hover:bg-red-500/10"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              {/* Muted secondary on larger screens only; on phones the one header action is the CTA. */}
              <Link
                href={navAuthButtons.signIn.href}
                className="hidden min-h-[44px] items-center rounded-full px-3 py-2.5 font-['Inter'] text-[14px] font-medium text-[var(--text-body)] transition-colors hover:text-white sm:flex"
              >
                {navAuthButtons.signIn.label}
              </Link>
              {!isAuthVariant && (
                <Link
                  href={navAuthButtons.join.href}
                  data-track-cta={navAuthButtons.join.label}
                  data-track-location="Header"
                  className="royale-btn-gold inline-flex min-h-[44px] px-4 py-2 text-[14px] whitespace-nowrap sm:px-5 sm:text-[15px]"
                >
                  {navAuthButtons.join.label}
                </Link>
              )}
            </>
          )}

          {/* Mobile Menu Hamburger */}
          {!isAuthVariant && (
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="flex h-11 w-11 items-center justify-center rounded-full text-[var(--text-heading)] transition-colors hover:bg-white/10 xl:hidden"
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
            className="fixed inset-0 z-30 bg-[#07050f]/70 xl:hidden"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <div
            id="mobile-navigation-drawer"
            className="animate-in fade-in zoom-in-95 fixed top-[110px] right-4 left-4 z-40 rounded-3xl border border-[var(--border-strong)] bg-[var(--surface-overlay)] p-6 shadow-2xl duration-200 xl:hidden"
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
                        ? 'bg-white/15 font-bold text-[var(--royale-gold)]'
                        : 'text-[var(--text-body)] hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
              <div className="mt-4 flex flex-col gap-2 border-t border-[var(--border)] pt-4">
                <Link
                  href={navAuthButtons.join.href}
                  onClick={() => setMobileMenuOpen(false)}
                  data-track-cta={navAuthButtons.join.label}
                  data-track-location="Mobile Menu"
                  className="royale-btn-gold min-h-[48px] w-full justify-center py-3 text-base"
                >
                  {navAuthButtons.join.label}
                </Link>
                <Link
                  href={navAuthButtons.signIn.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex min-h-[44px] items-center justify-center rounded-xl px-4 font-['Inter'] text-sm text-[var(--text-body)] hover:text-white sm:hidden"
                >
                  {navAuthButtons.signIn.label}
                </Link>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
