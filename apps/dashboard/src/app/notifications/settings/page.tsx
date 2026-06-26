'use client';

import { useState, useEffect } from 'react';
import {
  Bell, BellOff, BellRing, Smartphone, Monitor, Globe,
  Save, Package, IndianRupee, Warehouse, Timer, Factory,
  ArrowLeft, ChevronRight,
} from 'lucide-react';
import Link from 'next/link';
import { useToast } from '@/components/ui/toast';
import type { NotificationType, NotificationChannel } from '@bakeryos/types';

type ChannelPref = Record<NotificationChannel, boolean>;

interface TypePref {
  type: NotificationType;
  label: string;
  icon: React.ElementType;
  color: string;
  channels: ChannelPref;
}

const initialPrefs: TypePref[] = [
  {
    type: 'low_stock',
    label: 'Low Stock',
    icon: Package,
    color: 'text-amber-600 bg-amber-100 dark:bg-amber-900/30 dark:text-amber-400',
    channels: { dashboard: true, push: true, mobile: true },
  },
  {
    type: 'cash_difference',
    label: 'Cash Difference',
    icon: IndianRupee,
    color: 'text-red-600 bg-red-100 dark:bg-red-900/30 dark:text-red-400',
    channels: { dashboard: true, push: true, mobile: true },
  },
  {
    type: 'stock_difference',
    label: 'Stock Variance',
    icon: Warehouse,
    color: 'text-orange-600 bg-orange-100 dark:bg-orange-900/30 dark:text-orange-400',
    channels: { dashboard: true, push: false, mobile: true },
  },
  {
    type: 'expiry',
    label: 'Expiry',
    icon: Timer,
    color: 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900/30 dark:text-yellow-400',
    channels: { dashboard: true, push: true, mobile: true },
  },
  {
    type: 'production_delay',
    label: 'Production Delay',
    icon: Factory,
    color: 'text-blue-600 bg-blue-100 dark:bg-blue-900/30 dark:text-blue-400',
    channels: { dashboard: true, push: true, mobile: false },
  },
];

const channels: { key: NotificationChannel; label: string; icon: React.ElementType; desc: string }[] = [
  { key: 'dashboard', label: 'Dashboard', icon: Monitor, desc: 'In-app notifications in the dashboard' },
  { key: 'push', label: 'Push', icon: Bell, desc: 'Browser push notifications' },
  { key: 'mobile', label: 'Mobile', icon: Smartphone, desc: 'Push notifications on your phone' },
];

function SkeletonPref() {
  return (
    <div className="flex items-center gap-4 border-b p-4 last:border-0">
      <div className="h-10 w-10 animate-pulse rounded-full bg-muted" />
      <div className="flex-1 space-y-2">
        <div className="h-4 w-32 animate-pulse rounded bg-muted" />
        <div className="h-3 w-48 animate-pulse rounded bg-muted" />
      </div>
      <div className="flex gap-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-6 w-12 animate-pulse rounded bg-muted" />
        ))}
      </div>
    </div>
  );
}

