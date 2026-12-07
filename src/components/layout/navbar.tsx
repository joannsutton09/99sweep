'use client';

import React, { useState, useRef, useEffect, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Menu, X, ChevronDown, User, LogOut, Wallet } from 'lucide-react';
import { Logo } from '@/components/ui/logo';
import { navLinks, navAuthButtons } from '@/content/nav';
import { useAuth } from '@/lib/auth-client';

export interface NavbarProps {
  variant?: 'default' | 'auth';
  className?: string;
}

const subscribeWallet = (cb: () => void) => {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener('storage', cb);
  window.addEventListener('99s_wallet_updated', cb);
  return () => {
    window.removeEventListener('storage', cb);
    window.removeEventListener('99s_wallet_updated', cb);
  };
};
const getWalletSnap = () =>
  typeof window === 'undefined' ? '' : localStorage.getItem('99s_user_wallet') || '';
const getWalletServerSnap = () => '';

export const Navbar: React.FC<NavbarProps> = ({ variant = 'default', className = '' }) => {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isLoggedIn, logout } = useAuth();
  const walletRaw = useSyncExternalStore(subscribeWallet, getWalletSnap, getWalletServerSnap);
  let walletSc = user?.sweepsCoins ?? 0;
  let freeSpinSc = 0;
  if (walletRaw) {
    try {
      const parsed = JSON.parse(walletRaw);
      if (typeof parsed?.sweepsCoins === 'number') walletSc = parsed.sweepsCoins;
      if (typeof parsed?.sweepsCoinsUnplayed === 'number') freeSpinSc = parsed.sweepsCoinsUnplayed;
    } catch {
      // ignore
    }
  }
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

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
        className="glass-nav flex h-[76px] w-full max-w-[1140px] items-center justify-between rounded-full px-4 shadow-[0_10px_28px_rgba(20,4,50,0.4)] sm:px-6"
        role="navigation"
        aria-label="Main Navigation"
      >
        {/* Left: Brand Logo */}
        <Logo size={40} showWordmark={true} />

        {/* Center: Desktop Navigation Links */}
        <nav className="hidden items-center gap-0.5 xl:flex" aria-label="Desktop Menu">
          {navLinks.map((item) => {
            const isActive =
              item.href === '/' ? pathname === '/' : pathname?.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? 'page' : undefined}
                className={`flex min-h-[40px] items-center rounded-full px-2.5 py-2 font-['Inter'] text-[13.5px] whitespace-nowrap transition-all duration-150 ${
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

        {/* Right: Auth Action Buttons or Wallet + Player Profile Dropdown */}
        <div className="flex items-center gap-2 sm:gap-3">
          {isLoggedIn && user ? (
            <div className="flex items-center gap-2">
              <Link
                href="/account?tab=store"
                title="Vault & Free Spin Balance"
                className="flex min-h-[40px] items-center gap-1.5 rounded-full border border-[var(--royale-gold)]/45 bg-[var(--tint-amber-bg)] px-3 py-1.5 font-mono text-xs font-bold text-[var(--accent)] transition-colors hover:bg-[var(--tint-amber-bg-promo)]"
              >
                <Wallet className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>${walletSc.toFixed(2)}</span>
                <span className="hidden text-white/50 sm:inline">|</span>
                <span className="hidden text-[var(--success)] sm:inline" title="Free Spin / Freeplay">
                  {freeSpinSc.toFixed(2)} Free
                </span>
              </Link>
              <div className="relative" ref={profileRef}>
              <button
                type="button"
                onClick={() => setProfileOpen((prev) => !prev)}
                className="flex min-h-[44px] items-center gap-2 rounded-full border border-[var(--border-strong)] bg-white/[0.08] px-3 py-1.5 font-['Inter'] text-[14px] font-semibold text-white transition-colors hover:bg-white/[0.14]"
                aria-expanded={profileOpen}
                aria-haspopup="menu"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-[#7b2ff7] to-[#ff3db8] text-xs font-extrabold text-white uppercase">
                  {(user.fullName || user.email || 'P').charAt(0)}
                </span>
                <span className="hidden max-w-[120px] truncate sm:inline">
                  {user.fullName || user.email.split('@')[0]}
                </span>
                <ChevronDown className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
              </button>

              {profileOpen && (
                <div
                  role="menu"
                  className="glass-card absolute right-0 mt-2 w-56 rounded-2xl border border-[var(--border-strong)] bg-[var(--surface-overlay)] p-2 shadow-2xl"
                >
                  <div className="border-b border-white/10 px-3 py-2">
                    <p className="truncate font-['Outfit'] text-sm font-bold text-white">
                      {user.fullName}
                    </p>
                    <p className="truncate font-['Inter'] text-xs text-[var(--text-muted)]">
                      {user.email}
                    </p>
                  </div>
                  <div className="mt-1 flex flex-col gap-0.5">
                    <Link
                      href="/account"
                      role="menuitem"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-[var(--text-body)] hover:bg-white/10 hover:text-white"
                    >
                      <User className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                      Player Profile
                    </Link>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setProfileOpen(false);
                        logout();
                        router.push('/');
                      }}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-semibold text-[var(--danger-text)] hover:bg-red-500/15"
                    >
                      <LogOut className="h-4 w-4" aria-hidden="true" />
                      Sign Out
                    </button>
                  </div>
                </div>
              )}
              </div>
            </div>
          ) : (
            <>
              <Link
                href={navAuthButtons.signIn.href}
                className="flex min-h-[44px] items-center rounded-full px-4 py-2.5 font-['Inter'] text-[15px] font-semibold text-[var(--text-heading)] transition-colors hover:text-[var(--accent)]"
              >
                {navAuthButtons.signIn.label}
              </Link>
              <Link
                href={navAuthButtons.join.href}
                className="royale-btn-gold hidden min-h-[44px] py-2 text-[15px] sm:inline-flex"
              >
                {navAuthButtons.join.label}
              </Link>
            </>
          )}

          {/* Mobile Menu Hamburger */}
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
        </div>
      </header>

      {/* Mobile Menu Drawer Overlay & Container */}
      {mobileMenuOpen && (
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
                  className="royale-btn-gold w-full justify-center py-3 text-base"
                >
                  {navAuthButtons.join.label}
                </Link>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
