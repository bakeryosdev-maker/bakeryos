'use client';

import { useState, useEffect } from 'react';
import {
  UserCog, Camera, Shield, Key, Smartphone, Bell, Save,
  ChevronRight, Check, Eye, EyeOff, Globe, Clock,
} from 'lucide-react';
import { cn } from '@bakeryos/ui';
import Link from 'next/link';
import { Tabs, TabList, Tab, TabPanel } from '@/components/ui/tabs';
import { useToast } from '@/components/ui/toast';

interface UserProfile {
  name: string;
  email: string;
  phone: string;
  role: string;
  store: string;
  language: string;
  timezone: string;
  avatar: string;
}

interface NotificationType {
  id: string;
  label: string;
  dashboard: boolean;
  push: boolean;
  mobile: boolean;
}

interface ActiveSession {
  id: string;
  device: string;
  browser: string;
  ip: string;
  lastActive: string;
  current: boolean;
}

const userProfile: UserProfile = {
  name: 'Alice Johnson',
  email: 'alice@bakeryos.com',
  phone: '+1 (212) 555-0101',
  role: 'Administrator',
  store: 'Downtown Bakery',
  language: 'English (US)',
  timezone: 'America/New_York (EST)',
  avatar: 'AJ',
};

const notificationTypes: NotificationType[] = [
  { id: 'low-stock', label: 'Low Stock Alerts', dashboard: true, push: true, mobile: false },
  { id: 'order-status', label: 'Order Status Updates', dashboard: true, push: true, mobile: true },
  { id: 'daily-summary', label: 'Daily Summary', dashboard: true, push: false, mobile: false },
  { id: 'employee-activity', label: 'Employee Activity', dashboard: false, push: true, mobile: false },
  { id: 'system-updates', label: 'System Updates', dashboard: true, push: false, mobile: false },
  { id: 'audit-events', label: 'Audit Events', dashboard: true, push: true, mobile: false },
];

const activeSessions: ActiveSession[] = [
  { id: '1', device: 'MacBook Pro 16"', browser: 'Chrome 125', ip: '192.168.1.42', lastActive: 'Now', current: true },
  { id: '2', device: 'iPhone 15 Pro', browser: 'Safari 18', ip: '10.0.0.15', lastActive: '2 hours ago', current: false },
  { id: '3', device: 'Windows PC', browser: 'Firefox 127', ip: '203.0.113.45', lastActive: 'Yesterday at 3:42 PM', current: false },
];

const languages = ['English (US)', 'English (UK)', 'Spanish', 'French', 'German', 'Japanese'];
const timezones = [
  'America/New_York (EST)',
  'America/Chicago (CST)',
  'America/Denver (MST)',
  'America/Los_Angeles (PST)',
  'Europe/London (GMT)',
  'Europe/Paris (CET)',
  'Asia/Tokyo (JST)',
  'Asia/Kolkata (IST)',
];
const defaultViews = ['Dashboard', 'Inventory', 'Sales', 'Reports', 'Employees'];
const pageSizeOptions = [10, 20, 50, 100];
const dateFormats = ['MM/DD/YYYY', 'DD/MM/YYYY', 'YYYY-MM-DD', 'DD-MM-YYYY'];

function SkeletonElement({ className }: { className?: string }) {
  return <div className={cn('animate-pulse rounded bg-muted', className)} />;
}

function SkeletonUsers() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <SkeletonElement className="h-4 w-20" />
        <SkeletonElement className="h-4 w-4" />
        <SkeletonElement className="h-4 w-16" />
        <SkeletonElement className="h-4 w-4" />
        <SkeletonElement className="h-4 w-24" />
      </div>
      <SkeletonElement className="h-10 w-full" />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-1 space-y-4">
          <SkeletonElement className="h-48 w-full rounded-xl" />
        </div>
        <div className="lg:col-span-2 space-y-4">
          <SkeletonElement className="h-12 w-full rounded-xl" />
          <SkeletonElement className="h-64 w-full rounded-xl" />
        </div>
      </div>
    </div>
  );
}

function Toggle({ enabled, onChange }: { enabled: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!enabled)}
      className={cn(
        'relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full transition-colors',
        enabled ? 'bg-primary' : 'bg-input',
      )}
    >
      <span
        className={cn(
          'inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-sm transition-transform',
          enabled ? 'translate-x-[18px]' : 'translate-x-[2px]',
        )}
      />
    </button>
  );
}