function SettingsContent() {
  const [loaded, setLoaded] = useState(false);
  const [prefs, setPrefs] = useState<TypePref[]>(initialPrefs);
  const [dirty, setDirty] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    const timer = setTimeout(() => setLoaded(true), 800);
    return () => clearTimeout(timer);
  }, []);

  const toggleChannel = (type: NotificationType, channel: NotificationChannel) => {
    setPrefs((prev) =>
      prev.map((p) =>
        p.type === type
          ? { ...p, channels: { ...p.channels, [channel]: !p.channels[channel] } }
          : p
      )
    );
    setDirty(true);
  };

  const toggleAllForType = (type: NotificationType, value: boolean) => {
    setPrefs((prev) =>
      prev.map((p) =>
        p.type === type
          ? { ...p, channels: { dashboard: value, push: value, mobile: value } }
          : p
      )
    );
    setDirty(true);
  };

  const savePreferences = () => {
    setDirty(false);
    showToast('success', 'Notification preferences saved');
  };

  if (!loaded) {
    return (
      <div className="space-y-6">
        <div className="h-9 w-64 animate-pulse rounded-lg bg-muted" />
        <div className="h-5 w-72 animate-pulse rounded bg-muted" />
        <div className="rounded-xl border bg-card">
          {Array.from({ length: 5 }).map((_, i) => (
            <SkeletonPref key={i} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-sm text-muted-foreground">
        <Link href="/notifications" className="transition-colors hover:text-foreground">
          Notifications
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-foreground">Settings</span>
      </nav>

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-3 text-3xl font-bold text-foreground">
            <Bell className="h-8 w-8 text-primary" />
            Notification Settings
          </h1>
          <p className="mt-1 text-muted-foreground">
            Choose which notifications you want to receive and how
          </p>
        </div>
        <button
          onClick={savePreferences}
          disabled={!dirty}
          className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium shadow-sm transition-colors ${
            dirty
              ? 'bg-primary text-primary-foreground hover:bg-primary/90'
              : 'bg-muted text-muted-foreground cursor-not-allowed'
          }`}
        >
          <Save className="h-4 w-4" />
          Save Preferences
        </button>
      </div>

      {/* Channel Legend */}
      <div className="flex flex-wrap items-center gap-6 rounded-lg border bg-card p-4 text-sm">
        {channels.map((ch) => {
          const Icon = ch.icon;
          return (
            <div key={ch.key} className="flex items-center gap-2">
              <Icon className="h-4 w-4 text-muted-foreground" />
              <span className="font-medium text-foreground">{ch.label}</span>
              <span className="text-muted-foreground">{ch.desc}</span>
            </div>
          );
        })}
      </div>

      {/* Preferences List */}
      <div className="rounded-xl border bg-card shadow-sm">
        {prefs.map((pref) => {
          const Icon = pref.icon;
          const allOn = Object.values(pref.channels).every(Boolean);
          const allOff = Object.values(pref.channels).every((v) => !v);
          return (
            <div
              key={pref.type}
              className="flex flex-wrap items-center gap-4 border-b p-4 last:border-0"
            >
              {/* Icon + Label */}
              <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${pref.color}`}>
                <Icon className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-foreground">{pref.label}</p>
                <p className="text-xs text-muted-foreground">
                  {allOff ? 'All channels disabled' : `Receiving via ${Object.entries(pref.channels).filter(([, v]) => v).length} channel(s)`}
                </p>
              </div>

              {/* Toggle All */}
              <button
                onClick={() => toggleAllForType(pref.type, !allOn)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                  allOn
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-input text-muted-foreground hover:bg-accent hover:text-foreground'
                }`}
              >
                {allOn ? 'All On' : allOff ? 'All Off' : 'Mixed'}
              </button>

              {/* Channel Toggles */}
              <div className="flex items-center gap-2">
                {channels.map((ch) => {
                  const enabled = pref.channels[ch.key];
                  const ChIcon = ch.icon;
                  return (
                    <button
                      key={ch.key}
                      onClick={() => toggleChannel(pref.type, ch.key)}
                      className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                        enabled
                          ? 'border-primary bg-primary/10 text-primary'
                          : 'border-input text-muted-foreground hover:bg-accent hover:text-foreground'
                      }`}
                      title={`${enabled ? 'Disable' : 'Enable'} ${ch.label}`}
                    >
                      <ChIcon className="h-3.5 w-3.5" />
                      {ch.label}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Mobile Push Section */}
      <div className="rounded-xl border bg-card p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Smartphone className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-foreground">Mobile Push Notifications</h2>
              <p className="text-sm text-muted-foreground">
                Receive real-time alerts on your mobile device via the BakeryOS mobile app
              </p>
            </div>
          </div>
          <button
            onClick={() => showToast('info', 'Mobile push setup coming soon')}
            className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
          >
            <Smartphone className="h-4 w-4" />
            Set Up Mobile
          </button>
        </div>
      </div>
    </div>
  );
}

export default function SettingsPage() {
  return <SettingsContent />;
}
