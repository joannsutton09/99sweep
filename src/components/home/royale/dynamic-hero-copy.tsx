'use client';

import React from 'react';
import { DEFAULT_SITE_SETTINGS } from '@/lib/site-settings';
import { useSiteSettings } from '@/lib/use-site-settings';

export function DynamicHeroCopy() {
  const settings = useSiteSettings();
  const isCustomTitle =
    settings.heroTitle && settings.heroTitle !== DEFAULT_SITE_SETTINGS.heroTitle;
  const isCustomSubtitle =
    settings.heroSubtitle && settings.heroSubtitle !== DEFAULT_SITE_SETTINGS.heroSubtitle;

  return (
    <>
      <h1 className="font-['Outfit'] text-[34px] leading-[1.08] font-black tracking-tight text-white sm:text-5xl lg:text-[60px]">
        {isCustomTitle ? (
          settings.heroTitle
        ) : (
          <>
            99Sweepstakes: play <span className="royale-text-gradient">sweepstakes games</span>{' '}
            online
          </>
        )}
      </h1>
      <p className="text-royale-muted mt-3 max-w-[600px] text-[16px] leading-relaxed sm:mt-4 sm:text-lg">
        {isCustomSubtitle
          ? settings.heroSubtitle
          : 'At 99Sweepstakes you get Fire Kirin, Juwa, Orion Stars, Milky Way and more in one place. Pick a game and our team sets up your login, with a 100% bonus on your first deposit.'}
      </p>
    </>
  );
}
