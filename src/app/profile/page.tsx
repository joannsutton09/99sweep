'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { User, Lock, CheckCircle2, AlertCircle } from 'lucide-react';
import { GlassCard } from '@/components/ui/glass-card';
import { Pill } from '@/components/ui/pill';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/toast';
import { TextField } from '@/components/auth/text-field';
import { PasswordField } from '@/components/auth/password-field';
import { useAuth } from '@/lib/auth-client';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';

export default function ProfilePage() {
  const router = useRouter();
  const { user, isLoggedIn, isLoading, isSupabaseEnabled, updateLocalProfile } = useAuth();

  const [fullName, setFullName] = useState('');
  const [stateCode, setStateCode] = useState('');
  const [marketingOptIn, setMarketingOptIn] = useState(false);
  const [profileMsg, setProfileMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passMsg, setPassMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [savingPass, setSavingPass] = useState(false);

  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    queueMicrotask(() => setMounted(true));
  }, []);

  useEffect(() => {
    if (!mounted || isLoading) return;
    if (!isLoggedIn) {
      // Double-check localStorage in non-Supabase mode before redirecting
      if (!isSupabaseEnabled && typeof window !== 'undefined' && localStorage.getItem('99_current_user')) {
        return;
      }
      router.replace('/login?next=/profile');
    } else if (user?.role === 'admin' || user?.role === 'staff') {
      router.replace('/admin');
    }
  }, [mounted, isLoading, isLoggedIn, isSupabaseEnabled, user, router]);

  useEffect(() => {
    if (!user) return;
    queueMicrotask(() => {
      setFullName(user.fullName || '');
      setStateCode(user.stateCode || '');
    });
    if (isSupabaseEnabled) {
      fetch('/api/profile')
        .then((r) => (r.ok ? r.json() : null))
        .then(
          (
            d: {
              profile?: { full_name?: string; state_code?: string | null; marketing_opt_in?: boolean };
            } | null,
          ) => {
            if (d?.profile) {
              if (d.profile.full_name) setFullName(d.profile.full_name);
              if (d.profile.state_code) setStateCode(d.profile.state_code);
              setMarketingOptIn(Boolean(d.profile.marketing_opt_in));
            }
          },
        )
        .catch(() => {});
    }
  }, [user, isSupabaseEnabled]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileMsg(null);
    if (fullName.trim().length < 2) {
      setProfileMsg({ ok: false, text: 'Full name must be at least 2 characters.' });
      return;
    }

    setSavingProfile(true);
    if (isSupabaseEnabled) {
      const res = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: fullName.trim(),
          stateCode: stateCode.trim() || null,
          marketingOptIn,
        }),
      }).then((r) => r.json().catch(() => null));
      setSavingProfile(false);
      if (!res?.ok) {
        const err = res?.error || 'Could not update profile.';
        setProfileMsg({ ok: false, text: err });
        toast.error(err);
        return;
      }
    } else {
      updateLocalProfile({
        fullName: fullName.trim(),
        stateCode: stateCode.trim().toUpperCase() || null,
      });
      setSavingProfile(false);
    }

    setProfileMsg({ ok: true, text: 'Profile details updated successfully.' });
    toast.success('Profile details updated successfully.');
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassMsg(null);

    if (newPassword.length < 8 || !/[A-Z]/.test(newPassword) || !/[0-9]/.test(newPassword)) {
      const msg = 'Password must be at least 8 characters with 1 uppercase letter and 1 number.';
      setPassMsg({ ok: false, text: msg });
      toast.error(msg);
      return;
    }
    if (newPassword !== confirmPassword) {
      const msg = 'Passwords do not match.';
      setPassMsg({ ok: false, text: msg });
      toast.error(msg);
      return;
    }

    setSavingPass(true);
    const supabase = createSupabaseBrowserClient();
    if (supabase) {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      setSavingPass(false);
      if (error) {
        setPassMsg({ ok: false, text: error.message });
        toast.error(error.message);
        return;
      }
    } else {
      setSavingPass(false);
    }

    setNewPassword('');
    setConfirmPassword('');
    setPassMsg({ ok: true, text: 'Password updated successfully.' });
    toast.success('Password updated successfully.');
  };

  if (isLoading || !isLoggedIn || !user) {
    return (
      <div className="mx-auto max-w-md px-6 py-24 text-center text-sm text-[var(--text-body)]">
        Loading profile...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1000px] px-6 py-8 pb-24">
      <div className="border-b border-[var(--border)] pb-6">
        <Pill tint="purple">PLAYER PROFILE</Pill>
        <h1 className="mt-2 font-['Outfit'] text-3xl font-black text-white">
          Profile &amp; Security Settings
        </h1>
        <p className="mt-1 text-sm text-[var(--text-body)]">
          {user.email} • Member since {new Date(user.createdAt).toLocaleString()}
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Profile Details Form */}
        <GlassCard radius={24} className="border border-[var(--border)] p-6">
          <div className="flex items-center gap-2">
            <User className="h-5 w-5 text-[var(--primary-text)]" />
            <h2 className="font-['Outfit'] text-xl font-black text-white">Profile Details</h2>
          </div>

          {profileMsg && (
            <div
              className={`mt-4 flex items-center gap-2 rounded-xl p-3 text-xs font-bold ${
                profileMsg.ok
                  ? 'border border-[var(--success)]/30 bg-[var(--success)]/10 text-[var(--success)]'
                  : 'border border-red-500/30 bg-red-500/10 text-red-400'
              }`}
            >
              {profileMsg.ok ? <CheckCircle2 className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
              <span>{profileMsg.text}</span>
            </div>
          )}

          <form onSubmit={handleSaveProfile} noValidate className="mt-5 space-y-4">
            <TextField
              label="Full Name"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
            <TextField label="Email Address" type="email" value={user.email} disabled />
            <TextField
              label="State Code (Optional)"
              type="text"
              maxLength={2}
              placeholder="e.g. TX"
              value={stateCode}
              onChange={(e) => setStateCode(e.target.value.toUpperCase())}
            />
            <label className="flex cursor-pointer items-center gap-2.5 text-xs text-[var(--text-body)]">
              <input
                type="checkbox"
                checked={marketingOptIn}
                onChange={(e) => setMarketingOptIn(e.target.checked)}
                className="h-4 w-4 accent-[var(--primary)]"
              />
              Receive promotional bonus updates
            </label>
            <Button type="submit" variant="primary-gradient" size="md" disabled={savingProfile}>
              {savingProfile ? 'Saving...' : 'Save Profile Changes'}
            </Button>
          </form>
        </GlassCard>

        {/* Change Password Form */}
        <GlassCard radius={24} className="border border-[var(--border)] p-6">
          <div className="flex items-center gap-2">
            <Lock className="h-5 w-5 text-[var(--accent)]" />
            <h2 className="font-['Outfit'] text-xl font-black text-white">Change Password</h2>
          </div>

          {passMsg && (
            <div
              className={`mt-4 flex items-center gap-2 rounded-xl p-3 text-xs font-bold ${
                passMsg.ok
                  ? 'border border-[var(--success)]/30 bg-[var(--success)]/10 text-[var(--success)]'
                  : 'border border-red-500/30 bg-red-500/10 text-red-400'
              }`}
            >
              {passMsg.ok ? <CheckCircle2 className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
              <span>{passMsg.text}</span>
            </div>
          )}

          <form onSubmit={handleChangePassword} noValidate className="mt-5 space-y-4">
            <PasswordField
              label="New Password"
              placeholder="8+ chars, uppercase & number"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />
            <PasswordField
              label="Confirm New Password"
              placeholder="Re-enter new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              error={
                confirmPassword && confirmPassword !== newPassword
                  ? 'Passwords do not match'
                  : undefined
              }
              required
            />
            <Button type="submit" variant="primary-solid" size="md" disabled={savingPass}>
              {savingPass ? 'Updating...' : 'Update Password'}
            </Button>
          </form>
        </GlassCard>
      </div>
    </div>
  );
}
