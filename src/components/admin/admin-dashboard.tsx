'use client';

import React, { useCallback, useEffect, useState } from 'react';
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
  Eye,
  EyeOff,
  Menu,
  X,
  CreditCard,
  Pencil,
  Trash2,
  SlidersHorizontal,
  Sun,
  Moon,
  FileText,
} from 'lucide-react';
import { toast } from '@/components/ui/toast';
import { DEFAULT_SITE_SETTINGS, type SiteSettings } from '@/lib/site-settings';
import { NotificationBell } from '@/components/layout/notification-bell';
import {
  AdminSupportMessenger,
  type MessengerTicket,
  type TeamMember,
} from '@/components/admin/admin-support-messenger';

export type AdminSection =
  | 'overview'
  | 'players'
  | 'deposits'
  | 'redemptions'
  | 'game-accounts'
  | 'affiliates'
  | 'support'
  | 'activity'
  | 'staff'
  | 'plans'
  | 'settings'
  | 'audit-logs';

interface PlanRow {
  id: string;
  name: string;
  priceUsd: number;
  depositCredits: number;
  bonusCredits: number;
  badge: string | null;
  isPopular: boolean;
  isActive: boolean;
}

const STAFF_PERMISSIONS = [
  { key: 'view_overview', label: 'View Overview & KPIs' },
  { key: 'manage_players', label: 'Manage Players & Wallets' },
  { key: 'manage_deposits', label: 'Manage Deposits & Ledger' },
  { key: 'manage_redemptions', label: 'Manage Redemptions' },
  { key: 'manage_game_accounts', label: 'Manage Game Accounts' },
  { key: 'manage_affiliates', label: 'Manage Affiliates & Referrals' },
  { key: 'manage_support', label: 'Support Inbox & Messenger' },
  { key: 'manage_activity', label: 'Spins & Compliance Consents' },
  { key: 'manage_plans', label: 'Manage Deposit Plans' },
  { key: 'manage_settings', label: 'Manage Website Settings' },
  { key: 'view_audit_logs', label: 'View Audit Logs' },
  { key: 'manage_staff', label: 'Manage Staff & Permissions' },
];

interface StaffRow {
  id: string;
  full_name: string;
  role: 'player' | 'staff' | 'admin';
  permissions: string[];
  created_at: string;
}

interface OverviewStats {
  totalPlayers: number;
  totalGameAccounts: number;
  totalDepositsUsd: number;
  pendingRedemptions: number;
  pendingAffiliates: number;
  openSupportTickets: number;
  totalReferrals: number;
  totalSpins: number;
}

interface PlayerRow {
  id: string;
  full_name: string;
  date_of_birth: string;
  state_code: string | null;
  referral_code: string | null;
  referred_by_code: string | null;
  role: 'player' | 'staff' | 'admin';
  created_at: string;
  wallet: {
    id: string;
    gold_coins: number;
    sweeps_coins: number;
    sweeps_coins_unplayed: number;
    sweeps_coins_redeemable: number;
  } | null;
}

interface TxRow {
  id: string;
  user_id: string;
  package_id: string | null;
  gateway_provider: string;
  amount_usd: number;
  gold_coins_credited: number;
  sweeps_coins_bonus: number;
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'refunded';
  created_at: string;
}

interface LedgerRow {
  id: string;
  wallet_id: string;
  currency: 'GC' | 'SC';
  amount: number;
  balance_after: number;
  reason: string;
  reference_id: string | null;
  created_at: string;
}

interface RedemptionRow {
  id: string;
  user_id: string;
  amount_sc: number;
  method: string;
  destination_account: string;
  status: 'pending' | 'approved' | 'processing' | 'completed' | 'rejected';
  review_notes: string | null;
  created_at: string;
}

interface GameAccountRow {
  id: string;
  user_id: string;
  game_slug: string;
  game_username: string;
  balance_snapshot: number;
  score_snapshot: number;
  status: 'pending' | 'active' | 'suspended' | 'closed';
  created_at: string;
}

interface AffiliateLeadRow {
  id: string;
  name: string;
  email: string;
  audience_channel: string | null;
  website_url: string | null;
  status: 'pending' | 'reviewed' | 'contacted' | 'approved' | 'rejected';
  created_at: string;
}

interface ReferralRow {
  id: string;
  referrer_id: string;
  referred_email: string;
  referral_code: string;
  deposit_made: boolean;
  qualifying_deposit_usd: number;
  reward_amount: number;
  status: 'pending_deposit' | 'rewarded' | 'blocked_fraud';
  created_at: string;
}

interface SpinRow {
  id: string;
  user_id: string;
  prize_type: string;
  gc_amount: number;
  sc_amount: number;
  streak_day: number;
  spun_at: string;
}

interface ConsentRow {
  id: string;
  user_id: string | null;
  document_slug: string;
  version: string;
  accepted_at: string;
}