function UsersContent() {
  const [loaded, setLoaded] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    const timer = setTimeout(() => setLoaded(true), 800);
    return () => clearTimeout(timer);
  }, []);

  const [profile, setProfile] = useState(userProfile);
  const [notifications, setNotifications] = useState(notificationTypes);
  const [sessions] = useState(activeSessions);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [twoFA, setTwoFA] = useState(false);
  const [defaultView, setDefaultView] = useState(defaultViews[0]);
  const [pageSize, setPageSize] = useState(20);
  const [dateFormat, setDateFormat] = useState(dateFormats[0]);

  if (!loaded) return <SkeletonUsers />;

  const toggleNotification = (id: string, channel: 'dashboard' | 'push' | 'mobile') => {
    setNotifications((prev) =>
      prev.map((n) =>
        n.id === id ? { ...n, [channel]: !n[channel as keyof typeof n] } : n,
      ),
    );
  };

  return (
    <div className="space-y-6">
      <nav className="flex items-center gap-1.5 text-sm text-muted-foreground">
        <Link href="/" className="transition-colors hover:text-foreground">Dashboard</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href="/settings" className="transition-colors hover:text-foreground">Settings</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-foreground">Users</span>
      </nav>

      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-100 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400">
          <UserCog className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-foreground">User Settings</h1>
          <p className="text-sm text-muted-foreground">Manage your profile, preferences, and security</p>
        </div>
      </div>

      <Tabs defaultValue="profile">
        <TabList>
          <Tab value="profile">Profile</Tab>
          <Tab value="preferences">Preferences</Tab>
          <Tab value="security">Security</Tab>
        </TabList>

        <TabPanel value="profile">
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-1">
              <div className="rounded-xl border bg-card p-6 text-center">
                <div className="relative mx-auto mb-4 h-28 w-28">
                  <div className="flex h-full w-full items-center justify-center rounded-full bg-indigo-100 text-3xl font-bold text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400">
                    {profile.avatar}
                  </div>
                  <button onClick={() => alert('Avatar upload coming soon')} className="absolute bottom-1 right-1 flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-md transition-colors hover:bg-primary/90">
                    <Camera className="h-4 w-4" />
                  </button>
                </div>
                <h2 className="text-lg font-semibold text-foreground">{profile.name}</h2>
                <p className="text-sm text-muted-foreground">{profile.role}</p>
              </div>
            </div>

            <div className="lg:col-span-2 space-y-4">
              <div className="rounded-xl border bg-card p-6">
                <h3 className="mb-4 text-lg font-semibold text-foreground">Personal Information</h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-sm font-medium text-foreground">Full Name</label>
                    <input
                      type="text"
                      value={profile.name}
                      onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                      className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-foreground">Email</label>
                    <input
                      type="email"
                      value={profile.email}
                      onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                      className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-foreground">Phone</label>
                    <input
                      type="text"
                      value={profile.phone}
                      onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                      className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-foreground">Role</label>
                    <div className="flex h-10 items-center rounded-lg border border-input bg-background px-3 text-sm text-foreground">
                      <span className="inline-flex items-center rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-medium text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400">
                        {profile.role}
                      </span>
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-foreground">Store Assignment</label>
                    <select
                      value={profile.store}
                      onChange={(e) => setProfile({ ...profile, store: e.target.value })}
                      className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                    >
                      <option>Downtown Bakery</option>
                      <option>Westside Warehouse</option>
                      <option>Central Cafe</option>
                      <option>East Side Bakery</option>
                      <option>Mall Outlet</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-foreground">Language</label>
                    <select
                      value={profile.language}
                      onChange={(e) => setProfile({ ...profile, language: e.target.value })}
                      className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                    >
                      {languages.map((l) => <option key={l}>{l}</option>)}
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-sm font-medium text-foreground">Timezone</label>
                    <select
                      value={profile.timezone}
                      onChange={(e) => setProfile({ ...profile, timezone: e.target.value })}
                      className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                    >
                      {timezones.map((t) => <option key={t}>{t}</option>)}
                    </select>
                  </div>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  onClick={() => showToast('success', 'Profile updated successfully')}
                  className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
                >
                  <Save className="h-4 w-4" />
                  Save Changes
                </button>
              </div>
            </div>
          </div>
        </TabPanel>

        <TabPanel value="preferences">
          <div className="space-y-4">
            <div className="rounded-xl border bg-card p-6">
              <h3 className="mb-4 text-lg font-semibold text-foreground">Notification Preferences</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border text-left text-muted-foreground">
                      <th className="pb-3 font-medium">Notification Type</th>
                      <th className="pb-3 font-medium text-center">Dashboard</th>
                      <th className="pb-3 font-medium text-center">Push</th>
                      <th className="pb-3 font-medium text-center">Mobile</th>
                    </tr>
                  </thead>
                  <tbody>
                    {notifications.map((n) => (
                      <tr key={n.id} className="border-b border-border last:border-0">
                        <td className="py-3 text-foreground">{n.label}</td>
                        <td className="py-3 text-center">
                          <Toggle enabled={n.dashboard} onChange={() => toggleNotification(n.id, 'dashboard')} />
                        </td>
                        <td className="py-3 text-center">
                          <Toggle enabled={n.push} onChange={() => toggleNotification(n.id, 'push')} />
                        </td>
                        <td className="py-3 text-center">
                          <Toggle enabled={n.mobile} onChange={() => toggleNotification(n.id, 'mobile')} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="rounded-xl border bg-card p-6">
              <h3 className="mb-4 text-lg font-semibold text-foreground">Dashboard Preferences</h3>
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-sm font-medium text-foreground">Default Dashboard View</label>
                  <select
                    value={defaultView}
                    onChange={(e) => setDefaultView(e.target.value)}
                    className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  >
                    {defaultViews.map((v) => <option key={v}>{v}</option>)}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-foreground">Items Per Page</label>
                  <select
                    value={pageSize}
                    onChange={(e) => setPageSize(Number(e.target.value))}
                    className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  >
                    {pageSizeOptions.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-foreground">Date Format</label>
                  <select
                    value={dateFormat}
                    onChange={(e) => setDateFormat(e.target.value)}
                    className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  >
                    {dateFormats.map((f) => <option key={f}>{f}</option>)}
                  </select>
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                onClick={() => showToast('success', 'Preferences saved successfully')}
                className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
              >
                <Save className="h-4 w-4" />
                Save Changes
              </button>
            </div>
          </div>
        </TabPanel>

        <TabPanel value="security">
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="space-y-4">
              <div className="rounded-xl border bg-card p-6">
                <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold text-foreground">
                  <Key className="h-5 w-5 text-muted-foreground" />
                  Change Password
                </h3>
                <div className="space-y-4">
                  <div>
                    <label className="mb-1 block text-sm font-medium text-foreground">Current Password</label>
                    <div className="relative">
                      <input
                        type={showCurrent ? 'text' : 'password'}
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        className="w-full rounded-lg border border-input bg-background px-3 py-2 pr-10 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                      />
                      <button
                        type="button"
                        onClick={() => setShowCurrent(!showCurrent)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                      >
                        {showCurrent ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-foreground">New Password</label>
                    <div className="relative">
                      <input
                        type={showNew ? 'text' : 'password'}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="w-full rounded-lg border border-input bg-background px-3 py-2 pr-10 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNew(!showNew)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                      >
                        {showNew ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-foreground">Confirm New Password</label>
                    <div className="relative">
                      <input
                        type={showConfirm ? 'text' : 'password'}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="w-full rounded-lg border border-input bg-background px-3 py-2 pr-10 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirm(!showConfirm)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                      >
                        {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>
                  <div className="pt-2">
                    <button
                      onClick={() => showToast('success', 'Password changed successfully')}
                      className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
                    >
                      <Save className="h-4 w-4" />
                      Update Password
                    </button>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border bg-card p-6">
                <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold text-foreground">
                  <Shield className="h-5 w-5 text-muted-foreground" />
                  Two-Factor Authentication
                </h3>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-foreground">Enable 2FA</p>
                    <p className="text-xs text-muted-foreground">Add an extra layer of security to your account</p>
                  </div>
                  <Toggle enabled={twoFA} onChange={setTwoFA} />
                </div>
                {twoFA && (
                  <div className="mt-4 rounded-lg bg-muted p-4">
                    <p className="text-sm text-muted-foreground">
                      2FA is enabled. Your account is protected with an additional authentication factor.
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div className="rounded-xl border bg-card p-6">
              <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold text-foreground">
                <Smartphone className="h-5 w-5 text-muted-foreground" />
                Active Sessions
              </h3>
              <div className="space-y-3">
                {sessions.map((session) => (
                  <div
                    key={session.id}
                    className={cn(
                      'rounded-lg border p-4 transition-colors',
                      session.current
                        ? 'border-primary/30 bg-primary/5'
                        : 'border-border bg-card',
                    )}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3">
                        <Smartphone className="mt-0.5 h-5 w-5 text-muted-foreground" />
                        <div>
                          <p className="text-sm font-medium text-foreground">
                            {session.device}
                            {session.current && (
                              <span className="ml-2 inline-flex items-center gap-1 rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700 dark:bg-green-900/30 dark:text-green-400">
                                <Check className="h-3 w-3" />
                                Current
                              </span>
                            )}
                          </p>
                          <p className="text-xs text-muted-foreground">{session.browser}</p>
                          <p className="text-xs text-muted-foreground">IP: {session.ip}</p>
                          <p className="text-xs text-muted-foreground">
                            <Clock className="mr-1 inline h-3 w-3" />
                            {session.lastActive}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </TabPanel>
      </Tabs>
    </div>
  );
}

export default function UsersPage() {
  return <UsersContent />;
}
