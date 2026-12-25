'use client';

import React, { useCallback, useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Shield,
  Users,
  Wallet,
  Gamepad2,
  Handshake,
  Headphones,
  RefreshCw,
  Search,
  CheckCircle2,
  AlertCircle,
  Activity,
  ArrowDownUp,
  UserPlus,
  LogOut,
  Menu,
  X,
  CreditCard,
  SlidersHorizontal,
  Sun,
  Moon,
  FileText,
} from 'lucide-react';
import { toast } from '@/components/ui/toast';
import { DEFAULT_SITE_SETTINGS, type SiteSettings } from '@/lib/site-settings';
import { NotificationBell } from '@/components/layout/notification-bell';
import { AdminEditModal } from '@/components/admin/admin-edit-modal';
import type { MessengerTicket, TeamMember } from '@/components/admin/admin-support-messenger';
import type {
  AdminSection,
  AffiliateLeadRow,
  AuditLogRow,
  ConsentRow,
  EditModalState,
  GameAccountRow,
  LedgerRow,
  OverviewStats,
  PlanRow,
  PlayerRow,
  RedemptionRow,
  ReferralRow,
  SpinRow,
  StaffRow,
  TxRow,
} from '@/components/admin/admin-types';

export type { AdminSection };

const OverviewSection = dynamic(() =>
  import('@/components/admin/sections/overview-section').then((m) => m.OverviewSection),
);
const PlayersSection = dynamic(() =>
  import('@/components/admin/sections/players-section').then((m) => m.PlayersSection),
);
const DepositsSection = dynamic(() =>
  import('@/components/admin/sections/deposits-section').then((m) => m.DepositsSection),
);
const RedemptionsSection = dynamic(() =>
  import('@/components/admin/sections/redemptions-section').then((m) => m.RedemptionsSection),
);
const GameAccountsSection = dynamic(() =>
  import('@/components/admin/sections/game-accounts-section').then((m) => m.GameAccountsSection),
);
const AffiliatesSection = dynamic(() =>
  import('@/components/admin/sections/affiliates-section').then((m) => m.AffiliatesSection),
);
const SupportSection = dynamic(() =>
  import('@/components/admin/sections/support-section').then((m) => m.SupportSection),
);
const ActivitySection = dynamic(() =>
  import('@/components/admin/sections/activity-section').then((m) => m.ActivitySection),
);
const StaffSection = dynamic(() =>
  import('@/components/admin/sections/staff-section').then((m) => m.StaffSection),
);
const PlansSection = dynamic(() =>
  import('@/components/admin/sections/plans-section').then((m) => m.PlansSection),
);
const SettingsSection = dynamic(() =>
  import('@/components/admin/sections/settings-section').then((m) => m.SettingsSection),
);
const AuditLogsSection = dynamic(() =>
  import('@/components/admin/sections/audit-logs-section').then((m) => m.AuditLogsSection),
);

