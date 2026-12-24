'use client';

import { useEffect, useState } from 'react';
import { DEFAULT_SITE_SETTINGS, type SiteSettings } from '@/lib/site-settings';

export function useSiteSettings(): SiteSettings {
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);

  useEffect(() => {
    let cancelled = false;

    const fetchSettings = () => {
      fetch('/api/site-settings')
        .then((r) => (r.ok ? r.json() : null))
        .then((data: { settings?: Partial<SiteSettings> } | null) => {
          if (!cancelled && data?.settings) {
            setSettings({ ...DEFAULT_SITE_SETTINGS, ...data.settings });
          }
        })
        .catch(() => {});
    };

    fetchSettings();
    window.addEventListener('99s_settings_updated', fetchSettings);
    return () => {
      cancelled = true;
      window.removeEventListener('99s_settings_updated', fetchSettings);
    };
  }, []);

  return settings;
}
