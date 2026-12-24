'use client';

import React, { useState } from 'react';
import { toast } from '@/components/ui/toast';
import { type SiteSettings } from '@/lib/site-settings';

export function SettingsSection({
  siteSettings,
  setSiteSettings,
}: {
  siteSettings: SiteSettings;
  setSiteSettings: React.Dispatch<React.SetStateAction<SiteSettings>>;
}) {
  const [savingSiteSettings, setSavingSiteSettings] = useState(false);

  return (
    <section className="mt-2">
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          setSavingSiteSettings(true);
          const res = await fetch('/api/admin/site-settings', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(siteSettings),
          });
          const json = (await res.json().catch(() => null)) as {
            ok?: boolean;
            error?: string;
          } | null;
          setSavingSiteSettings(false);
          if (!res.ok || !json?.ok) {
            toast.error(json?.error || 'Failed to save website settings.');
          } else {
            toast.success('Website settings saved and applied live!');
            window.dispatchEvent(new Event('99s_settings_updated'));
          }
        }}
        className="space-y-6"
      >
        <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 sm:p-6">
          <h2 className="font-['Outfit'] text-lg font-bold text-white">
            Brand &amp; Website Copy
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Changes here update text, cards, and paragraphs across the live website.
          </p>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-400 uppercase">
                Site Name
              </label>
              <input
                type="text"
                value={siteSettings.siteName}
                onChange={(e) => setSiteSettings({ ...siteSettings, siteName: e.target.value })}
                className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-400 uppercase">
                Support Email
              </label>
              <input
                type="email"
                value={siteSettings.supportEmail}
                onChange={(e) => setSiteSettings({ ...siteSettings, supportEmail: e.target.value })}
                className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 text-xs text-white"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-400 uppercase">
                Homepage Hero Title
              </label>
              <input
                type="text"
                value={siteSettings.heroTitle}
                onChange={(e) => setSiteSettings({ ...siteSettings, heroTitle: e.target.value })}
                className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 text-xs text-white"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-400 uppercase">
                Homepage Hero Subtitle
              </label>
              <textarea
                rows={2}
                value={siteSettings.heroSubtitle}
                onChange={(e) => setSiteSettings({ ...siteSettings, heroSubtitle: e.target.value })}
                className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 text-xs text-white"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-400 uppercase">
                Footer Compliance Tagline
              </label>
              <input
                type="text"
                value={siteSettings.footerTagline}
                onChange={(e) =>
                  setSiteSettings({ ...siteSettings, footerTagline: e.target.value })
                }
                className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 text-xs text-white"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-400 uppercase">
                Affiliate Page Hero Title
              </label>
              <input
                type="text"
                value={siteSettings.affiliateHeroTitle}
                onChange={(e) =>
                  setSiteSettings({ ...siteSettings, affiliateHeroTitle: e.target.value })
                }
                className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 text-xs text-white"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-400 uppercase">
                Affiliate Page Hero Description
              </label>
              <textarea
                rows={2}
                value={siteSettings.affiliateHeroDescription}
                onChange={(e) =>
                  setSiteSettings({ ...siteSettings, affiliateHeroDescription: e.target.value })
                }
                className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 text-xs text-white"
              />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 sm:p-6">
          <h2 className="font-['Outfit'] text-lg font-bold text-white">
            Player Account Cards Copy
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-400 uppercase">
                Spin Card Title
              </label>
              <input
                type="text"
                value={siteSettings.spinCardTitle}
                onChange={(e) =>
                  setSiteSettings({ ...siteSettings, spinCardTitle: e.target.value })
                }
                className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-400 uppercase">
                Spin Card Subtitle
              </label>
              <input
                type="text"
                value={siteSettings.spinCardSubtitle}
                onChange={(e) =>
                  setSiteSettings({ ...siteSettings, spinCardSubtitle: e.target.value })
                }
                className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-400 uppercase">
                Affiliate Card Title
              </label>
              <input
                type="text"
                value={siteSettings.affiliateCardTitle}
                onChange={(e) =>
                  setSiteSettings({ ...siteSettings, affiliateCardTitle: e.target.value })
                }
                className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-400 uppercase">
                Affiliate Card Subtitle
              </label>
              <input
                type="text"
                value={siteSettings.affiliateCardSubtitle}
                onChange={(e) =>
                  setSiteSettings({ ...siteSettings, affiliateCardSubtitle: e.target.value })
                }
                className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 text-xs text-white"
              />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 sm:p-6">
          <h2 className="font-['Outfit'] text-lg font-bold text-white">
            Platform Limits &amp; Referral Bonuses
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-400 uppercase">
                Min Deposit ($)
              </label>
              <input
                type="number"
                min={1}
                value={siteSettings.minDepositUsd}
                onChange={(e) =>
                  setSiteSettings({ ...siteSettings, minDepositUsd: Number(e.target.value) })
                }
                className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 font-mono text-xs text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-400 uppercase">
                Min Withdraw (Credits)
              </label>
              <input
                type="number"
                min={1}
                value={siteSettings.minWithdrawCredits}
                onChange={(e) =>
                  setSiteSettings({
                    ...siteSettings,
                    minWithdrawCredits: Number(e.target.value),
                  })
                }
                className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 font-mono text-xs text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-400 uppercase">
                Max Withdraw (Credits)
              </label>
              <input
                type="number"
                min={1}
                value={siteSettings.maxWithdrawCredits}
                onChange={(e) =>
                  setSiteSettings({
                    ...siteSettings,
                    maxWithdrawCredits: Number(e.target.value),
                  })
                }
                className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 font-mono text-xs text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-400 uppercase">
                Min Game Transfer
              </label>
              <input
                type="number"
                min={1}
                value={siteSettings.minGameTransferCredits}
                onChange={(e) =>
                  setSiteSettings({
                    ...siteSettings,
                    minGameTransferCredits: Number(e.target.value),
                  })
                }
                className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 font-mono text-xs text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-400 uppercase">
                Referrer Bonus
              </label>
              <input
                type="number"
                min={0}
                value={siteSettings.referrerBonus}
                onChange={(e) =>
                  setSiteSettings({ ...siteSettings, referrerBonus: Number(e.target.value) })
                }
                className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 font-mono text-xs text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-400 uppercase">
                Friend Bonus
              </label>
              <input
                type="number"
                min={0}
                value={siteSettings.referredBonus}
                onChange={(e) =>
                  setSiteSettings({ ...siteSettings, referredBonus: Number(e.target.value) })
                }
                className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 font-mono text-xs text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-400 uppercase">
                Affiliate Min Dep ($)
              </label>
              <input
                type="number"
                min={1}
                value={siteSettings.affiliateMinDeposit}
                onChange={(e) =>
                  setSiteSettings({
                    ...siteSettings,
                    affiliateMinDeposit: Number(e.target.value),
                  })
                }
                className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 font-mono text-xs text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-400 uppercase">
                Valid Days
              </label>
              <input
                type="number"
                min={1}
                value={siteSettings.affiliateValidDays}
                onChange={(e) =>
                  setSiteSettings({
                    ...siteSettings,
                    affiliateValidDays: Number(e.target.value),
                  })
                }
                className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 font-mono text-xs text-white"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={savingSiteSettings}
            className="rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-indigo-500 disabled:opacity-50"
          >
            {savingSiteSettings ? 'Saving Settings...' : 'Save All Website Settings'}
          </button>
        </div>
      </form>
    </section>
  );
}