function TableControls({
  filterValue,
  onFilterChange,
  filterOptions,
  perPage,
  onPerPageChange,
  page,
  totalPages,
  totalItems,
  onPageChange,
}: {
  filterValue: string;
  onFilterChange: (v: string) => void;
  filterOptions: Array<{ value: string; label: string }>;
  perPage: number;
  onPerPageChange: (n: number) => void;
  page: number;
  totalPages: number;
  totalItems: number;
  onPageChange: (p: number) => void;
}) {
  return (
    <div className="mb-3 flex flex-wrap items-center justify-between gap-3 text-xs">
      <div className="flex flex-wrap items-center gap-2">
        <select
          value={filterValue}
          onChange={(e) => {
            onFilterChange(e.target.value);
            onPageChange(1);
          }}
          className="rounded-lg border border-slate-700/80 bg-[#111827] px-3 py-1.5 font-medium text-slate-200 focus:border-indigo-500 focus:outline-none"
        >
          {filterOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <label className="flex items-center gap-1.5 text-slate-400">
          Rows:
          <select
            value={perPage}
            onChange={(e) => {
              onPerPageChange(Number(e.target.value));
              onPageChange(1);
            }}
            className="rounded-lg border border-slate-700/80 bg-[#111827] px-2 py-1.5 font-medium text-slate-200 focus:border-indigo-500 focus:outline-none"
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={20}>20</option>
            <option value={50}>50</option>
          </select>
        </label>
        <span className="rounded-md bg-slate-800/80 px-2 py-1 text-[11px] font-medium text-slate-400">
          {totalItems} total
        </span>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => onPageChange(Math.max(1, page - 1))}
            className="rounded-lg border border-slate-700/80 bg-[#111827] px-2.5 py-1 font-medium text-slate-200 hover:bg-slate-800 disabled:opacity-40"
          >
            Prev
          </button>
          <span className="text-slate-400">
            {page} / {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => onPageChange(Math.min(totalPages, page + 1))}
            className="rounded-lg border border-[var(--border)] bg-[var(--bg-input)] px-2.5 py-1 font-bold text-white disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}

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
  const [affiliateLeads, setAffiliateLeads] = useState<AffiliateLeadRow[]>([]);
  const [referrals, setReferrals] = useState<ReferralRow[]>([]);
  const [tickets, setTickets] = useState<MessengerTicket[]>([]);
  const [ticketsHasMore, setTicketsHasMore] = useState(false);
  const [loadingMoreTickets, setLoadingMoreTickets] = useState(false);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [spins, setSpins] = useState<SpinRow[]>([]);
  const [consents, setConsents] = useState<ConsentRow[]>([]);
  const [staffList, setStaffList] = useState<StaffRow[]>([]);
  const [newStaffName, setNewStaffName] = useState('');
  const [newStaffEmail, setNewStaffEmail] = useState('');
  const [newStaffPass, setNewStaffPass] = useState('');
  const [showStaffPass, setShowStaffPass] = useState(false);
  const [newStaffRole, setNewStaffRole] = useState<'staff' | 'admin'>('staff');
  const [newStaffPerms, setNewStaffPerms] = useState<string[]>(['view_overview', 'manage_support']);
  const [plans, setPlans] = useState<PlanRow[]>([]);
  const [planName, setPlanName] = useState('');
  const [planPrice, setPlanPrice] = useState('');
  const [planDeposit, setPlanDeposit] = useState('');
  const [planBonus, setPlanBonus] = useState('');
  const [planBadge, setPlanBadge] = useState('');
  const [refReferrerBonus, setRefReferrerBonus] = useState('10');
  const [refReferredBonus, setRefReferredBonus] = useState('10');
  const [refMinDeposit, setRefMinDeposit] = useState('10');
  const [refMaxDeposit, setRefMaxDeposit] = useState('500');
  const [refValidDays, setRefValidDays] = useState('14');
  const [savingRefSettings, setSavingRefSettings] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [adminTheme, setAdminTheme] = useState<'dark' | 'light'>('dark');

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
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [savingSiteSettings, setSavingSiteSettings] = useState(false);
  const [auditLogs, setAuditLogs] = useState<
    Array<{
      id: string;
      actor_id: string | null;
      actor_email: string | null;
      actor_role: string;
      action: string;
      entity_type: string;
      entity_id: string | null;
      details: Record<string, unknown>;
      ip_address: string | null;
      created_at: string;
    }>
  >([]);
  const [auditTotal, setAuditTotal] = useState(0);
  const [auditTotalPages, setAuditTotalPages] = useState(1);
  const [auditRoleFilter, setAuditRoleFilter] = useState('all');
  const [auditEntityFilter, setAuditEntityFilter] = useState('all');
  const [auditActionFilter, setAuditActionFilter] = useState('');
  const [auditDateFrom, setAuditDateFrom] = useState('');
  const [auditDateTo, setAuditDateTo] = useState('');
  const [editModal, setEditModal] = useState<
    | { kind: 'player'; data: PlayerRow; role: string; adjustAmount: string; adjustCurrency: 'SC' | 'GC' }
    | { kind: 'transaction'; data: TxRow; status: string }
    | { kind: 'redemption'; data: RedemptionRow; status: string; reviewNotes: string }
    | { kind: 'gameAccount'; data: GameAccountRow; status: string; balanceSnapshot: string }
    | { kind: 'affiliateLead'; data: AffiliateLeadRow; status: string }
    | { kind: 'referral'; data: ReferralRow; status: string }
    | { kind: 'plan'; data: PlanRow; name: string; priceUsd: string; depositCredits: string; bonusCredits: string; badge: string; isActive: boolean }
    | { kind: 'staff'; data: StaffRow; role: 'player' | 'staff' | 'admin'; permissions: string[] }
    | null
  >(null);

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
          if (d?.settings) {
            setSiteSettings({ ...DEFAULT_SITE_SETTINGS, ...d.settings });
          }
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
              setRefReferrerBonus(String(cfg.settings.referrerBonus));
              setRefReferredBonus(String(cfg.settings.referredBonus));
              setRefMinDeposit(String(cfg.settings.minDeposit));
              setRefMaxDeposit(String(cfg.settings.maxDeposit));
              setRefValidDays(String(cfg.settings.validDays));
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
            logs?: typeof auditLogs;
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
    if (res?.tickets) {
      setTickets((prev) => [...prev, ...res.tickets]);
      setTicketsHasMore(Boolean(res.hasMore));
    }
    setLoadingMoreTickets(false);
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
        actorRole: 'admin',
        action: `admin_update:${url.replace('/api/admin/', '')}`,
        entityType: url.replace('/api/admin/', ''),
        details: { summary: successMsg, ...body },
      }),
    }).catch(() => {});
    await loadAll();
  };

  const runDelete = async (url: string, body: Record<string, unknown>, successMsg: string) => {
    if (typeof window !== 'undefined' && !window.confirm('Are you sure you want to delete this record?')) {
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
        actorRole: 'admin',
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
    items: Array<{ id: AdminSection; href: string; label: string; icon: React.ReactNode }>;
  }> = [
    {
      group: 'Overview',
      items: [
        { id: 'overview', href: '/admin', label: 'Dashboard', icon: <Activity className="h-4 w-4" /> },
      ],
    },
    {
      group: 'Operations',
      items: [
        { id: 'players', href: '/admin/players', label: 'Players & Wallets', icon: <Users className="h-4 w-4" /> },
        { id: 'deposits', href: '/admin/deposits', label: 'Deposits & Ledger', icon: <Wallet className="h-4 w-4" /> },
        { id: 'redemptions', href: '/admin/redemptions', label: 'Redemptions', icon: <ArrowDownUp className="h-4 w-4" /> },
        { id: 'game-accounts', href: '/admin/game-accounts', label: 'Game Accounts', icon: <Gamepad2 className="h-4 w-4" /> },
      ],
    },
    {
      group: 'Growth & Support',
      items: [
        { id: 'affiliates', href: '/admin/affiliates', label: 'Affiliates & Referrals', icon: <Handshake className="h-4 w-4" /> },
        { id: 'support', href: '/admin/support', label: 'Support Inbox', icon: <Headphones className="h-4 w-4" /> },
        { id: 'plans', href: '/admin/plans', label: 'Deposit Plans', icon: <CreditCard className="h-4 w-4" /> },
      ],
    },
    {
      group: 'System',
      items: [
        { id: 'activity', href: '/admin/activity', label: 'Spins & Consents', icon: <Activity className="h-4 w-4" /> },
        { id: 'audit-logs', href: '/admin/audit-logs', label: 'Audit Logs', icon: <FileText className="h-4 w-4" /> },
        { id: 'settings', href: '/admin/settings', label: 'Website Settings', icon: <SlidersHorizontal className="h-4 w-4" /> },
        { id: 'staff', href: '/admin/staff', label: 'Staff & Roles', icon: <UserPlus className="h-4 w-4" /> },
      ],
    },
  ];

  const activeNavItem = navGroups.flatMap((g) => g.items).find((item) => item.id === activeTab);

  const sidebarContent = (
    <div className="flex h-full flex-col">
      {/* Sidebar Brand */}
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

      {/* Navigation Groups */}
      <nav aria-label="Admin sections" className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
        {navGroups.map((grp) => (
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

      {/* Bottom Staff Profile + Sign Out */}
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
      {/* Fixed Desktop Sidebar */}
      <aside className="hidden border-r border-[var(--adm-border)] bg-[var(--adm-sidebar)] lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-64">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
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

      {/* Main Content Shell */}
      <div className="flex min-h-screen min-w-0 flex-1 flex-col lg:pl-64">
        {/* Sticky Top Header */}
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

        {/* Page Body */}
        <div className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6">
          {/* Mobile Search */}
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

          {/* Action Banner */}
          {banner && (
            <div
              className={`mb-5 flex items-center gap-2 rounded-xl border px-4 py-3 text-xs font-semibold ${
                banner.ok
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                  : 'border-rose-500/30 bg-rose-500/10 text-rose-300'
              }`}
            >
              {banner.ok ? <CheckCircle2 className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
              <span>{banner.text}</span>
            </div>
          )}

          {/* Executive KPI Grid (shown on Overview) */}
          {activeTab === 'overview' && (
            <div className="mb-6 grid grid-cols-2 gap-3.5 sm:grid-cols-4">
              {[
                { label: 'Total Players', val: stats.totalPlayers, icon: <Users className="h-4 w-4 text-indigo-400" />, accent: 'bg-indigo-500/10 border-indigo-500/20' },
                { label: 'Game Accounts', val: stats.totalGameAccounts, icon: <Gamepad2 className="h-4 w-4 text-sky-400" />, accent: 'bg-sky-500/10 border-sky-500/20' },
                { label: 'Total Deposits', val: `$${stats.totalDepositsUsd.toFixed(2)}`, icon: <Wallet className="h-4 w-4 text-emerald-400" />, accent: 'bg-emerald-500/10 border-emerald-500/20' },
                { label: 'Pending Redemptions', val: stats.pendingRedemptions, icon: <ArrowDownUp className="h-4 w-4 text-amber-400" />, accent: 'bg-amber-500/10 border-amber-500/20' },
                { label: 'Pending Affiliates', val: stats.pendingAffiliates, icon: <Handshake className="h-4 w-4 text-violet-400" />, accent: 'bg-violet-500/10 border-violet-500/20' },
                { label: 'Open Support Chats', val: stats.openSupportTickets, icon: <Headphones className="h-4 w-4 text-rose-400" />, accent: 'bg-rose-500/10 border-rose-500/20' },
                { label: 'Total Referrals', val: stats.totalReferrals, icon: <Users className="h-4 w-4 text-teal-400" />, accent: 'bg-teal-500/10 border-teal-500/20' },
                { label: 'Daily Spins', val: stats.totalSpins, icon: <Activity className="h-4 w-4 text-cyan-400" />, accent: 'bg-cyan-500/10 border-cyan-500/20' },
              ].map((kpi) => (
                <div
                  key={kpi.label}
                  className="rounded-xl border border-slate-800 bg-[#111827] p-4 transition-colors hover:border-slate-700"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold tracking-wide text-slate-400 uppercase">
                      {kpi.label}
                    </span>
                    <div className={`flex h-7 w-7 items-center justify-center rounded-lg border ${kpi.accent}`}>
                      {kpi.icon}
                    </div>
                  </div>
                  <div className="mt-2.5 font-['Outfit'] text-2xl font-bold text-white">
                    {kpi.val}
                  </div>
                </div>
              ))}
            </div>
          )}

      {/* Tab 1: Overview */}
      {activeTab === 'overview' && (() => {
        const paged = paginate(recentLedger, (r) => tableFilter === 'all' || r.currency === tableFilter);
        return (
        <section className="mt-6">
          <h2 className="mb-3 font-['Outfit'] text-xl font-black text-white">
            Latest Platform Ledger Activity
          </h2>
          <TableControls
            filterValue={tableFilter}
            onFilterChange={setTableFilter}
            filterOptions={[
              { value: 'all', label: 'All Currencies' },
              { value: 'GC', label: 'GC' },
              { value: 'SC', label: 'SC' },
            ]}
            perPage={perPage}
            onPerPageChange={setPerPage}
            page={paged.safePage}
            totalPages={paged.totalPages}
            totalItems={paged.filtered.length}
            onPageChange={setPage}
          />
          <div className="overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--bg-input)]">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[var(--border)] text-[var(--text-muted)]">
                <tr>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Reason</th>
                  <th className="px-4 py-3">Currency</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Balance After</th>
                  <th className="px-4 py-3">Reference</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)] font-mono">
                {paged.slice.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-6 text-center text-[var(--text-muted)]">
                      No ledger activity recorded yet.
                    </td>
                  </tr>
                ) : (
                  paged.slice.map((row) => (
                    <tr key={row.id}>
                      <td className="px-4 py-3 text-[var(--text-muted)]">
                        {new Date(row.created_at).toLocaleString()}
                      </td>
                      <td className="px-4 py-3 text-white">{row.reason}</td>
                      <td className="px-4 py-3">{row.currency}</td>
                      <td
                        className={`px-4 py-3 font-bold ${
                          Number(row.amount) >= 0 ? 'text-[var(--success)]' : 'text-red-400'
                        }`}
                      >
                        {Number(row.amount) >= 0 ? `+${row.amount}` : row.amount}
                      </td>
                      <td className="px-4 py-3 text-white">{row.balance_after}</td>
                      <td className="px-4 py-3 text-[var(--text-muted)]">{row.reference_id || '—'}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
        );
      })()}

      {/* Tab 2: Players & Wallets */}
      {activeTab === 'players' && (() => {
        const paged = paginate(players, (p) => tableFilter === 'all' || p.role === tableFilter);
        return (
        <section className="mt-6">
          <h2 className="mb-3 font-['Outfit'] text-xl font-black text-white">
            All Players &amp; Wallets
          </h2>
          <TableControls
            filterValue={tableFilter}
            onFilterChange={setTableFilter}
            filterOptions={[
              { value: 'all', label: 'All Roles' },
              { value: 'player', label: 'Players' },
              { value: 'staff', label: 'Staff' },
              { value: 'admin', label: 'Admins' },
            ]}
            perPage={perPage}
            onPerPageChange={setPerPage}
            page={paged.safePage}
            totalPages={paged.totalPages}
            totalItems={paged.filtered.length}
            onPageChange={setPage}
          />
          <div className="overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--bg-input)]">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[var(--border)] text-[var(--text-muted)]">
                <tr>
                  <th className="px-4 py-3">Player</th>
                  <th className="px-4 py-3">Ref Code</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">GC Balance</th>
                  <th className="px-4 py-3">SC Balance</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {paged.slice.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-6 text-center text-[var(--text-muted)]">
                      No player records found.
                    </td>
                  </tr>
                ) : (
                  paged.slice.map((p) => (
                    <tr key={p.id}>
                      <td className="px-4 py-3">
                        <div className="font-bold text-white">{p.full_name}</div>
                        <div className="font-mono text-[11px] text-[var(--text-muted)]">{p.id}</div>
                      </td>
                      <td className="px-4 py-3 font-mono text-[var(--accent)]">
                        {p.referral_code || '—'}
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={p.role}
                          onChange={(e) =>
                            void runAction(
                              '/api/admin/players',
                              { action: 'set_role', userId: p.id, role: e.target.value },
                              `Updated ${p.full_name} role to ${e.target.value}.`,
                            )
                          }
                          className="rounded-lg border border-[var(--border)] bg-[var(--bg-base)] px-2 py-1 text-xs text-white"
                        >
                          <option value="player">player</option>
                          <option value="staff">staff</option>
                          <option value="admin">admin</option>
                        </select>
                      </td>
                      <td className="px-4 py-3 font-mono text-[var(--accent)]">
                        {p.wallet ? p.wallet.gold_coins.toLocaleString() : '0'}
                      </td>
                      <td className="px-4 py-3 font-mono text-[var(--success)]">
                        {p.wallet ? p.wallet.sweeps_coins.toFixed(2) : '0.00'}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              void runAction(
                                '/api/admin/players',
                                { action: 'adjust_wallet', userId: p.id, currency: 'SC', amount: 10, note: 'Staff bonus' },
                                `Credited +10 SC to ${p.full_name}.`,
                              )
                            }
                            className="rounded-lg bg-[var(--success)]/15 px-2 py-1 font-bold text-[var(--success)]"
                          >
                            +10 SC
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              void runAction(
                                '/api/admin/players',
                                { action: 'adjust_wallet', userId: p.id, currency: 'SC', amount: -10, note: 'Staff debit' },
                                `Debited -10 SC from ${p.full_name}.`,
                              )
                            }
                            className="rounded-lg bg-red-500/15 px-2 py-1 font-bold text-red-400"
                          >
                            -10 SC
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              void runAction(
                                '/api/admin/players',
                                { action: 'adjust_wallet', userId: p.id, currency: 'GC', amount: 500, note: 'Staff GC' },
                                `Credited +500 GC to ${p.full_name}.`,
                              )
                            }
                            className="rounded-lg bg-[var(--accent)]/15 px-2 py-1 font-bold text-[var(--accent)]"
                          >
                            +500 GC
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setEditModal({
                                kind: 'player',
                                data: p,
                                role: p.role,
                                adjustAmount: '0',
                                adjustCurrency: 'SC',
                              })
                            }
                            className="inline-flex items-center gap-1 rounded-lg bg-indigo-500/15 px-2 py-1 font-bold text-indigo-300 hover:bg-indigo-500/25"
                          >
                            <Pencil className="h-3 w-3" /> Edit
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              void runDelete('/api/admin/players', { id: p.id }, `Deleted player ${p.full_name}.`)
                            }
                            className="inline-flex items-center gap-1 rounded-lg bg-rose-500/15 px-2 py-1 font-bold text-rose-300 hover:bg-rose-500/25"
                          >
                            <Trash2 className="h-3 w-3" /> Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
        );
      })()}

      {/* Tab 3: Deposits & Ledger */}
      {activeTab === 'deposits' && (() => {
        const pagedTx = paginate(transactions, (t) => tableFilter === 'all' || t.status === tableFilter);
        return (
        <section className="mt-6 space-y-6">
          <div>
            <h2 className="mb-3 font-['Outfit'] text-xl font-black text-white">
              Payment Transactions ({pagedTx.filtered.length})
            </h2>
            <TableControls
              filterValue={tableFilter}
              onFilterChange={setTableFilter}
              filterOptions={[
                { value: 'all', label: 'All Statuses' },
                { value: 'pending', label: 'Pending' },
                { value: 'completed', label: 'Completed' },
                { value: 'failed', label: 'Failed' },
                { value: 'refunded', label: 'Refunded' },
              ]}
              perPage={perPage}
              onPerPageChange={setPerPage}
              page={pagedTx.safePage}
              totalPages={pagedTx.totalPages}
              totalItems={pagedTx.filtered.length}
              onPageChange={setPage}
            />
            <div className="overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--bg-input)]">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[var(--border)] text-[var(--text-muted)]">
                  <tr>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">User ID</th>
                    <th className="px-4 py-3">Package</th>
                    <th className="px-4 py-3">Amount</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)]">
                  {pagedTx.slice.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-6 text-center text-[var(--text-muted)]">
                        No payment transactions found.
                      </td>
                    </tr>
                  ) : (
                    pagedTx.slice.map((tx) => (
                      <tr key={tx.id}>
                        <td className="px-4 py-3 text-[var(--text-muted)]">
                          {new Date(tx.created_at).toLocaleString()}
                        </td>
                        <td className="px-4 py-3 font-mono text-[11px] text-white">{tx.user_id}</td>
                        <td className="px-4 py-3 text-white">{tx.package_id || '—'}</td>
                        <td className="px-4 py-3 font-bold text-[var(--accent)]">
                          ${Number(tx.amount_usd).toFixed(2)}
                        </td>
                        <td className="px-4 py-3 font-bold text-white">{tx.status}</td>
                        <td className="px-4 py-3">
                          <div className="flex gap-1.5">
                            {tx.status !== 'completed' && (
                              <button
                                type="button"
                                onClick={() =>
                                  void runAction(
                                    '/api/admin/transactions',
                                    { transactionId: tx.id, status: 'completed' },
                                    'Deposit approved and wallet credited.',
                                  )
                                }
                                className="rounded-lg bg-[var(--success)]/15 px-2.5 py-1 font-bold text-[var(--success)]"
                              >
                                Approve &amp; Credit
                              </button>
                            )}
                            {tx.status === 'pending' && (
                              <button
                                type="button"
                                onClick={() =>
                                  void runAction(
                                    '/api/admin/transactions',
                                    { transactionId: tx.id, status: 'failed' },
                                    'Transaction marked failed.',
                                  )
                                }
                                className="rounded-lg bg-red-500/15 px-2.5 py-1 font-bold text-red-400"
                              >
                                Mark Failed
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() =>
                                setEditModal({ kind: 'transaction', data: tx, status: tx.status })
                              }
                              className="inline-flex items-center gap-1 rounded-lg bg-indigo-500/15 px-2 py-1 font-bold text-indigo-300 hover:bg-indigo-500/25"
                            >
                              <Pencil className="h-3 w-3" /> Edit
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                void runDelete('/api/admin/transactions', { id: tx.id }, 'Deleted transaction.')
                              }
                              className="inline-flex items-center gap-1 rounded-lg bg-rose-500/15 px-2 py-1 font-bold text-rose-300 hover:bg-rose-500/25"
                            >
                              <Trash2 className="h-3 w-3" /> Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div>
            <h3 className="mb-3 font-['Outfit'] text-lg font-bold text-white">
              Full Ledger Audit ({ledger.length})
            </h3>
            <div className="overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--bg-input)]">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[var(--border)] text-[var(--text-muted)]">
                  <tr>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Reason</th>
                    <th className="px-4 py-3">Currency</th>
                    <th className="px-4 py-3">Amount</th>
                    <th className="px-4 py-3">Balance After</th>
                    <th className="px-4 py-3">Reference</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)] font-mono">
                  {ledger.filter(matches).map((l) => (
                    <tr key={l.id}>
                      <td className="px-4 py-2.5 text-[var(--text-muted)]">
                        {new Date(l.created_at).toLocaleString()}
                      </td>
                      <td className="px-4 py-2.5 text-white">{l.reason}</td>
                      <td className="px-4 py-2.5">{l.currency}</td>
                      <td className="px-4 py-2.5 font-bold text-[var(--accent)]">{l.amount}</td>
                      <td className="px-4 py-2.5 text-white">{l.balance_after}</td>
                      <td className="px-4 py-2.5 text-[var(--text-muted)]">{l.reference_id || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
        );
      })()}

      {/* Tab 4: Redemptions */}
      {activeTab === 'redemptions' && (() => {
        const paged = paginate(redemptions, (r) => tableFilter === 'all' || r.status === tableFilter);
        return (
        <section className="mt-6">
          <h2 className="mb-3 font-['Outfit'] text-xl font-black text-white">
            Prize Redemptions
          </h2>
          <TableControls
            filterValue={tableFilter}
            onFilterChange={setTableFilter}
            filterOptions={[
              { value: 'all', label: 'All Statuses' },
              { value: 'pending', label: 'Pending' },
              { value: 'approved', label: 'Approved' },
              { value: 'completed', label: 'Completed' },
              { value: 'rejected', label: 'Rejected' },
            ]}
            perPage={perPage}
            onPerPageChange={setPerPage}
            page={paged.safePage}
            totalPages={paged.totalPages}
            totalItems={paged.filtered.length}
            onPageChange={setPage}
          />
          <div className="overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--bg-input)]">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[var(--border)] text-[var(--text-muted)]">
                <tr>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Method &amp; Destination</th>
                  <th className="px-4 py-3">Amount SC</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {paged.slice.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-6 text-center text-[var(--text-muted)]">
                      No redemption requests found.
                    </td>
                  </tr>
                ) : (
                  paged.slice.map((r) => (
                    <tr key={r.id}>
                      <td className="px-4 py-3 text-[var(--text-muted)]">
                        {new Date(r.created_at).toLocaleString()}
                      </td>
                      <td className="px-4 py-3 text-white">
                        <div className="font-bold uppercase">{r.method}</div>
                        <div className="font-mono text-[11px] text-[var(--text-muted)]">
                          {r.destination_account}
                        </div>
                      </td>
                      <td className="px-4 py-3 font-mono font-bold text-[var(--success)]">
                        {Number(r.amount_sc).toFixed(2)} SC
                      </td>
                      <td className="px-4 py-3 font-bold text-white">{r.status}</td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              void runAction(
                                '/api/admin/redemptions',
                                { redemptionId: r.id, status: 'approved' },
                                'Redemption approved.',
                              )
                            }
                            className="rounded-lg bg-[var(--primary)]/20 px-2.5 py-1 font-bold text-white"
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              void runAction(
                                '/api/admin/redemptions',
                                { redemptionId: r.id, status: 'completed' },
                                'Redemption marked completed.',
                              )
                            }
                            className="rounded-lg bg-[var(--success)]/15 px-2.5 py-1 font-bold text-[var(--success)]"
                          >
                            Complete
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              void runAction(
                                '/api/admin/redemptions',
                                { redemptionId: r.id, status: 'rejected', reviewNotes: 'Rejected by staff' },
                                'Redemption rejected and SC refunded.',
                              )
                            }
                            className="rounded-lg bg-red-500/15 px-2.5 py-1 font-bold text-red-400"
                          >
                            Reject &amp; Refund
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setEditModal({
                                kind: 'redemption',
                                data: r,
                                status: r.status,
                                reviewNotes: '',
                              })
                            }
                            className="inline-flex items-center gap-1 rounded-lg bg-indigo-500/15 px-2 py-1 font-bold text-indigo-300 hover:bg-indigo-500/25"
                          >
                            <Pencil className="h-3 w-3" /> Edit
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              void runDelete('/api/admin/redemptions', { id: r.id }, 'Deleted redemption record.')
                            }
                            className="inline-flex items-center gap-1 rounded-lg bg-rose-500/15 px-2 py-1 font-bold text-rose-300 hover:bg-rose-500/25"
                          >
                            <Trash2 className="h-3 w-3" /> Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
        );
      })()}

      {/* Tab 5: Game Accounts */}
      {activeTab === 'game-accounts' && (() => {
        const paged = paginate(gameAccounts, (g) => tableFilter === 'all' || g.status === tableFilter);
        return (
        <section className="mt-6">
          <h2 className="mb-3 font-['Outfit'] text-xl font-black text-white">
            Mirrored Player Game Accounts
          </h2>
          <TableControls
            filterValue={tableFilter}
            onFilterChange={setTableFilter}
            filterOptions={[
              { value: 'all', label: 'All Statuses' },
              { value: 'active', label: 'Active' },
              { value: 'suspended', label: 'Suspended' },
              { value: 'closed', label: 'Closed' },
            ]}
            perPage={perPage}
            onPerPageChange={setPerPage}
            page={paged.safePage}
            totalPages={paged.totalPages}
            totalItems={paged.filtered.length}
            onPageChange={setPage}
          />
          <div className="overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--bg-input)]">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[var(--border)] text-[var(--text-muted)]">
                <tr>
                  <th className="px-4 py-3">Game</th>
                  <th className="px-4 py-3">Username</th>
                  <th className="px-4 py-3">Credits</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {paged.slice.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-6 text-center text-[var(--text-muted)]">
                      No game accounts found.
                    </td>
                  </tr>
                ) : (
                  paged.slice.map((ga) => (
                    <tr key={ga.id}>
                      <td className="px-4 py-3 font-bold text-white">{ga.game_slug}</td>
                      <td className="px-4 py-3 font-mono text-[var(--accent)]">{ga.game_username}</td>
                      <td className="px-4 py-3 font-mono text-white">
                        {Number(ga.balance_snapshot).toFixed(2)}
                      </td>
                      <td className="px-4 py-3 font-bold text-white">{ga.status}</td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              void runAction(
                                '/api/admin/game-accounts',
                                { accountId: ga.id, status: 'active' },
                                `Activated ${ga.game_username}.`,
                              )
                            }
                            className="rounded-lg bg-[var(--success)]/15 px-2.5 py-1 font-bold text-[var(--success)]"
                          >
                            Activate
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              void runAction(
                                '/api/admin/game-accounts',
                                { accountId: ga.id, status: 'suspended' },
                                `Suspended ${ga.game_username}.`,
                              )
                            }
                            className="rounded-lg bg-red-500/15 px-2.5 py-1 font-bold text-red-400"
                          >
                            Suspend
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setEditModal({
                                kind: 'gameAccount',
                                data: ga,
                                status: ga.status,
                                balanceSnapshot: String(ga.balance_snapshot),
                              })
                            }
                            className="inline-flex items-center gap-1 rounded-lg bg-indigo-500/15 px-2 py-1 font-bold text-indigo-300 hover:bg-indigo-500/25"
                          >
                            <Pencil className="h-3 w-3" /> Edit
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              void runDelete('/api/admin/game-accounts', { id: ga.id }, `Deleted ${ga.game_username}.`)
                            }
                            className="inline-flex items-center gap-1 rounded-lg bg-rose-500/15 px-2 py-1 font-bold text-rose-300 hover:bg-rose-500/25"
                          >
                            <Trash2 className="h-3 w-3" /> Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
        );
      })()}

      {/* Tab 6: Affiliates & Referrals */}
      {activeTab === 'affiliates' && (() => {
        const pagedLeads = paginate(affiliateLeads, (l) => tableFilter === 'all' || l.status === tableFilter);
        return (
        <section className="mt-6 space-y-6">
          <div className="rounded-2xl border border-[var(--primary)]/30 bg-[var(--bg-input)] p-5">
            <h2 className="font-['Outfit'] text-lg font-black text-white">
              Referral &amp; Affiliate Bonus Rules
            </h2>
            <p className="mt-1 text-xs text-[var(--text-body)]">
              Control the referrer bonus, referred friend bonus, deposit limits, and validity window (days).
            </p>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setSavingRefSettings(true);
                const res = await fetch('/api/admin/affiliate-settings', {
                  method: 'PATCH',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    referrerBonus: Number(refReferrerBonus),
                    referredBonus: Number(refReferredBonus),
                    minDeposit: Number(refMinDeposit),
                    maxDeposit: Number(refMaxDeposit),
                    validDays: Number(refValidDays),
                  }),
                });
                const json = (await res.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
                setSavingRefSettings(false);
                if (!res.ok || !json?.ok) {
                  toast.error(json?.error || 'Failed to save affiliate settings.');
                } else {
                  toast.success('Affiliate referral settings updated!');
                }
              }}
              className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-5"
            >
              <div>
                <label className="mb-1 block text-[11px] font-bold text-[var(--text-muted)] uppercase">
                  Referrer Bonus
                </label>
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  value={refReferrerBonus}
                  onChange={(e) => setRefReferrerBonus(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 font-mono text-xs text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold text-[var(--text-muted)] uppercase">
                  Friend Bonus
                </label>
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  value={refReferredBonus}
                  onChange={(e) => setRefReferredBonus(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 font-mono text-xs text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold text-[var(--text-muted)] uppercase">
                  Min Deposit ($)
                </label>
                <input
                  type="number"
                  min={1}
                  step="0.01"
                  value={refMinDeposit}
                  onChange={(e) => setRefMinDeposit(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 font-mono text-xs text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold text-[var(--text-muted)] uppercase">
                  Max Deposit ($)
                </label>
                <input
                  type="number"
                  min={1}
                  step="0.01"
                  value={refMaxDeposit}
                  onChange={(e) => setRefMaxDeposit(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 font-mono text-xs text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold text-[var(--text-muted)] uppercase">
                  Valid Days
                </label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    min={1}
                    max={365}
                    step="1"
                    value={refValidDays}
                    onChange={(e) => setRefValidDays(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 font-mono text-xs text-white"
                  />
                  <button
                    type="submit"
                    disabled={savingRefSettings}
                    className="shrink-0 rounded-xl bg-[var(--primary)] px-4 py-2 text-xs font-bold text-white hover:opacity-90 disabled:opacity-50"
                  >
                    {savingRefSettings ? 'Saving...' : 'Save'}
                  </button>
                </div>
              </div>
            </form>
          </div>

          <div>
            <h2 className="mb-3 font-['Outfit'] text-xl font-black text-white">
              Affiliate Applications ({pagedLeads.filtered.length})
            </h2>
            <TableControls
              filterValue={tableFilter}
              onFilterChange={setTableFilter}
              filterOptions={[
                { value: 'all', label: 'All Statuses' },
                { value: 'pending', label: 'Pending' },
                { value: 'reviewed', label: 'Reviewed' },
                { value: 'contacted', label: 'Contacted' },
                { value: 'approved', label: 'Approved' },
                { value: 'rejected', label: 'Rejected' },
              ]}
              perPage={perPage}
              onPerPageChange={setPerPage}
              page={pagedLeads.safePage}
              totalPages={pagedLeads.totalPages}
              totalItems={pagedLeads.filtered.length}
              onPageChange={setPage}
            />
            <div className="overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--bg-input)]">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[var(--border)] text-[var(--text-muted)]">
                  <tr>
                    <th className="px-4 py-3">Applicant</th>
                    <th className="px-4 py-3">Channel / URL</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)]">
                  {pagedLeads.slice.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-4 py-6 text-center text-[var(--text-muted)]">
                        No affiliate applications found.
                      </td>
                    </tr>
                  ) : (
                    pagedLeads.slice.map((l) => (
                      <tr key={l.id}>
                        <td className="px-4 py-3">
                          <div className="font-bold text-white">{l.name}</div>
                          <div className="text-[var(--text-muted)]">{l.email}</div>
                        </td>
                        <td className="px-4 py-3 text-[var(--text-body)]">
                          <div>{l.audience_channel || '—'}</div>
                          <div className="text-[11px] text-[var(--accent)]">{l.website_url}</div>
                        </td>
                        <td className="px-4 py-3 font-bold text-white">{l.status}</td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <select
                              value={l.status}
                              onChange={(e) =>
                                void runAction(
                                  '/api/admin/affiliates',
                                  { kind: 'lead', id: l.id, status: e.target.value },
                                  `Updated ${l.name} to ${e.target.value}.`,
                                )
                              }
                              className="rounded-lg border border-slate-700 bg-[#0B0F17] px-2 py-1 text-xs text-white"
                            >
                              <option value="pending">pending</option>
                              <option value="reviewed">reviewed</option>
                              <option value="contacted">contacted</option>
                              <option value="approved">approved</option>
                              <option value="rejected">rejected</option>
                            </select>
                            <button
                              type="button"
                              onClick={() =>
                                setEditModal({ kind: 'affiliateLead', data: l, status: l.status })
                              }
                              className="inline-flex items-center gap-1 rounded-lg bg-indigo-500/15 px-2 py-1 font-bold text-indigo-300 hover:bg-indigo-500/25"
                            >
                              <Pencil className="h-3 w-3" /> Edit
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                void runDelete('/api/admin/affiliates', { kind: 'lead', id: l.id }, `Deleted lead ${l.name}.`)
                              }
                              className="inline-flex items-center gap-1 rounded-lg bg-rose-500/15 px-2 py-1 font-bold text-rose-300 hover:bg-rose-500/25"
                            >
                              <Trash2 className="h-3 w-3" /> Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div>
            <h3 className="mb-3 font-['Outfit'] text-lg font-bold text-white">
              Player Referrals ({referrals.length})
            </h3>
            <div className="overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--bg-input)]">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[var(--border)] text-[var(--text-muted)]">
                  <tr>
                    <th className="px-4 py-3">Referred Email</th>
                    <th className="px-4 py-3">Code</th>
                    <th className="px-4 py-3">Deposited</th>
                    <th className="px-4 py-3">Reward</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)]">
                  {referrals.filter(matches).map((ref) => (
                    <tr key={ref.id}>
                      <td className="px-4 py-3 text-white">{ref.referred_email}</td>
                      <td className="px-4 py-3 font-mono text-[var(--accent)]">{ref.referral_code}</td>
                      <td className="px-4 py-3">{ref.deposit_made ? 'Yes' : 'No'}</td>
                      <td className="px-4 py-3 font-bold text-[var(--success)]">
                        ${Number(ref.reward_amount).toFixed(2)}
                      </td>
                      <td className="px-4 py-3 font-bold text-white">{ref.status}</td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              void runAction(
                                '/api/admin/affiliates',
                                { kind: 'referral', id: ref.id, status: 'blocked_fraud' },
                                'Referral marked blocked_fraud.',
                              )
                            }
                            className="rounded-lg bg-red-500/15 px-2.5 py-1 font-bold text-red-400"
                          >
                            Block Fraud
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setEditModal({ kind: 'referral', data: ref, status: ref.status })
                            }
                            className="inline-flex items-center gap-1 rounded-lg bg-indigo-500/15 px-2 py-1 font-bold text-indigo-300 hover:bg-indigo-500/25"
                          >
                            <Pencil className="h-3 w-3" /> Edit
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              void runDelete('/api/admin/affiliates', { kind: 'referral', id: ref.id }, 'Deleted referral record.')
                            }
                            className="inline-flex items-center gap-1 rounded-lg bg-rose-500/15 px-2 py-1 font-bold text-rose-300 hover:bg-rose-500/25"
                          >
                            <Trash2 className="h-3 w-3" /> Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
        );
      })()}

      {/* Dedicated Page: Facebook-Style Support Messenger (Infinite Scroll Sidebar) */}
      {activeTab === 'support' && (
        <section className="mt-6">
          <h2 className="mb-3 font-['Outfit'] text-xl font-black text-white">
            Live Support Messenger ({tickets.length})
          </h2>
          <AdminSupportMessenger
            tickets={tickets}
            teamMembers={teamMembers}
            actorId={actorId}
            hasMore={ticketsHasMore}
            loadingMore={loadingMoreTickets}
            onLoadMore={() => void loadMoreTickets()}
            onAction={(body, msg) => runAction('/api/admin/support', body, msg)}
          />
        </section>
      )}

      {/* Dedicated Page: Daily Spins & Compliance Consents */}
      {activeTab === 'activity' && (
        <section className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div>
            <h2 className="mb-3 font-['Outfit'] text-xl font-black text-white">
              Recent Daily Spins ({spins.length})
            </h2>
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-input)] p-4 text-xs">
              {spins.filter(matches).map((s) => (
                <div
                  key={s.id}
                  className="flex items-center justify-between border-b border-[var(--border)] py-2.5 last:border-0"
                >
                  <span className="font-mono text-[var(--text-muted)]">{s.user_id.slice(0, 8)}…</span>
                  <span className="font-bold text-[var(--accent)]">{s.sc_amount} Freeplay</span>
                  <span className="text-[var(--text-muted)]">Day {s.streak_day}</span>
                </div>
              ))}
              {spins.length === 0 && (
                <p className="py-6 text-center text-[var(--text-muted)]">No spin logs yet.</p>
              )}
            </div>
          </div>

          <div>
            <h2 className="mb-3 font-['Outfit'] text-xl font-black text-white">
              Compliance Consents ({consents.length})
            </h2>
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-input)] p-4 text-xs">
              {consents.filter(matches).map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between border-b border-[var(--border)] py-2.5 last:border-0"
                >
                  <span className="font-bold text-white">{c.document_slug}</span>
                  <span className="text-[var(--text-muted)]">v{c.version}</span>
                  <span className="text-[var(--text-muted)]">
                    {new Date(c.accepted_at).toLocaleDateString()}
                  </span>
                </div>
              ))}
              {consents.length === 0 && (
                <p className="py-6 text-center text-[var(--text-muted)]">No consent logs yet.</p>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Dedicated Page: Staff & Permissions Management */}
      {activeTab === 'staff' && (
        <section className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="rounded-xl border border-slate-800 bg-[#111827] p-6 lg:col-span-5">
            <h2 className="font-['Outfit'] text-xl font-black text-white">
              Add Staff / Admin Member
            </h2>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Creates a staff account in Supabase Auth with assigned role and permissions.
            </p>
            <form
              noValidate
              onSubmit={async (e) => {
                e.preventDefault();
                setBanner(null);
                const res = await fetch('/api/admin/staff', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    fullName: newStaffName,
                    email: newStaffEmail,
                    password: newStaffPass,
                    role: newStaffRole,
                    permissions: newStaffPerms,
                  }),
                }).then((r) => r.json().catch(() => null));
                if (!res?.ok) {
                  setBanner({ ok: false, text: res?.error || 'Could not create staff account.' });
                  return;
                }
                setBanner({ ok: true, text: `Created ${newStaffRole} account for ${newStaffEmail}.` });
                setNewStaffName('');
                setNewStaffEmail('');
                setNewStaffPass('');
                await loadAll();
              }}
              className="mt-4 space-y-3"
            >
              <input
                type="text"
                placeholder="Full Name"
                value={newStaffName}
                onChange={(e) => setNewStaffName(e.target.value)}
                required
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-input)] px-3.5 py-2.5 text-xs text-white"
              />
              <input
                type="email"
                placeholder="Staff Email"
                value={newStaffEmail}
                onChange={(e) => setNewStaffEmail(e.target.value)}
                required
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-input)] px-3.5 py-2.5 text-xs text-white"
              />
              <div className="relative flex items-center">
                <input
                  type={showStaffPass ? 'text' : 'password'}
                  placeholder="Password (8+ chars, uppercase & number)"
                  value={newStaffPass}
                  onChange={(e) => setNewStaffPass(e.target.value)}
                  required
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-input)] py-2.5 pr-10 pl-3.5 text-xs text-white"
                />
                <button
                  type="button"
                  aria-label={showStaffPass ? 'Hide password' : 'Show password'}
                  onClick={() => setShowStaffPass((v) => !v)}
                  className="absolute right-3 text-[var(--text-muted)] hover:text-white"
                >
                  {showStaffPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              <select
                value={newStaffRole}
                onChange={(e) => setNewStaffRole(e.target.value as 'staff' | 'admin')}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-input)] px-3.5 py-2.5 text-xs text-white"
              >
                <option value="staff">Staff</option>
                <option value="admin">Admin</option>
              </select>

              <div className="space-y-1.5 pt-1">
                <span className="text-[11px] font-bold text-[var(--text-muted)] uppercase">
                  Permissions
                </span>
                <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                  {STAFF_PERMISSIONS.map((perm) => {
                    const checked = newStaffPerms.includes(perm.key);
                    return (
                      <label
                        key={perm.key}
                        className="flex cursor-pointer items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--bg-input)] px-2.5 py-1.5 text-[11px] text-white"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) =>
                            setNewStaffPerms((prev) =>
                              e.target.checked
                                ? [...prev, perm.key]
                                : prev.filter((k) => k !== perm.key),
                            )
                          }
                          className="accent-[var(--primary)]"
                        />
                        {perm.label}
                      </label>
                    );
                  })}
                </div>
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-indigo-500"
              >
                Create Staff Account
              </button>
            </form>
          </div>

          <div className="lg:col-span-7">
            <h2 className="mb-3 font-['Outfit'] text-xl font-black text-white">
              Active Staff &amp; Admins ({staffList.length})
            </h2>
            <div className="overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--bg-input)]">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[var(--border)] text-[var(--text-muted)]">
                  <tr>
                    <th className="px-4 py-3">Member</th>
                    <th className="px-4 py-3">Role</th>
                    <th className="px-4 py-3">Permissions</th>
                    <th className="px-4 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)]">
                  {staffList.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-4 py-6 text-center text-[var(--text-muted)]">
                        No staff members configured yet.
                      </td>
                    </tr>
                  ) : (
                    staffList.map((st) => (
                      <tr key={st.id}>
                        <td className="px-4 py-3">
                          <div className="font-bold text-white">{st.full_name}</div>
                          <div className="font-mono text-[10px] text-[var(--text-muted)]">{st.id}</div>
                        </td>
                        <td className="px-4 py-3 font-bold uppercase text-[var(--accent)]">{st.role}</td>
                        <td className="px-4 py-3 text-[11px] text-[var(--text-body)]">
                          {(st.permissions ?? []).join(', ') || 'All'}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap gap-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                setEditModal({
                                  kind: 'staff',
                                  data: st,
                                  role: st.role,
                                  permissions: st.permissions ?? [],
                                })
                              }
                              className="inline-flex items-center gap-1 rounded-lg bg-indigo-500/15 px-2.5 py-1 font-bold text-indigo-300 hover:bg-indigo-500/25"
                            >
                              <Pencil className="h-3 w-3" /> Edit
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                void runAction(
                                  '/api/admin/staff',
                                  { userId: st.id, role: 'player', permissions: [] },
                                  `Revoked staff access for ${st.full_name}.`,
                                )
                              }
                              className="rounded-lg bg-amber-500/15 px-2.5 py-1 font-bold text-amber-300"
                            >
                              Revoke
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                void runDelete('/api/admin/staff', { userId: st.id }, `Deleted staff member ${st.full_name}.`)
                              }
                              className="inline-flex items-center gap-1 rounded-lg bg-rose-500/15 px-2 py-1 font-bold text-rose-300 hover:bg-rose-500/25"
                            >
                              <Trash2 className="h-3 w-3" /> Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* Dedicated Page: Deposit Plans Management */}
      {activeTab === 'plans' && (
        <section className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="rounded-xl border border-slate-800 bg-[#111827] p-6 lg:col-span-5">
            <h2 className="font-['Outfit'] text-xl font-black text-white">
              Add / Update Deposit Plan
            </h2>
            <form
              noValidate
              onSubmit={async (e) => {
                e.preventDefault();
                setBanner(null);
                const res = await fetch('/api/admin/plans', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    name: planName,
                    priceUsd: Number(planPrice),
                    depositCredits: Number(planDeposit),
                    bonusCredits: Number(planBonus || '0'),
                    badge: planBadge || null,
                    isActive: true,
                  }),
                }).then((r) => r.json().catch(() => null));
                if (!res?.ok) {
                  setBanner({ ok: false, text: res?.error || 'Could not save plan.' });
                  return;
                }
                setBanner({ ok: true, text: `Saved plan "${planName}".` });
                setPlanName('');
                setPlanPrice('');
                setPlanDeposit('');
                setPlanBonus('');
                setPlanBadge('');
                await loadAll();
              }}
              className="mt-4 space-y-3"
            >
              <input
                type="text"
                placeholder="Plan Name (e.g. Starter Bundle)"
                value={planName}
                onChange={(e) => setPlanName(e.target.value)}
                required
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-input)] px-3.5 py-2.5 text-xs text-white"
              />
              <div className="grid grid-cols-3 gap-2">
                <input
                  type="number"
                  step="0.01"
                  placeholder="Price ($)"
                  value={planPrice}
                  onChange={(e) => setPlanPrice(e.target.value)}
                  required
                  className="rounded-xl border border-[var(--border)] bg-[var(--bg-input)] px-3 py-2.5 text-xs text-white"
                />
                <input
                  type="number"
                  step="0.01"
                  placeholder="Credits"
                  value={planDeposit}
                  onChange={(e) => setPlanDeposit(e.target.value)}
                  required
                  className="rounded-xl border border-[var(--border)] bg-[var(--bg-input)] px-3 py-2.5 text-xs text-white"
                />
                <input
                  type="number"
                  step="0.01"
                  placeholder="Bonus"
                  value={planBonus}
                  onChange={(e) => setPlanBonus(e.target.value)}
                  className="rounded-xl border border-[var(--border)] bg-[var(--bg-input)] px-3 py-2.5 text-xs text-white"
                />
              </div>
              <input
                type="text"
                placeholder="Optional Badge (e.g. POPULAR, HOT)"
                value={planBadge}
                onChange={(e) => setPlanBadge(e.target.value)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-input)] px-3.5 py-2.5 text-xs text-white"
              />
              <button
                type="submit"
                className="w-full rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-indigo-500"
              >
                Save Deposit Plan
              </button>
            </form>
          </div>

          <div className="lg:col-span-7">
            <h2 className="mb-3 font-['Outfit'] text-xl font-black text-white">
              Active &amp; Archived Plans ({plans.length})
            </h2>
            <div className="overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--bg-input)]">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[var(--border)] text-[var(--text-muted)]">
                  <tr>
                    <th className="px-4 py-3">Plan</th>
                    <th className="px-4 py-3">Price</th>
                    <th className="px-4 py-3">Credits</th>
                    <th className="px-4 py-3">Bonus</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)]">
                  {plans.map((pl) => (
                    <tr key={pl.id}>
                      <td className="px-4 py-3 font-bold text-white">{pl.name}</td>
                      <td className="px-4 py-3 font-mono text-[var(--accent)]">
                        ${Number(pl.priceUsd).toFixed(2)}
                      </td>
                      <td className="px-4 py-3 font-mono text-white">{pl.depositCredits}</td>
                      <td className="px-4 py-3 font-mono text-[var(--success)]">+{pl.bonusCredits}</td>
                      <td className="px-4 py-3 font-bold">{pl.isActive !== false ? 'Active' : 'Disabled'}</td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              setEditModal({
                                kind: 'plan',
                                data: pl,
                                name: pl.name,
                                priceUsd: String(pl.priceUsd),
                                depositCredits: String(pl.depositCredits),
                                bonusCredits: String(pl.bonusCredits),
                                badge: pl.badge ?? '',
                                isActive: pl.isActive !== false,
                              })
                            }
                            className="inline-flex items-center gap-1 rounded-lg bg-indigo-500/15 px-2.5 py-1 font-bold text-indigo-300 hover:bg-indigo-500/25"
                          >
                            <Pencil className="h-3 w-3" /> Edit
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              void runAction(
                                '/api/admin/plans',
                                { id: pl.id, isActive: pl.isActive === false },
                                `Updated ${pl.name}.`,
                              )
                            }
                            className="rounded-lg bg-slate-700/60 px-2.5 py-1 font-bold text-white"
                          >
                            {pl.isActive !== false ? 'Disable' : 'Enable'}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              void runDelete('/api/admin/plans', { id: pl.id }, `Deleted plan ${pl.name}.`)
                            }
                            className="inline-flex items-center gap-1 rounded-lg bg-rose-500/15 px-2 py-1 font-bold text-rose-300 hover:bg-rose-500/25"
                          >
                            <Trash2 className="h-3 w-3" /> Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* Dedicated Page: Dynamic Website & Platform Settings */}
      {activeTab === 'settings' && (
        <section className="mt-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setSavingSiteSettings(true);
              const res = await fetch('/api/admin/site-settings', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(siteSettings),
              });
              const json = (await res.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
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
            {/* Brand & Hero Copy */}
            <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 sm:p-6">
              <h2 className="font-['Outfit'] text-lg font-bold text-white">
                Brand &amp; Website Copy
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Changes here update text, cards, and paragraphs across the live website.
              </p>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-400 uppercase">Site Name</label>
                  <input
                    type="text"
                    value={siteSettings.siteName}
                    onChange={(e) => setSiteSettings({ ...siteSettings, siteName: e.target.value })}
                    className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-400 uppercase">Support Email</label>
                  <input
                    type="email"
                    value={siteSettings.supportEmail}
                    onChange={(e) => setSiteSettings({ ...siteSettings, supportEmail: e.target.value })}
                    className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 text-xs text-white"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-400 uppercase">Affiliate Page Hero Title</label>
                  <input
                    type="text"
                    value={siteSettings.affiliateHeroTitle}
                    onChange={(e) => setSiteSettings({ ...siteSettings, affiliateHeroTitle: e.target.value })}
                    className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 text-xs text-white"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-400 uppercase">Affiliate Page Hero Description</label>
                  <textarea
                    rows={2}
                    value={siteSettings.affiliateHeroDescription}
                    onChange={(e) => setSiteSettings({ ...siteSettings, affiliateHeroDescription: e.target.value })}
                    className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 text-xs text-white"
                  />
                </div>
              </div>
            </div>

            {/* Account Cards Copy */}
            <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 sm:p-6">
              <h2 className="font-['Outfit'] text-lg font-bold text-white">
                Player Account Cards Copy
              </h2>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-400 uppercase">Spin Card Title</label>
                  <input
                    type="text"
                    value={siteSettings.spinCardTitle}
                    onChange={(e) => setSiteSettings({ ...siteSettings, spinCardTitle: e.target.value })}
                    className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-400 uppercase">Spin Card Subtitle</label>
                  <input
                    type="text"
                    value={siteSettings.spinCardSubtitle}
                    onChange={(e) => setSiteSettings({ ...siteSettings, spinCardSubtitle: e.target.value })}
                    className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-400 uppercase">Affiliate Card Title</label>
                  <input
                    type="text"
                    value={siteSettings.affiliateCardTitle}
                    onChange={(e) => setSiteSettings({ ...siteSettings, affiliateCardTitle: e.target.value })}
                    className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-400 uppercase">Affiliate Card Subtitle</label>
                  <input
                    type="text"
                    value={siteSettings.affiliateCardSubtitle}
                    onChange={(e) => setSiteSettings({ ...siteSettings, affiliateCardSubtitle: e.target.value })}
                    className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 text-xs text-white"
                  />
                </div>
              </div>
            </div>

            {/* Platform Limits & Referral Rules */}
            <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 sm:p-6">
              <h2 className="font-['Outfit'] text-lg font-bold text-white">
                Platform Limits &amp; Referral Bonuses
              </h2>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-400 uppercase">Min Deposit ($)</label>
                  <input
                    type="number"
                    min={1}
                    value={siteSettings.minDepositUsd}
                    onChange={(e) => setSiteSettings({ ...siteSettings, minDepositUsd: Number(e.target.value) })}
                    className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 font-mono text-xs text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-400 uppercase">Min Withdraw (Credits)</label>
                  <input
                    type="number"
                    min={1}
                    value={siteSettings.minWithdrawCredits}
                    onChange={(e) => setSiteSettings({ ...siteSettings, minWithdrawCredits: Number(e.target.value) })}
                    className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 font-mono text-xs text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-400 uppercase">Max Withdraw (Credits)</label>
                  <input
                    type="number"
                    min={1}
                    value={siteSettings.maxWithdrawCredits}
                    onChange={(e) => setSiteSettings({ ...siteSettings, maxWithdrawCredits: Number(e.target.value) })}
                    className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 font-mono text-xs text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-400 uppercase">Min Game Transfer</label>
                  <input
                    type="number"
                    min={1}
                    value={siteSettings.minGameTransferCredits}
                    onChange={(e) => setSiteSettings({ ...siteSettings, minGameTransferCredits: Number(e.target.value) })}
                    className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 font-mono text-xs text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-400 uppercase">Referrer Bonus</label>
                  <input
                    type="number"
                    min={0}
                    value={siteSettings.referrerBonus}
                    onChange={(e) => setSiteSettings({ ...siteSettings, referrerBonus: Number(e.target.value) })}
                    className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 font-mono text-xs text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-400 uppercase">Friend Bonus</label>
                  <input
                    type="number"
                    min={0}
                    value={siteSettings.referredBonus}
                    onChange={(e) => setSiteSettings({ ...siteSettings, referredBonus: Number(e.target.value) })}
                    className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 font-mono text-xs text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-400 uppercase">Affiliate Min Dep ($)</label>
                  <input
                    type="number"
                    min={1}
                    value={siteSettings.affiliateMinDeposit}
                    onChange={(e) => setSiteSettings({ ...siteSettings, affiliateMinDeposit: Number(e.target.value) })}
                    className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 font-mono text-xs text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-400 uppercase">Valid Days</label>
                  <input
                    type="number"
                    min={1}
                    value={siteSettings.affiliateValidDays}
                    onChange={(e) => setSiteSettings({ ...siteSettings, affiliateValidDays: Number(e.target.value) })}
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
      )}

      {/* Dedicated Page: Platform Audit Logs */}
      {activeTab === 'audit-logs' && (
        <section className="mt-6 space-y-4">
          {/* Rich Filter Bar */}
          <div className="rounded-xl border border-slate-800 bg-[#111827] p-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
              <div>
                <label className="mb-1 block text-[10px] font-semibold text-slate-400 uppercase">
                  User Role
                </label>
                <select
                  value={auditRoleFilter}
                  onChange={(e) => {
                    setAuditRoleFilter(e.target.value);
                    setPage(1);
                  }}
                  className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 text-xs text-white"
                >
                  <option value="all">All Roles</option>
                  <option value="player">Player</option>
                  <option value="staff">Staff</option>
                  <option value="admin">Admin</option>
                  <option value="system">System</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-[10px] font-semibold text-slate-400 uppercase">
                  Category / Entity
                </label>
                <select
                  value={auditEntityFilter}
                  onChange={(e) => {
                    setAuditEntityFilter(e.target.value);
                    setPage(1);
                  }}
                  className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 text-xs text-white"
                >
                  <option value="all">All Categories</option>
                  <option value="auth">Auth (Login / Signup / Logout)</option>
                  <option value="players">Players &amp; Wallets</option>
                  <option value="transactions">Deposits &amp; Transactions</option>
                  <option value="redemptions">Redemptions</option>
                  <option value="game-accounts">Game Accounts</option>
                  <option value="affiliates">Affiliates &amp; Referrals</option>
                  <option value="plans">Deposit Plans</option>
                  <option value="settings">Website Settings</option>
                  <option value="staff">Staff &amp; Permissions</option>
                  <option value="support">Support</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-[10px] font-semibold text-slate-400 uppercase">
                  Action Filter
                </label>
                <input
                  type="text"
                  placeholder="e.g. login, delete, update"
                  value={auditActionFilter}
                  onChange={(e) => {
                    setAuditActionFilter(e.target.value);
                    setPage(1);
                  }}
                  className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 text-xs text-white"
                />
              </div>

              <div>
                <label className="mb-1 block text-[10px] font-semibold text-slate-400 uppercase">
                  From Date
                </label>
                <input
                  type="date"
                  value={auditDateFrom}
                  onChange={(e) => {
                    setAuditDateFrom(e.target.value);
                    setPage(1);
                  }}
                  className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 text-xs text-white"
                />
              </div>

              <div>
                <label className="mb-1 block text-[10px] font-semibold text-slate-400 uppercase">
                  To Date
                </label>
                <input
                  type="date"
                  value={auditDateTo}
                  onChange={(e) => {
                    setAuditDateTo(e.target.value);
                    setPage(1);
                  }}
                  className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 text-xs text-white"
                />
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2">
                <span className="text-slate-400">Showing {auditLogs.length} of {auditTotal} logs</span>
                <select
                  value={perPage}
                  onChange={(e) => {
                    setPerPage(Number(e.target.value));
                    setPage(1);
                  }}
                  className="rounded-lg border border-slate-700 bg-[#0B0F17] px-2 py-1 text-xs text-white"
                >
                  <option value={10}>10 / page</option>
                  <option value={20}>20 / page</option>
                  <option value={50}>50 / page</option>
                </select>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setAuditRoleFilter('all');
                    setAuditEntityFilter('all');
                    setAuditActionFilter('');
                    setAuditDateFrom('');
                    setAuditDateTo('');
                    setSearch('');
                    setPage(1);
                  }}
                  className="rounded-lg border border-slate-700 px-3 py-1 font-semibold text-slate-300 hover:bg-slate-800"
                >
                  Reset Filters
                </button>
                <button
                  type="button"
                  onClick={() => void loadAll()}
                  className="rounded-lg bg-indigo-600 px-3 py-1 font-semibold text-white hover:bg-indigo-500"
                >
                  Apply Filters
                </button>
              </div>
            </div>
          </div>

          {/* Audit Logs Table */}
          <div className="overflow-x-auto rounded-xl border border-slate-800 bg-[#111827]">
            <table className="w-full min-w-[760px] text-left text-xs">
              <thead className="border-b border-slate-800 text-slate-400">
                <tr>
                  <th className="px-4 py-3">Timestamp</th>
                  <th className="px-4 py-3">Actor</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Action</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">IP</th>
                  <th className="px-4 py-3">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {auditLogs.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-slate-400">
                      No audit logs match the selected filters.
                    </td>
                  </tr>
                ) : (
                  auditLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-800/30">
                      <td className="whitespace-nowrap px-4 py-3 font-mono text-[11px] text-slate-400">
                        {new Date(log.created_at).toLocaleString()}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-white">{log.actor_email || 'Anonymous'}</div>
                        {log.actor_id && (
                          <div className="font-mono text-[10px] text-slate-400">{log.actor_id}</div>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                            log.actor_role === 'admin'
                              ? 'bg-indigo-500/20 text-indigo-300'
                              : log.actor_role === 'staff'
                                ? 'bg-amber-500/20 text-amber-300'
                                : 'bg-emerald-500/20 text-emerald-300'
                          }`}
                        >
                          {log.actor_role}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-mono font-semibold text-indigo-300">
                        {log.action}
                      </td>
                      <td className="px-4 py-3 text-slate-300">{log.entity_type}</td>
                      <td className="px-4 py-3 font-mono text-[11px] text-slate-400">
                        {log.ip_address || '—'}
                      </td>
                      <td className="max-w-[260px] truncate px-4 py-3 font-mono text-[11px] text-slate-400">
                        {JSON.stringify(log.details)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {auditTotalPages > 1 && (
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>
                Page {page} of {auditTotalPages}
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="rounded-lg border border-slate-700 px-3 py-1 font-semibold text-white disabled:opacity-40"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={page >= auditTotalPages}
                  onClick={() => setPage((p) => Math.min(auditTotalPages, p + 1))}
                  className="rounded-lg border border-slate-700 px-3 py-1 font-semibold text-white disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </section>
      )}
        </div>
      </div>

      {/* Universal Responsive Edit Modal */}
      {editModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
        >
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-800 bg-[#111827] p-5 shadow-2xl sm:p-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-['Outfit'] text-lg font-bold text-white">
                Edit Record
              </h3>
              <button
                type="button"
                onClick={() => setEditModal(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (editModal.kind === 'player') {
                  await runAction(
                    '/api/admin/players',
                    { action: 'set_role', userId: editModal.data.id, role: editModal.role },
                    `Updated ${editModal.data.full_name}.`,
                  );
                  const adj = Number(editModal.adjustAmount);
                  if (Number.isFinite(adj) && adj !== 0) {
                    await runAction(
                      '/api/admin/players',
                      {
                        action: 'adjust_wallet',
                        userId: editModal.data.id,
                        currency: editModal.adjustCurrency,
                        amount: adj,
                        note: 'Admin edit modal',
                      },
                      `Adjusted wallet by ${adj} ${editModal.adjustCurrency}.`,
                    );
                  }
                } else if (editModal.kind === 'transaction') {
                  await runAction(
                    '/api/admin/transactions',
                    { transactionId: editModal.data.id, status: editModal.status },
                    'Transaction updated.',
                  );
                } else if (editModal.kind === 'redemption') {
                  await runAction(
                    '/api/admin/redemptions',
                    {
                      redemptionId: editModal.data.id,
                      status: editModal.status,
                      reviewNotes: editModal.reviewNotes || undefined,
                    },
                    'Redemption updated.',
                  );
                } else if (editModal.kind === 'gameAccount') {
                  await runAction(
                    '/api/admin/game-accounts',
                    {
                      accountId: editModal.data.id,
                      status: editModal.status,
                      balanceSnapshot: Number(editModal.balanceSnapshot),
                    },
                    'Game account updated.',
                  );
                } else if (editModal.kind === 'affiliateLead') {
                  await runAction(
                    '/api/admin/affiliates',
                    { kind: 'lead', id: editModal.data.id, status: editModal.status },
                    'Affiliate lead updated.',
                  );
                } else if (editModal.kind === 'referral') {
                  await runAction(
                    '/api/admin/affiliates',
                    { kind: 'referral', id: editModal.data.id, status: editModal.status },
                    'Referral updated.',
                  );
                } else if (editModal.kind === 'plan') {
                  await runAction(
                    '/api/admin/plans',
                    {
                      id: editModal.data.id,
                      name: editModal.name,
                      priceUsd: Number(editModal.priceUsd),
                      depositCredits: Number(editModal.depositCredits),
                      bonusCredits: Number(editModal.bonusCredits),
                      badge: editModal.badge || null,
                      isActive: editModal.isActive,
                    },
                    `Updated plan ${editModal.name}.`,
                  );
                } else if (editModal.kind === 'staff') {
                  await runAction(
                    '/api/admin/staff',
                    {
                      userId: editModal.data.id,
                      role: editModal.role,
                      permissions: editModal.permissions,
                    },
                    `Updated permissions for ${editModal.data.full_name}.`,
                  );
                }
                setEditModal(null);
              }}
              className="mt-4 space-y-4 text-xs"
            >
              {editModal.kind === 'player' && (
                <>
                  <div>
                    <label className="mb-1 block font-semibold text-slate-400 uppercase">Role</label>
                    <select
                      value={editModal.role}
                      onChange={(e) => setEditModal({ ...editModal, role: e.target.value })}
                      className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 text-white"
                    >
                      <option value="player">Player</option>
                      <option value="staff">Staff</option>
                      <option value="admin">Admin</option>
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block font-semibold text-slate-400 uppercase">Adjust Currency</label>
                      <select
                        value={editModal.adjustCurrency}
                        onChange={(e) =>
                          setEditModal({ ...editModal, adjustCurrency: e.target.value as 'SC' | 'GC' })
                        }
                        className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 text-white"
                      >
                        <option value="SC">Credits (SC)</option>
                        <option value="GC">Play Credits (GC)</option>
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block font-semibold text-slate-400 uppercase">Adjust (+/-)</label>
                      <input
                        type="number"
                        step="0.01"
                        value={editModal.adjustAmount}
                        onChange={(e) => setEditModal({ ...editModal, adjustAmount: e.target.value })}
                        className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 font-mono text-white"
                      />
                    </div>
                  </div>
                </>
              )}

              {(editModal.kind === 'transaction' ||
                editModal.kind === 'redemption' ||
                editModal.kind === 'gameAccount' ||
                editModal.kind === 'affiliateLead' ||
                editModal.kind === 'referral') && (
                <div>
                  <label className="mb-1 block font-semibold text-slate-400 uppercase">Status</label>
                  <select
                    value={editModal.status}
                    onChange={(e) => setEditModal({ ...editModal, status: e.target.value })}
                    className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 text-white"
                  >
                    {editModal.kind === 'transaction' && (
                      <>
                        <option value="pending">pending</option>
                        <option value="completed">completed</option>
                        <option value="failed">failed</option>
                        <option value="refunded">refunded</option>
                      </>
                    )}
                    {editModal.kind === 'redemption' && (
                      <>
                        <option value="pending">pending</option>
                        <option value="approved">approved</option>
                        <option value="completed">completed</option>
                        <option value="rejected">rejected</option>
                      </>
                    )}
                    {editModal.kind === 'gameAccount' && (
                      <>
                        <option value="active">active</option>
                        <option value="suspended">suspended</option>
                      </>
                    )}
                    {editModal.kind === 'affiliateLead' && (
                      <>
                        <option value="pending">pending</option>
                        <option value="reviewed">reviewed</option>
                        <option value="contacted">contacted</option>
                        <option value="approved">approved</option>
                        <option value="rejected">rejected</option>
                      </>
                    )}
                    {editModal.kind === 'referral' && (
                      <>
                        <option value="pending_deposit">pending_deposit</option>
                        <option value="rewarded">rewarded</option>
                        <option value="blocked_fraud">blocked_fraud</option>
                      </>
                    )}
                  </select>
                </div>
              )}

              {editModal.kind === 'gameAccount' && (
                <div>
                  <label className="mb-1 block font-semibold text-slate-400 uppercase">Balance Snapshot</label>
                  <input
                    type="number"
                    step="0.01"
                    value={editModal.balanceSnapshot}
                    onChange={(e) => setEditModal({ ...editModal, balanceSnapshot: e.target.value })}
                    className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 font-mono text-white"
                  />
                </div>
              )}

              {editModal.kind === 'redemption' && (
                <div>
                  <label className="mb-1 block font-semibold text-slate-400 uppercase">Review Notes</label>
                  <input
                    type="text"
                    value={editModal.reviewNotes}
                    onChange={(e) => setEditModal({ ...editModal, reviewNotes: e.target.value })}
                    placeholder="Optional payout / review note"
                    className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 text-white"
                  />
                </div>
              )}

              {editModal.kind === 'plan' && (
                <div className="space-y-3">
                  <div>
                    <label className="mb-1 block font-semibold text-slate-400 uppercase">Plan Name</label>
                    <input
                      type="text"
                      value={editModal.name}
                      onChange={(e) => setEditModal({ ...editModal, name: e.target.value })}
                      className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 text-white"
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="mb-1 block font-semibold text-slate-400 uppercase">Price ($)</label>
                      <input
                        type="number"
                        step="0.01"
                        value={editModal.priceUsd}
                        onChange={(e) => setEditModal({ ...editModal, priceUsd: e.target.value })}
                        className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 font-mono text-white"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block font-semibold text-slate-400 uppercase">Credits</label>
                      <input
                        type="number"
                        step="0.01"
                        value={editModal.depositCredits}
                        onChange={(e) => setEditModal({ ...editModal, depositCredits: e.target.value })}
                        className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 font-mono text-white"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block font-semibold text-slate-400 uppercase">Bonus</label>
                      <input
                        type="number"
                        step="0.01"
                        value={editModal.bonusCredits}
                        onChange={(e) => setEditModal({ ...editModal, bonusCredits: e.target.value })}
                        className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 font-mono text-white"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold text-slate-400 uppercase">Badge</label>
                    <input
                      type="text"
                      value={editModal.badge}
                      onChange={(e) => setEditModal({ ...editModal, badge: e.target.value })}
                      className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 text-white"
                    />
                  </div>
                </div>
              )}

              {editModal.kind === 'staff' && (
                <div className="space-y-3">
                  <div>
                    <label className="mb-1 block font-semibold text-slate-400 uppercase">Role</label>
                    <select
                      value={editModal.role}
                      onChange={(e) =>
                        setEditModal({ ...editModal, role: e.target.value as 'player' | 'staff' | 'admin' })
                      }
                      className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 text-white"
                    >
                      <option value="staff">Staff</option>
                      <option value="admin">Admin</option>
                      <option value="player">Player (Revoke)</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-2 block font-semibold text-slate-400 uppercase">Permissions</label>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {STAFF_PERMISSIONS.map((perm) => {
                        const checked = editModal.permissions.includes(perm.key);
                        return (
                          <label
                            key={perm.key}
                            className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 text-slate-200"
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={(e) => {
                                const next = e.target.checked
                                  ? [...editModal.permissions, perm.key]
                                  : editModal.permissions.filter((p) => p !== perm.key);
                                setEditModal({ ...editModal, permissions: next });
                              }}
                              className="h-3.5 w-3.5 accent-indigo-500"
                            />
                            <span>{perm.label}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-2 border-t border-slate-800 pt-3">
                <button
                  type="button"
                  onClick={() => setEditModal(null)}
                  className="rounded-lg border border-slate-700 px-4 py-2 font-semibold text-slate-300 hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-indigo-600 px-4 py-2 font-bold text-white hover:bg-indigo-500"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
