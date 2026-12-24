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

export interface PlanRow {
  id: string;
  name: string;
  priceUsd: number;
  depositCredits: number;
  bonusCredits: number;
  badge: string | null;
  isPopular: boolean;
  isActive: boolean;
}

export const STAFF_PERMISSIONS = [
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

export interface StaffRow {
  id: string;
  full_name: string;
  role: 'player' | 'staff' | 'admin';
  permissions: string[];
  created_at: string;
}

export interface OverviewStats {
  totalPlayers: number;
  totalGameAccounts: number;
  totalDepositsUsd: number;
  pendingRedemptions: number;
  pendingAffiliates: number;
  openSupportTickets: number;
  totalReferrals: number;
  totalSpins: number;
}

export interface PlayerRow {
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

export interface TxRow {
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

export interface LedgerRow {
  id: string;
  wallet_id: string;
  currency: 'GC' | 'SC';
  amount: number;
  balance_after: number;
  reason: string;
  reference_id: string | null;
  created_at: string;
}

export interface RedemptionRow {
  id: string;
  user_id: string;
  amount_sc: number;
  method: string;
  destination_account: string;
  status: 'pending' | 'approved' | 'processing' | 'completed' | 'rejected';
  review_notes: string | null;
  created_at: string;
}

export interface GameAccountRow {
  id: string;
  user_id: string;
  game_slug: string;
  game_username: string;
  balance_snapshot: number;
  score_snapshot: number;
  status: 'pending' | 'active' | 'suspended' | 'closed';
  created_at: string;
}

export interface AffiliateLeadRow {
  id: string;
  name: string;
  email: string;
  audience_channel: string | null;
  website_url: string | null;
  status: 'pending' | 'reviewed' | 'contacted' | 'approved' | 'rejected';
  created_at: string;
}

export interface ReferralRow {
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

export interface SpinRow {
  id: string;
  user_id: string;
  prize_type: string;
  gc_amount: number;
  sc_amount: number;
  streak_day: number;
  spun_at: string;
}

export interface ConsentRow {
  id: string;
  user_id: string | null;
  document_slug: string;
  version: string;
  accepted_at: string;
}

export interface AuditLogRow {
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
}

export type EditModalState =
  | { kind: 'player'; data: PlayerRow; role: string; adjustAmount: string; adjustCurrency: 'SC' | 'GC' }
  | { kind: 'transaction'; data: TxRow; status: string }
  | { kind: 'redemption'; data: RedemptionRow; status: string; reviewNotes: string }
  | { kind: 'gameAccount'; data: GameAccountRow; status: string; balanceSnapshot: string }
  | { kind: 'affiliateLead'; data: AffiliateLeadRow; status: string }
  | { kind: 'referral'; data: ReferralRow; status: string }
  | { kind: 'plan'; data: PlanRow; name: string; priceUsd: string; depositCredits: string; bonusCredits: string; badge: string; isActive: boolean }
  | { kind: 'staff'; data: StaffRow; role: 'player' | 'staff' | 'admin'; permissions: string[] }
  | null;

export interface PaginateResult<T> {
  filtered: T[];
  slice: T[];
  totalPages: number;
  safePage: number;
}

export type RunActionFn = (
  url: string,
  body: Record<string, unknown>,
  successMsg: string,
) => Promise<void>;
