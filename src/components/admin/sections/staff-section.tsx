'use client';

import React, { useState } from 'react';
import { Eye, EyeOff, Pencil, Trash2 } from 'lucide-react';
import { toast } from '@/components/ui/toast';
import {
  STAFF_PERMISSIONS,
  type EditModalState,
  type RunActionFn,
  type StaffRow,
} from '@/components/admin/admin-types';

export function StaffSection({
  staffList,
  loadAll,
  runAction,
  runDelete,
  setEditModal,
}: {
  staffList: StaffRow[];
  loadAll: () => Promise<void>;
  runAction: RunActionFn;
  runDelete: RunActionFn;
  setEditModal: React.Dispatch<React.SetStateAction<EditModalState>>;
}) {
  const [newStaffName, setNewStaffName] = useState('');
  const [newStaffEmail, setNewStaffEmail] = useState('');
  const [newStaffPass, setNewStaffPass] = useState('');
  const [showStaffPass, setShowStaffPass] = useState(false);
  const [newStaffRole, setNewStaffRole] = useState<'staff' | 'admin'>('staff');
  const [newStaffPerms, setNewStaffPerms] = useState<string[]>(['view_overview', 'manage_support']);

  return (
    <section className="mt-2 grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="rounded-xl border border-slate-800 bg-[#111827] p-6 lg:col-span-5">
        <h2 className="font-['Outfit'] text-xl font-black text-white">Add Staff / Admin Member</h2>
        <p className="mt-1 text-xs text-[var(--text-muted)]">
          Creates a staff account in Supabase Auth with assigned role and permissions.
        </p>
        <form
          noValidate
          onSubmit={async (e) => {
            e.preventDefault();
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
              toast.error(res?.error || 'Could not create staff account.');
              return;
            }
            toast.success(`Created ${newStaffRole} account for ${newStaffEmail}.`);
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
              {STAFF_PERMISSIONS.map((perm) => (
                <label
                  key={perm.key}
                  className="flex cursor-pointer items-center gap-2 text-xs text-[var(--text-body)]"
                >
                  <input
                    type="checkbox"
                    checked={newStaffPerms.includes(perm.key)}
                    onChange={(e) => {
                      setNewStaffPerms((prev) =>
                        e.target.checked
                          ? [...prev, perm.key]
                          : prev.filter((k) => k !== perm.key),
                      );
                    }}
                  />
                  <span>{perm.label}</span>
                </label>
              ))}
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
                    <td className="px-4 py-3 font-bold uppercase text-[var(--accent)]">
                      {st.role}
                    </td>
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
                            void runDelete(
                              '/api/admin/staff',
                              { userId: st.id },
                              `Deleted staff member ${st.full_name}.`,
                            )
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
  );
}
