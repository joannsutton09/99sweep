import fs from 'node:fs/promises';
import path from 'node:path';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { DEFAULT_SITE_SETTINGS, type SiteSettings } from '@/lib/site-settings';

const DATA_DIR = path.join(process.cwd(), '.data');
const SETTINGS_FILE = path.join(DATA_DIR, 'site-settings.json');

const g = globalThis as typeof globalThis & { __99sSiteSettings?: SiteSettings };

async function readLocalFileSettings(): Promise<SiteSettings> {
  if (g.__99sSiteSettings) return g.__99sSiteSettings;
  try {
    const raw = await fs.readFile(SETTINGS_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<SiteSettings>;
    const merged = { ...DEFAULT_SITE_SETTINGS, ...parsed };
    g.__99sSiteSettings = merged;
    return merged;
  } catch {
    return { ...DEFAULT_SITE_SETTINGS };
  }
}

async function writeLocalFileSettings(next: SiteSettings): Promise<void> {
  g.__99sSiteSettings = next;
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(SETTINGS_FILE, JSON.stringify(next, null, 2), 'utf8');
  } catch {
    // Ignore read-only filesystem errors in serverless environments
  }
}

export async function getDynamicSiteSettings(): Promise<SiteSettings> {
  const admin = createSupabaseAdminClient();
  if (!admin) {
    return readLocalFileSettings();
  }

  const [{ data: siteRow }, { data: affRow }] = await Promise.all([
    admin.from('site_settings').select('settings').eq('id', 1).maybeSingle(),
    admin.from('affiliate_settings').select('*').eq('id', 1).maybeSingle(),
  ]);

  const rawSettings = (siteRow?.settings as Partial<SiteSettings> | undefined) ?? {};
  return {
    ...DEFAULT_SITE_SETTINGS,
    ...rawSettings,
    ...(affRow
      ? {
          referrerBonus: Number(affRow.referrer_bonus ?? DEFAULT_SITE_SETTINGS.referrerBonus),
          referredBonus: Number(affRow.referred_bonus ?? DEFAULT_SITE_SETTINGS.referredBonus),
          affiliateMinDeposit: Number(affRow.min_deposit ?? DEFAULT_SITE_SETTINGS.affiliateMinDeposit),
          affiliateMaxDeposit: Number(affRow.max_deposit ?? DEFAULT_SITE_SETTINGS.affiliateMaxDeposit),
          affiliateValidDays: Number(affRow.valid_days ?? DEFAULT_SITE_SETTINGS.affiliateValidDays),
        }
      : {}),
  };
}

export async function saveDynamicSiteSettings(
  patch: Partial<SiteSettings>,
): Promise<SiteSettings> {
  const current = await getDynamicSiteSettings();
  const next: SiteSettings = {
    ...current,
    ...patch,
  };

  const admin = createSupabaseAdminClient();
  if (!admin) {
    await writeLocalFileSettings(next);
    return next;
  }

  await Promise.all([
    admin.from('site_settings').upsert({
      id: 1,
      settings: next,
      updated_at: new Date().toISOString(),
    }),
    admin.from('affiliate_settings').upsert({
      id: 1,
      referrer_bonus: next.referrerBonus,
      referred_bonus: next.referredBonus,
      min_deposit: next.affiliateMinDeposit,
      max_deposit: next.affiliateMaxDeposit,
      valid_days: next.affiliateValidDays,
      updated_at: new Date().toISOString(),
    }),
  ]);

  return next;
}