export const AdminDashboard: React.FC<{ section?: AdminSection }> = ({
  section = 'overview',
}) => {
  const pathname = usePathname();
  const router = useRouter();
  const activeTab = section;
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const [mode, setMode] = useState<'supabase' | 'unconfigured'>('unconfigured');
  const [actorId, setActorId] = useState('');
  const [actorEmail, setActorEmail] = useState('');
  const [actorRole, setActorRole] = useState<'admin' | 'staff'>('admin');
  const [actorPermissions, setActorPermissions] = useState<string[]>([]);
  const [banner, setBanner] = useState<{ ok: boolean; text: string } | null>(null);
  const [tableFilter, setTableFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);

  const [stats, setStats] = useState<OverviewStats>({
    totalPlayers: 0,
    totalGameAccounts: 0,
    totalDepositsUsd: 0,
    pendingRedemptions: 0,
    pendingAffiliates: 0,
    openSupportTickets: 0,
    totalReferrals: 0,
    totalSpins: 0,
  });

  const [recentLedger, setRecentLedger] = useState<LedgerRow[]>([]);
  const [players, setPlayers] = useState<PlayerRow[]>([]);
  const [transactions, setTransactions] = useState<TxRow[]>([]);
  const [ledger, setLedger] = useState<LedgerRow[]>([]);
  const [redemptions, setRedemptions] = useState<RedemptionRow[]>([]);
  const [gameAccounts, setGameAccounts] = useState<GameAccountRow[]>([]);
  const [allowedGames, setAllowedGames] = useState<
    Array<{ code: string; name: string; status: string; source: 'gateway' | 'static' }>
  >([]);
  const [affiliateLeads, setAffiliateLeads] = useState<AffiliateLeadRow[]>([]);
  const [referrals, setReferrals] = useState<ReferralRow[]>([]);
  const [tickets, setTickets] = useState<MessengerTicket[]>([]);
  const [ticketsHasMore, setTicketsHasMore] = useState(false);
  const [loadingMoreTickets, setLoadingMoreTickets] = useState(false);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [spins, setSpins] = useState<SpinRow[]>([]);
  const [consents, setConsents] = useState<ConsentRow[]>([]);
  const [staffList, setStaffList] = useState<StaffRow[]>([]);
  const [plans, setPlans] = useState<PlanRow[]>([]);
  const [affiliateInitialSettings, setAffiliateInitialSettings] = useState({
    referrerBonus: '10',
    referredBonus: '10',
    minDeposit: '10',
    maxDeposit: '500',
    validDays: '14',
  });

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [adminTheme, setAdminTheme] = useState<'dark' | 'light'>('dark');
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);

  const [auditLogs, setAuditLogs] = useState<AuditLogRow[]>([]);
  const [auditTotal, setAuditTotal] = useState(0);
  const [auditTotalPages, setAuditTotalPages] = useState(1);
  const [auditRoleFilter, setAuditRoleFilter] = useState('all');
  const [auditEntityFilter, setAuditEntityFilter] = useState('all');
  const [auditActionFilter, setAuditActionFilter] = useState('');
  const [auditDateFrom, setAuditDateFrom] = useState('');
  const [auditDateTo, setAuditDateTo] = useState('');

  const [editModal, setEditModal] = useState<EditModalState>(null);

  useEffect(() => {
    queueMicrotask(() => {
      try {
        const saved = localStorage.getItem('99s_admin_theme');
        if (saved === 'light' || saved === 'dark') setAdminTheme(saved);
      } catch {
        // ignore
      }
    });
  }, []);

  const toggleAdminTheme = () => {
    const next = adminTheme === 'dark' ? 'light' : 'dark';
    setAdminTheme(next);
    try {
      localStorage.setItem('99s_admin_theme', next);
    } catch {
      // ignore
    }
  };

  const loadAll = useCallback(async () => {
    setLoading(true);
    setAuthError(null);

    const ovRes = await fetch('/api/admin/overview');
    if (ovRes.status === 401 || ovRes.status === 403) {
      const errData = (await ovRes.json().catch(() => null)) as { error?: string } | null;
      setAuthError(errData?.error || 'Staff or Admin access required.');
      setLoading(false);
      return;
    }

    const ov = await ovRes.json();
    setMode(ov.mode === 'supabase' ? 'supabase' : 'unconfigured');
    setActorEmail(ov.actorEmail || '');
    if (ov.role === 'staff' || ov.role === 'admin') setActorRole(ov.role);
    if (Array.isArray(ov.permissions)) setActorPermissions(ov.permissions);
    if (ov.stats) setStats(ov.stats);
    setRecentLedger(ov.recentLedger ?? []);

    const [pRes, tRes, rRes, gRes, aRes, sRes, stRes, plRes] = await Promise.all([
      section === 'players'
        ? fetch('/api/admin/players').then((r) => r.json().catch(() => ({})))
        : Promise.resolve({}),
      section === 'deposits'
        ? fetch('/api/admin/transactions').then((r) => r.json().catch(() => ({})))
        : Promise.resolve({}),
      section === 'redemptions'
        ? fetch('/api/admin/redemptions').then((r) => r.json().catch(() => ({})))
        : Promise.resolve({}),
      section === 'game-accounts'
        ? fetch('/api/admin/game-accounts').then((r) => r.json().catch(() => ({})))
        : Promise.resolve({}),
      section === 'affiliates'
        ? fetch('/api/admin/affiliates').then((r) => r.json().catch(() => ({})))
        : Promise.resolve({}),
      section === 'support' || section === 'activity'
        ? fetch('/api/admin/support?limit=15&offset=0').then((r) => r.json().catch(() => ({})))
        : Promise.resolve({}),
      section === 'staff'
        ? fetch('/api/admin/staff').then((r) => r.json().catch(() => ({})))
        : Promise.resolve({}),
      section === 'plans'
        ? fetch('/api/admin/plans').then((r) => r.json().catch(() => ({})))
        : Promise.resolve({}),
    ]);

    if (section === 'settings') {
      fetch('/api/admin/site-settings')
        .then((r) => (r.ok ? r.json() : null))
        .then((d: { settings?: Partial<SiteSettings> } | null) => {
          if (d?.settings) setSiteSettings({ ...DEFAULT_SITE_SETTINGS, ...d.settings });
        })
        .catch(() => {});
    }

    if (section === 'affiliates') {
      fetch('/api/admin/affiliate-settings')
        .then((r) => (r.ok ? r.json() : null))
        .then(
          (
            cfg: {
              settings?: {
                referrerBonus: number;
                referredBonus: number;
                minDeposit: number;
                maxDeposit: number;
                validDays: number;
              };
            } | null,
          ) => {
            if (cfg?.settings) {
              setAffiliateInitialSettings({
                referrerBonus: String(cfg.settings.referrerBonus),
                referredBonus: String(cfg.settings.referredBonus),
                minDeposit: String(cfg.settings.minDeposit),
                maxDeposit: String(cfg.settings.maxDeposit),
                validDays: String(cfg.settings.validDays),
              });
            }
          },
        )
        .catch(() => {});
    }

    setPlayers(pRes.players ?? []);
    setTransactions(tRes.transactions ?? []);
    setLedger(tRes.ledger ?? []);
    setRedemptions(rRes.redemptions ?? []);
    setGameAccounts(gRes.accounts ?? []);
    setAllowedGames(gRes.allowedGames ?? []);
    setAffiliateLeads(aRes.leads ?? []);
    setReferrals(aRes.referrals ?? []);
    setTickets(sRes.tickets ?? []);
    setTicketsHasMore(Boolean(sRes.hasMore));
    setTeamMembers(sRes.teamMembers ?? []);
    if (sRes.actorId) setActorId(sRes.actorId);
    setSpins(sRes.spins ?? []);
    setConsents(sRes.consents ?? []);
    setStaffList(stRes.staff ?? []);
    setPlans(plRes.plans ?? []);
    setLoading(false);
  }, [section]);

  useEffect(() => {
    if (section !== 'audit-logs') return;
    let cancelled = false;
    const qs = new URLSearchParams({
      role: auditRoleFilter,
      entityType: auditEntityFilter,
      action: auditActionFilter,
      search,
      dateFrom: auditDateFrom,
      dateTo: auditDateTo,
      page: String(page),
      perPage: String(perPage),
    });
    fetch(`/api/admin/audit-logs?${qs.toString()}`)
      .then((r) => (r.ok ? r.json() : null))
      .then(
        (
          d: {
            logs?: AuditLogRow[];
            total?: number;
            totalPages?: number;
          } | null,
        ) => {
          if (!cancelled && d) {
            setAuditLogs(d.logs ?? []);
            setAuditTotal(d.total ?? 0);
            setAuditTotalPages(d.totalPages ?? 1);
          }
        },
      )
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [
    section,
    auditRoleFilter,
    auditEntityFilter,
    auditActionFilter,
    search,
    auditDateFrom,
    auditDateTo,
    page,
    perPage,
  ]);

  const loadMoreTickets = async () => {
    if (loadingMoreTickets || !ticketsHasMore) return;
    setLoadingMoreTickets(true);
    const res = await fetch(`/api/admin/support?limit=15&offset=${tickets.length}`)
      .then((r) => r.json().catch(() => null))
      .catch(() => null);
    setLoadingMoreTickets(false);
    if (res?.tickets?.length) {
      setTickets((prev) => [...prev, ...res.tickets]);
      setTicketsHasMore(Boolean(res.hasMore));
    } else {
      setTicketsHasMore(false);
    }
  };

  useEffect(() => {
    queueMicrotask(() => {
      void loadAll();
    });
  }, [loadAll]);

  const runAction = async (url: string, body: Record<string, unknown>, successMsg: string) => {
    setBanner(null);
    const res = await fetch(url, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const data = (await res.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
    if (!res.ok || !data?.ok) {
      const errMsg = data?.error || 'Action failed.';
      setBanner({ ok: false, text: errMsg });
      toast.error(errMsg);
      return;
    }
    setBanner({ ok: true, text: successMsg });
    toast.success(successMsg);
    void fetch('/api/audit-logs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        actorEmail: actorEmail || 'admin',
        actorRole,
        action: `admin_update:${url.replace('/api/admin/', '')}`,
        entityType: url.replace('/api/admin/', ''),
        details: { summary: successMsg, ...body },
      }),
    }).catch(() => {});
    await loadAll();
  };

  const runDelete = async (url: string, body: Record<string, unknown>, successMsg: string) => {
    if (
      typeof window !== 'undefined' &&
      !window.confirm('Are you sure you want to delete this record?')
    ) {
      return;
    }
    setBanner(null);
    const res = await fetch(url, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const data = (await res.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
    if (!res.ok || !data?.ok) {
      const errMsg = data?.error || 'Delete failed.';
      setBanner({ ok: false, text: errMsg });
      toast.error(errMsg);
      return;
    }
    setBanner({ ok: true, text: successMsg });
    toast.success(successMsg);
    void fetch('/api/audit-logs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        actorEmail: actorEmail || 'admin',
        actorRole,
        action: `admin_delete:${url.replace('/api/admin/', '')}`,
        entityType: url.replace('/api/admin/', ''),
        details: { summary: successMsg, ...body },
      }),
    }).catch(() => {});
    await loadAll();
  };

  if (authError) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0B0F17] px-6 py-20 text-center">
        <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-[#111827] p-8 shadow-2xl">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-400">
            <Shield className="h-6 w-6" />
          </div>
          <h1 className="mt-4 font-['Outfit'] text-2xl font-bold text-white">
            Admin Access Restricted
          </h1>
          <p className="mt-2 text-sm text-slate-400">{authError}</p>
          <Link
            href="/admin/login"
            className="mt-6 inline-block rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-500"
          >
            Sign In to Admin Console
          </Link>
        </div>
      </div>
    );
  }

  const q = search.trim().toLowerCase();
  const matches = (val: unknown) => !q || JSON.stringify(val).toLowerCase().includes(q);
  const paginate = <T,>(arr: T[], filterFn: (item: T) => boolean = () => true) => {
    const filtered = arr.filter((item) => matches(item) && filterFn(item));
    const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
    const safePage = Math.min(page, totalPages);
    const slice = filtered.slice((safePage - 1) * perPage, safePage * perPage);
    return { filtered, slice, totalPages, safePage };
  };

  const navGroups: Array<{
    group: string;
    items: Array<{
      id: AdminSection;
      href: string;
      label: string;
      perm: string;
      icon: React.ReactNode;
    }>;
  }> = [
    {
      group: 'Overview',
      items: [
        {
          id: 'overview',
          href: '/admin',
          label: 'Dashboard',
          perm: 'view_overview',
          icon: <Activity className="h-4 w-4" />,
        },
      ],
    },
    {
      group: 'Operations',
      items: [
        {
          id: 'players',
          href: '/admin/players',
          label: 'Players & Wallets',
          perm: 'manage_players',
          icon: <Users className="h-4 w-4" />,
        },
        {
          id: 'deposits',
          href: '/admin/deposits',
          label: 'Deposits & Ledger',
          perm: 'manage_deposits',
          icon: <Wallet className="h-4 w-4" />,
        },
        {
          id: 'redemptions',
          href: '/admin/redemptions',
          label: 'Redemptions',
          perm: 'manage_redemptions',
          icon: <ArrowDownUp className="h-4 w-4" />,
        },
        {
          id: 'game-accounts',
          href: '/admin/game-accounts',
          label: 'Game Accounts',
          perm: 'manage_game_accounts',
          icon: <Gamepad2 className="h-4 w-4" />,
        },
      ],
    },
    {
      group: 'Growth & Support',
      items: [
        {
          id: 'affiliates',
          href: '/admin/affiliates',
          label: 'Affiliates & Referrals',
          perm: 'manage_affiliates',
          icon: <Handshake className="h-4 w-4" />,
        },
        {
          id: 'support',
          href: '/admin/support',
          label: 'Support Inbox',
          perm: 'manage_support',
          icon: <Headphones className="h-4 w-4" />,
        },
        {
          id: 'plans',
          href: '/admin/plans',
          label: 'Deposit Plans',
          perm: 'manage_plans',
          icon: <CreditCard className="h-4 w-4" />,
        },
      ],
    },
    {
      group: 'System',
      items: [
        {
          id: 'activity',
          href: '/admin/activity',
          label: 'Spins & Consents',
          perm: 'manage_activity',
          icon: <Activity className="h-4 w-4" />,
        },
        {
          id: 'audit-logs',
          href: '/admin/audit-logs',
          label: 'Audit Logs',
          perm: 'view_audit_logs',
          icon: <FileText className="h-4 w-4" />,
        },
        {
          id: 'settings',
          href: '/admin/settings',
          label: 'Website Settings',
          perm: 'manage_settings',
          icon: <SlidersHorizontal className="h-4 w-4" />,
        },
        {
          id: 'staff',
          href: '/admin/staff',
          label: 'Staff & Roles',
          perm: 'manage_staff',
          icon: <UserPlus className="h-4 w-4" />,
        },
      ],
    },
  ];

  const visibleNavGroups = navGroups
    .map((g) => ({
      ...g,
      items: g.items.filter(
        (item) =>
          actorRole === 'admin' ||
          actorPermissions.length === 0 ||
          actorPermissions.includes(item.perm),
      ),
    }))
    .filter((g) => g.items.length > 0);

  const activeNavItem = navGroups.flatMap((g) => g.items).find((item) => item.id === activeTab);

  const sidebarContent = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between border-b border-slate-800 px-5">
        <Link href="/admin" className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
            <Shield className="h-4 w-4" />
          </div>
          <div>
            <div className="font-['Outfit'] text-sm font-bold tracking-tight text-white">
              99S Operations
            </div>
            <div className="flex items-center gap-1.5 text-[10px] font-medium">
              <span
                className={`inline-block h-1.5 w-1.5 rounded-full ${
                  mode === 'supabase' ? 'bg-emerald-400' : 'bg-amber-400'
                }`}
              />
              <span className={mode === 'supabase' ? 'text-emerald-400' : 'text-amber-400'}>
                {mode === 'supabase' ? 'Live Database' : 'DB Env Required'}
              </span>
            </div>
          </div>
        </Link>
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={() => setSidebarOpen(false)}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <nav aria-label="Admin sections" className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
        {visibleNavGroups.map((grp) => (
          <div key={grp.group}>
            <p className="mb-1.5 px-3 text-[10px] font-semibold tracking-wider text-slate-500 uppercase">
              {grp.group}
            </p>
            <div className="space-y-0.5">
              {grp.items.map((p) => {
                const isCurrent = pathname === p.href || activeTab === p.id;
                const activeCls =
                  adminTheme === 'light'
                    ? 'bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200 font-semibold'
                    : 'bg-indigo-500/15 text-indigo-300 ring-1 ring-indigo-500/30';
                const idleCls =
                  adminTheme === 'light'
                    ? 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    : 'text-slate-400 hover:bg-slate-800/70 hover:text-slate-100';
                const activeIconCls = adminTheme === 'light' ? 'text-indigo-600' : 'text-indigo-400';
                return (
                  <Link
                    key={p.href}
                    href={p.href}
                    onClick={() => setSidebarOpen(false)}
                    aria-current={isCurrent ? 'page' : undefined}
                    className={`flex items-center justify-between rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                      isCurrent ? activeCls : idleCls
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <span className={isCurrent ? activeIconCls : 'text-slate-400'}>{p.icon}</span>
                      <span>{p.label}</span>
                    </span>
                    {p.id === 'support' && stats.openSupportTickets > 0 && (
                      <span className="flex h-4 min-w-[18px] items-center justify-center rounded-full bg-rose-500 px-1.5 text-[10px] font-bold text-white">
                        {stats.openSupportTickets}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-slate-800 p-3">
        <div className="mb-2.5 rounded-lg bg-[#0B0F17] px-3 py-2">
          <p className="text-[10px] font-semibold tracking-wider text-slate-500 uppercase">
            Signed in as
          </p>
          <p className="truncate text-xs font-medium text-slate-200">{actorEmail || 'Staff'}</p>
        </div>
        <button
          type="button"
          onClick={async () => {
            await fetch('/api/admin/login', { method: 'DELETE' });
            router.push('/admin/login');
          }}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-700/80 bg-slate-800/50 px-3 py-2 text-xs font-semibold text-slate-300 transition-colors hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-300"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div
      data-admin-theme={adminTheme}
      className="admin-shell min-h-screen overflow-x-clip bg-[var(--adm-bg)] text-[var(--adm-text)] transition-colors duration-200"
    >
      <aside className="hidden border-r border-[var(--adm-border)] bg-[var(--adm-sidebar)] lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-64">
        {sidebarContent}
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 h-full w-64 border-r border-[var(--adm-border)] bg-[var(--adm-sidebar)] shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      <div className="flex min-h-screen min-w-0 flex-1 flex-col lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-[var(--adm-border)] bg-[var(--adm-header)] px-4 backdrop-blur sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Open navigation"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg border border-slate-800 bg-[#111827] p-2 text-slate-300 hover:text-white lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div>
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
                <span>Operations</span>
                <span>/</span>
                <span className="text-slate-300">{activeNavItem?.label ?? 'Dashboard'}</span>
              </div>
              <h1 className="font-['Outfit'] text-lg font-bold tracking-tight text-white sm:text-xl">
                {activeNavItem?.label ?? 'Dashboard'}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="relative hidden sm:block">
              <Search className="pointer-events-none absolute top-2.5 left-3 h-3.5 w-3.5 text-slate-500" />
              <input
                type="text"
                placeholder="Search any record..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                className="w-56 rounded-lg border border-slate-800 bg-[#111827] py-1.5 pr-3 pl-8 text-xs text-slate-100 placeholder-slate-500 focus:border-indigo-500 focus:outline-none lg:w-64"
              />
            </div>
            <button
              type="button"
              onClick={toggleAdminTheme}
              aria-label={adminTheme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              title={adminTheme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-[#111827] px-2.5 py-1.5 text-xs font-semibold text-slate-200 transition-colors hover:border-indigo-500/50"
            >
              {adminTheme === 'dark' ? (
                <Sun className="h-3.5 w-3.5 text-amber-400" />
              ) : (
                <Moon className="h-3.5 w-3.5 text-indigo-600" />
              )}
              <span className="hidden md:inline">{adminTheme === 'dark' ? 'Light' : 'Dark'}</span>
            </button>
            <button
              type="button"
              onClick={() => void loadAll()}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-[#111827] px-3 py-1.5 text-xs font-semibold text-slate-200 transition-colors hover:border-slate-700 hover:bg-slate-800"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <NotificationBell audience="admin" />
          </div>
        </header>

        <div className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6">
          <div className="relative mb-4 sm:hidden">
            <Search className="pointer-events-none absolute top-2.5 left-3 h-3.5 w-3.5 text-slate-500" />
            <input
              type="text"
              placeholder="Search any record..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-lg border border-slate-800 bg-[#111827] py-2 pr-3 pl-8 text-xs text-slate-100 placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          {banner && (
            <div
              className={`mb-5 flex items-center gap-2 rounded-xl border px-4 py-3 text-xs font-semibold ${
                banner.ok
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                  : 'border-rose-500/30 bg-rose-500/10 text-rose-300'
              }`}
            >
              {banner.ok ? (
                <CheckCircle2 className="h-4 w-4" />
              ) : (
                <AlertCircle className="h-4 w-4" />
              )}
              <span>{banner.text}</span>
            </div>
          )}

          {activeTab === 'overview' && (
            <OverviewSection
              stats={stats}
              recentLedger={recentLedger}
              tableFilter={tableFilter}
              setTableFilter={setTableFilter}
              perPage={perPage}
              setPerPage={setPerPage}
              setPage={setPage}
              paginate={paginate}
            />
          )}

          {activeTab === 'players' && (
            <PlayersSection
              players={players}
              tableFilter={tableFilter}
              setTableFilter={setTableFilter}
              perPage={perPage}
              setPerPage={setPerPage}
              setPage={setPage}
              paginate={paginate}
              runAction={runAction}
              runDelete={runDelete}
              setEditModal={setEditModal}
            />
          )}

          {activeTab === 'deposits' && (
            <DepositsSection
              transactions={transactions}
              ledger={ledger}
              tableFilter={tableFilter}
              setTableFilter={setTableFilter}
              perPage={perPage}
              setPerPage={setPerPage}
              setPage={setPage}
              paginate={paginate}
              matches={matches}
              runAction={runAction}
              runDelete={runDelete}
              setEditModal={setEditModal}
            />
          )}

          {activeTab === 'redemptions' && (
            <RedemptionsSection
              redemptions={redemptions}
              tableFilter={tableFilter}
              setTableFilter={setTableFilter}
              perPage={perPage}
              setPerPage={setPerPage}
              setPage={setPage}
              paginate={paginate}
              runAction={runAction}
              runDelete={runDelete}
              setEditModal={setEditModal}
            />
          )}

          {activeTab === 'game-accounts' && (
            <GameAccountsSection
              gameAccounts={gameAccounts}
              allowedGames={allowedGames}
              tableFilter={tableFilter}
              setTableFilter={setTableFilter}
              perPage={perPage}
              setPerPage={setPerPage}
              setPage={setPage}
              paginate={paginate}
              runAction={runAction}
              runDelete={runDelete}
              setEditModal={setEditModal}
            />
          )}

          {activeTab === 'affiliates' && (
            <AffiliatesSection
              affiliateLeads={affiliateLeads}
              referrals={referrals}
              tableFilter={tableFilter}
              setTableFilter={setTableFilter}
              perPage={perPage}
              setPerPage={setPerPage}
              setPage={setPage}
              paginate={paginate}
              matches={matches}
              runAction={runAction}
              runDelete={runDelete}
              setEditModal={setEditModal}
              initialSettings={affiliateInitialSettings}
            />
          )}

          {activeTab === 'support' && (
            <SupportSection
              tickets={tickets}
              teamMembers={teamMembers}
              actorId={actorId}
              ticketsHasMore={ticketsHasMore}
              loadingMoreTickets={loadingMoreTickets}
              loadMoreTickets={loadMoreTickets}
              runAction={runAction}
            />
          )}

          {activeTab === 'activity' && (
            <ActivitySection spins={spins} consents={consents} matches={matches} />
          )}

          {activeTab === 'staff' && (
            <StaffSection
              staffList={staffList}
              loadAll={loadAll}
              runAction={runAction}
              runDelete={runDelete}
              setEditModal={setEditModal}
            />
          )}

          {activeTab === 'plans' && (
            <PlansSection
              plans={plans}
              loadAll={loadAll}
              runAction={runAction}
              runDelete={runDelete}
              setEditModal={setEditModal}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsSection siteSettings={siteSettings} setSiteSettings={setSiteSettings} />
          )}

          {activeTab === 'audit-logs' && (
            <AuditLogsSection
              auditLogs={auditLogs}
              auditTotal={auditTotal}
              auditTotalPages={auditTotalPages}
              auditRoleFilter={auditRoleFilter}
              setAuditRoleFilter={setAuditRoleFilter}
              auditEntityFilter={auditEntityFilter}
              setAuditEntityFilter={setAuditEntityFilter}
              auditActionFilter={auditActionFilter}
              setAuditActionFilter={setAuditActionFilter}
              auditDateFrom={auditDateFrom}
              setAuditDateFrom={setAuditDateFrom}
              auditDateTo={auditDateTo}
              setAuditDateTo={setAuditDateTo}
              setSearch={setSearch}
              page={page}
              setPage={setPage}
              perPage={perPage}
              setPerPage={setPerPage}
              loadAll={loadAll}
            />
          )}
        </div>
      </div>

      <AdminEditModal editModal={editModal} setEditModal={setEditModal} runAction={runAction} />
    </div>
  );
};
