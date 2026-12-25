'use client';

import React, { useEffect, useState } from 'react';
import { ShieldCheck, RefreshCw, Plus, Trash2, CheckCircle2, AlertTriangle, XCircle } from 'lucide-react';
import { toast } from '@/components/ui/toast';
import { type SiteSettings } from '@/lib/site-settings';

interface DomainBindingForm {
  domain: string;
  baseUrl: string;
  apiKey: string;
  apiSecret: string;
  apiKeyMasked?: string;
  hasApiKey?: boolean;
  hasApiSecret?: boolean;
  requireSignature: boolean;
}

export function SettingsSection({
  siteSettings,
  setSiteSettings,
}: {
  siteSettings: SiteSettings;
  setSiteSettings: React.Dispatch<React.SetStateAction<SiteSettings>>;
}) {
  const [savingSiteSettings, setSavingSiteSettings] = useState(false);

  // Encrypted Gateway Settings State
  const [gwBaseUrl, setGwBaseUrl] = useState('');
  const [gwApiKey, setGwApiKey] = useState('');
  const [gwApiSecret, setGwApiSecret] = useState('');
  const [gwHasKey, setGwHasKey] = useState(false);
  const [gwHasSecret, setGwHasSecret] = useState(false);
  const [gwKeyMasked, setGwKeyMasked] = useState('');
  const [gwSecretMasked, setGwSecretMasked] = useState('');
  const [gwOrigin, setGwOrigin] = useState('');
  const [gwRequireSig, setGwRequireSig] = useState(true);
  const [gwBindings, setGwBindings] = useState<DomainBindingForm[]>([]);
  const [savingGw, setSavingGw] = useState(false);
  const [testingGw, setTestingGw] = useState(false);
  const [gwTestResult, setGwTestResult] = useState<{
    status: 'connected' | 'warning' | 'error';
    message: string;
    games?: Array<{ code: string; name: string; status: string }>;
    paymentMethods?: Array<{ code: string; label: string }>;
  } | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/admin/gateway')
      .then((r) => (r.ok ? r.json() : null))
      .then(
        (
          res: {
            ok?: boolean;
            config?: {
              baseUrl: string;
              apiKeyMasked: string;
              hasApiKey: boolean;
              apiSecretMasked: string;
              hasApiSecret: boolean;
              origin: string;
              requireSignature: boolean;
              domainBindings: Array<{
                domain: string;
                baseUrl: string;
                apiKeyMasked: string;
                hasApiKey: boolean;
                hasApiSecret: boolean;
                requireSignature: boolean;
              }>;
            };
          } | null,
        ) => {
          if (cancelled || !res?.config) return;
          const c = res.config;
          setGwBaseUrl(c.baseUrl || '');
          setGwHasKey(c.hasApiKey);
          setGwHasSecret(c.hasApiSecret);
          setGwKeyMasked(c.apiKeyMasked);
          setGwSecretMasked(c.apiSecretMasked);
          setGwOrigin(c.origin || '');
          setGwRequireSig(c.requireSignature);
          setGwBindings(
            (c.domainBindings ?? []).map((b) => ({
              domain: b.domain,
              baseUrl: b.baseUrl,
              apiKey: '',
              apiSecret: '',
              apiKeyMasked: b.apiKeyMasked,
              hasApiKey: b.hasApiKey,
              hasApiSecret: b.hasApiSecret,
              requireSignature: b.requireSignature,
            })),
          );
        },
      )
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const handleSaveGateway = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingGw(true);
    const res = await fetch('/api/admin/gateway', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        baseUrl: gwBaseUrl,
        ...(gwApiKey.trim() ? { apiKey: gwApiKey.trim() } : {}),
        ...(gwApiSecret.trim() ? { apiSecret: gwApiSecret.trim() } : {}),
        origin: gwOrigin,
        requireSignature: gwRequireSig,
        domainBindings: gwBindings.map((b) => ({
          domain: b.domain,
          baseUrl: b.baseUrl,
          ...(b.apiKey.trim() ? { apiKey: b.apiKey.trim() } : {}),
          ...(b.apiSecret.trim() ? { apiSecret: b.apiSecret.trim() } : {}),
          requireSignature: b.requireSignature,
        })),
      }),
    });
    const json = (await res.json().catch(() => null)) as {
      ok?: boolean;
      error?: string;
      config?: {
        hasApiKey: boolean;
        hasApiSecret: boolean;
        apiKeyMasked: string;
        apiSecretMasked: string;
      };
    } | null;
    setSavingGw(false);
    if (!res.ok || !json?.ok) {
      toast.error(json?.error || 'Failed to save gateway credentials.');
      return;
    }
    setGwApiKey('');
    setGwApiSecret('');
    if (json.config) {
      setGwHasKey(json.config.hasApiKey);
      setGwHasSecret(json.config.hasApiSecret);
      setGwKeyMasked(json.config.apiKeyMasked);
      setGwSecretMasked(json.config.apiSecretMasked);
    }
    toast.success('Gateway configuration encrypted and saved.');
  };

  const handleTestGateway = async () => {
    setTestingGw(true);
    setGwTestResult(null);
    const res = await fetch('/api/admin/gateway/test', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ domainOrigin: gwOrigin || undefined }),
    });
    const json = (await res.json().catch(() => null)) as {
      ok?: boolean;
      status?: 'connected' | 'warning' | 'error';
      message?: string;
      games?: Array<{ code: string; name: string; status: string }>;
      paymentMethods?: Array<{ code: string; label: string }>;
    } | null;
    setTestingGw(false);
    const status = json?.status || (json?.ok ? 'connected' : 'error');
    const message = json?.message || 'Unable to test gateway connection.';
    setGwTestResult({
      status,
      message,
      games: json?.games,
      paymentMethods: json?.paymentMethods,
    });
    if (status === 'connected') toast.success(message);
    else if (status === 'warning') toast.warning(message);
    else toast.error(message);
  };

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

      {/* Encrypted Game & Payment Gateway Configuration */}
      <form
        onSubmit={handleSaveGateway}
        className="mt-8 space-y-5 rounded-xl border border-slate-800 bg-[#111827] p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <div>
            <h2 className="flex items-center gap-2 font-['Outfit'] text-lg font-bold text-white">
              <ShieldCheck className="h-5 w-5 text-emerald-400" />
              Game &amp; Payment Gateway Credentials
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              API keys and secrets are AES-encrypted at rest and never exposed in browser responses.
            </p>
          </div>
          <button
            type="button"
            disabled={testingGw}
            onClick={() => void handleTestGateway()}
            className="inline-flex items-center gap-2 rounded-xl border border-indigo-500/40 bg-indigo-500/10 px-4 py-2 text-xs font-bold text-indigo-300 hover:bg-indigo-500/20 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${testingGw ? 'animate-spin' : ''}`} />
            {testingGw ? 'Testing & Syncing...' : 'Test Connection & Sync Games'}
          </button>
        </div>

        {gwTestResult && (
          <div
            className={`rounded-xl border p-4 text-xs ${
              gwTestResult.status === 'connected'
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                : gwTestResult.status === 'warning'
                  ? 'border-amber-500/30 bg-amber-500/10 text-amber-300'
                  : 'border-rose-500/30 bg-rose-500/10 text-rose-300'
            }`}
          >
            <div className="flex items-center gap-2 font-bold">
              {gwTestResult.status === 'connected' && <CheckCircle2 className="h-4 w-4" />}
              {gwTestResult.status === 'warning' && <AlertTriangle className="h-4 w-4" />}
              {gwTestResult.status === 'error' && <XCircle className="h-4 w-4" />}
              <span>{gwTestResult.message}</span>
            </div>
            {gwTestResult.games && gwTestResult.games.length > 0 && (
              <p className="mt-2 text-[11px] opacity-90">
                Active Games: {gwTestResult.games.map((g) => `${g.name} (${g.code})`).join(', ')}
              </p>
            )}
            {gwTestResult.paymentMethods && gwTestResult.paymentMethods.length > 0 && (
              <p className="mt-1 text-[11px] opacity-90">
                Payment Methods: {gwTestResult.paymentMethods.map((m) => m.label).join(', ')}
              </p>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-400 uppercase">
              Gateway API Base URL
            </label>
            <input
              type="url"
              placeholder="https://api.yourgateway.com"
              value={gwBaseUrl}
              onChange={(e) => setGwBaseUrl(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 text-xs text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-400 uppercase">
              Registered Domain Origin
            </label>
            <input
              type="url"
              placeholder="https://99sweepstakes.com"
              value={gwOrigin}
              onChange={(e) => setGwOrigin(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 text-xs text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-400 uppercase">
              API Key {gwHasKey ? `(Saved: ${gwKeyMasked})` : ''}
            </label>
            <input
              type="password"
              autoComplete="new-password"
              placeholder={gwHasKey ? 'Leave blank to keep existing key' : 'Enter live API key'}
              value={gwApiKey}
              onChange={(e) => setGwApiKey(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 font-mono text-xs text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-400 uppercase">
              API Secret (HMAC-SHA256) {gwHasSecret ? `(Saved: ${gwSecretMasked})` : ''}
            </label>
            <input
              type="password"
              autoComplete="new-password"
              placeholder={gwHasSecret ? 'Leave blank to keep existing secret' : 'Enter API secret'}
              value={gwApiSecret}
              onChange={(e) => setGwApiSecret(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 font-mono text-xs text-white"
            />
          </div>
        </div>

        <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-300">
          <input
            type="checkbox"
            checked={gwRequireSig}
            onChange={(e) => setGwRequireSig(e.target.checked)}
            className="h-4 w-4 accent-indigo-500"
          />
          <span>Enforce HMAC-SHA256 Request Signing (X-Timestamp + X-Signature)</span>
        </label>

        {/* Per-Domain API Bindings for Multi-Client / Multi-Domain Routing */}
        <div className="border-t border-slate-800 pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-xs font-bold text-white uppercase">
                Per-Domain API Bindings (Multi-Domain Isolation)
              </h3>
              <p className="text-[11px] text-slate-400">
                Bind each domain to its own gateway credentials so callbacks and webhooks always resolve to the matching domain&apos;s API.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                setGwBindings((prev) => [
                  ...prev,
                  { domain: '', baseUrl: '', apiKey: '', apiSecret: '', requireSignature: true },
                ])
              }
              className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800"
            >
              <Plus className="h-3.5 w-3.5" /> Add Domain Binding
            </button>
          </div>

          {gwBindings.length > 0 && (
            <div className="mt-3 space-y-3">
              {gwBindings.map((b, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-1 gap-2 rounded-xl border border-slate-800 bg-[#0B0F17] p-3 sm:grid-cols-5"
                >
                  <input
                    type="text"
                    placeholder="Domain (e.g. domain1.com)"
                    value={b.domain}
                    onChange={(e) =>
                      setGwBindings((prev) =>
                        prev.map((row, i) => (i === idx ? { ...row, domain: e.target.value } : row)),
                      )
                    }
                    className="rounded-lg border border-slate-700 bg-[#111827] px-2.5 py-1.5 text-xs text-white"
                  />
                  <input
                    type="url"
                    placeholder="API Base URL"
                    value={b.baseUrl}
                    onChange={(e) =>
                      setGwBindings((prev) =>
                        prev.map((row, i) => (i === idx ? { ...row, baseUrl: e.target.value } : row)),
                      )
                    }
                    className="rounded-lg border border-slate-700 bg-[#111827] px-2.5 py-1.5 text-xs text-white"
                  />
                  <input
                    type="password"
                    placeholder={b.hasApiKey ? `Saved (${b.apiKeyMasked})` : 'API Key'}
                    value={b.apiKey}
                    onChange={(e) =>
                      setGwBindings((prev) =>
                        prev.map((row, i) => (i === idx ? { ...row, apiKey: e.target.value } : row)),
                      )
                    }
                    className="rounded-lg border border-slate-700 bg-[#111827] px-2.5 py-1.5 font-mono text-xs text-white"
                  />
                  <input
                    type="password"
                    placeholder={b.hasApiSecret ? 'Secret Saved' : 'API Secret'}
                    value={b.apiSecret}
                    onChange={(e) =>
                      setGwBindings((prev) =>
                        prev.map((row, i) => (i === idx ? { ...row, apiSecret: e.target.value } : row)),
                      )
                    }
                    className="rounded-lg border border-slate-700 bg-[#111827] px-2.5 py-1.5 font-mono text-xs text-white"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setGwBindings((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="inline-flex items-center justify-center gap-1 rounded-lg bg-rose-500/15 px-2.5 py-1.5 text-xs font-bold text-rose-300 hover:bg-rose-500/25"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Remove
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={savingGw}
            className="rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-emerald-500 disabled:opacity-50"
          >
            {savingGw ? 'Encrypting & Saving...' : 'Save Gateway Credentials'}
          </button>
        </div>
      </form>
    </section>
  );
}
