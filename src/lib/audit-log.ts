import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';

export interface AuditLogEntry {
  id: string;
  actor_id: string | null;
  actor_email: string | null;
  actor_role: 'player' | 'staff' | 'admin' | 'system';
  action: string;
  entity_type: string;
  entity_id: string | null;
  details: Record<string, unknown>;
  ip_address: string | null;
  created_at: string;
}

export interface RecordAuditInput {
  actorId?: string | null;
  actorEmail?: string | null;
  actorRole?: 'player' | 'staff' | 'admin' | 'system';
  action: string;
  entityType: string;
  entityId?: string | null;
  details?: Record<string, unknown>;
  ipAddress?: string | null;
}

const DATA_DIR = path.join(process.cwd(), '.data');
const AUDIT_FILE = path.join(DATA_DIR, 'audit-logs.json');
const MAX_LOCAL_LOGS = 500;

const g = globalThis as typeof globalThis & { __99sAuditLogs?: AuditLogEntry[] };

async function readLocalLogs(): Promise<AuditLogEntry[]> {
  if (g.__99sAuditLogs) return g.__99sAuditLogs;
  try {
    const raw = await fs.readFile(AUDIT_FILE, 'utf8');
    const parsed = JSON.parse(raw) as AuditLogEntry[];
    const list = Array.isArray(parsed) ? parsed : [];
    g.__99sAuditLogs = list;
    return list;
  } catch {
    return [];
  }
}

async function writeLocalLogs(logs: AuditLogEntry[]): Promise<void> {
  const trimmed = logs.slice(0, MAX_LOCAL_LOGS);
  g.__99sAuditLogs = trimmed;
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(AUDIT_FILE, JSON.stringify(trimmed, null, 2), 'utf8');
  } catch {
    // Ignore read-only filesystem errors in serverless environments
  }
}

export async function recordAuditLog(input: RecordAuditInput): Promise<void> {
  const entry: AuditLogEntry = {
    id: crypto.randomUUID(),
    actor_id: input.actorId ?? null,
    actor_email: input.actorEmail ?? null,
    actor_role: input.actorRole ?? 'system',
    action: input.action,
    entity_type: input.entityType,
    entity_id: input.entityId ?? null,
    details: input.details ?? {},
    ip_address: input.ipAddress ?? null,
    created_at: new Date().toISOString(),
  };

  const admin = createSupabaseAdminClient();
  if (admin) {
    try {
      await admin.from('audit_logs').insert({
        actor_id: entry.actor_id,
        actor_email: entry.actor_email,
        actor_role: entry.actor_role,
        action: entry.action,
        entity_type: entry.entity_type,
        entity_id: entry.entity_id,
        details: entry.details,
        ip_address: entry.ip_address,
      });
    } catch {
      // ignore audit insert errors
    }
    return;
  }

  const existing = await readLocalLogs();
  await writeLocalLogs([entry, ...existing]);
}

export interface AuditLogQuery {
  role?: string;
  entityType?: string;
  action?: string;
  search?: string;
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  perPage?: number;
}

export async function getAuditLogs(query: AuditLogQuery) {
  const page = Math.max(1, Number(query.page ?? 1));
  const perPage = Math.min(100, Math.max(5, Number(query.perPage ?? 20)));
  const role = query.role && query.role !== 'all' ? query.role : null;
  const entityType = query.entityType && query.entityType !== 'all' ? query.entityType : null;
  const action = query.action?.trim() || null;
  const search = query.search?.trim().toLowerCase() || null;
  const dateFrom = query.dateFrom ? new Date(query.dateFrom).getTime() : null;
  const dateTo = query.dateTo ? new Date(query.dateTo + 'T23:59:59.999Z').getTime() : null;

  const admin = createSupabaseAdminClient();
  if (admin) {
    let q = admin
      .from('audit_logs')
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false });

    if (role) q = q.eq('actor_role', role);
    if (entityType) q = q.eq('entity_type', entityType);
    if (action) q = q.ilike('action', `%${action}%`);
    if (query.dateFrom) q = q.gte('created_at', new Date(query.dateFrom).toISOString());
    if (query.dateTo) q = q.lte('created_at', new Date(query.dateTo + 'T23:59:59.999Z').toISOString());
    if (search) {
      q = q.or(
        `actor_email.ilike.%${search}%,action.ilike.%${search}%,entity_type.ilike.%${search}%,entity_id.ilike.%${search}%`,
      );
    }

    const from = (page - 1) * perPage;
    const to = from + perPage - 1;
    const { data, count } = await q.range(from, to);
    const total = count ?? 0;
    return {
      logs: (data as AuditLogEntry[] | null) ?? [],
      total,
      page,
      perPage,
      totalPages: Math.max(1, Math.ceil(total / perPage)),
    };
  }

  const all = await readLocalLogs();
  const filtered = all.filter((log) => {
    if (role && log.actor_role !== role) return false;
    if (entityType && log.entity_type !== entityType) return false;
    if (action && !log.action.toLowerCase().includes(action.toLowerCase())) return false;
    if (dateFrom && new Date(log.created_at).getTime() < dateFrom) return false;
    if (dateTo && new Date(log.created_at).getTime() > dateTo) return false;
    if (search && !JSON.stringify(log).toLowerCase().includes(search)) return false;
    return true;
  });

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / perPage));
  const safePage = Math.min(page, totalPages);
  const slice = filtered.slice((safePage - 1) * perPage, safePage * perPage);

  return {
    logs: slice,
    total,
    page: safePage,
    perPage,
    totalPages,
  };
}
