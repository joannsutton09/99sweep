'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { Navbar } from '@/components/layout/navbar';
import { Footer } from '@/components/layout/footer';
import { CookieConsentBanner } from '@/components/compliance/cookie-consent-banner';
import { SupportChatWidget } from '@/components/support/support-chat-widget';

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith('/admin');

  if (isAdmin) {
    return (
      <main id="main" role="main" tabIndex={-1} className="min-h-screen bg-[#0B0F17] text-slate-100">
        {children}
      </main>
    );
  }

  return (
    <>
      <Navbar />
      <main id="main" role="main" tabIndex={-1} className="pt-[110px]">
        {children}
      </main>
      <Footer />
      <CookieConsentBanner />
      <SupportChatWidget />
    </>
  );
}
