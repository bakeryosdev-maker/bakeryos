'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Save, Loader2, Building2, Clock, MapPin, Settings2, ChevronLeft } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@bakeryos/ui';
import { Tabs, TabList, Tab, TabPanel } from '@/components/ui/tabs';
import { Input, Select, Textarea } from '@/components/ui/input';
import { Toggle } from '@/components/ui/toggle';
import { useToast } from '@/components/ui/toast';

interface DayHours {
  open: string;
  close: string;
  closed: boolean;
}

type WeekHours = Record<string, DayHours>;

interface StoreData {
  id: string;
  name: string;
  slug: string;
  type: string;
  timezone: string;
  manager: string;
  openingDate: string;
  status: 'Active' | 'Inactive';
  hours: WeekHours;
  street: string;
  city: string;
  state: string;
  zip: string;
  country: string;
  latitude: string;
  longitude: string;
  phone: string;
  phoneSecondary: string;
  phoneEmergency: string;
  email: string;
  emailSecondary: string;
  website: string;
  currency: string;
  defaultTaxRate: number;
  orderPrefix: string;
  receiptFooter: string;
  lowStockThreshold: number;
  autoReorder: boolean;
  defaultOrderStatus: string;
}

const storeTypes = ['Retail', 'Warehouse', 'Kiosk', 'Cafe', 'Bakery', 'Outlet'];

const timezones = [
  'UTC', 'Asia/Kolkata', 'America/New_York', 'America/Chicago',
  'America/Denver', 'America/Los_Angeles', 'Europe/London',
  'Europe/Paris', 'Europe/Berlin', 'Asia/Dubai', 'Asia/Singapore',
  'Asia/Tokyo', 'Australia/Sydney', 'Pacific/Auckland',
];

const managers = [
  { value: 'alice-johnson', label: 'Alice Johnson' },
  { value: 'bob-martinez', label: 'Bob Martinez' },
  { value: 'carol-chen', label: 'Carol Chen' },
  { value: 'david-kim', label: 'David Kim' },
  { value: 'eva-torres', label: 'Eva Torres' },
  { value: 'frank-wilson', label: 'Frank Wilson' },
];

const dayNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

function buildDefaultHours(): WeekHours {
  const hours: WeekHours = {};
  dayNames.forEach((day) => {
    const isWeekend = day === 'Saturday' || day === 'Sunday';
    hours[day] = {
      open: isWeekend && day === 'Sunday' ? '09:00' : '08:00',
      close: isWeekend && day === 'Sunday' ? '18:00' : '20:00',
      closed: false,
    };
  });
  return hours;
}

function buildMockStore(id: string): StoreData {
  return {
    id,
    name: 'Downtown Bakery',
    slug: 'downtown-bakery',
    type: 'Retail',
    timezone: 'America/New_York',
    manager: 'alice-johnson',
    openingDate: '2024-01-15',
    status: 'Active',
    hours: buildDefaultHours(),
    street: '123 Baker Street',
    city: 'New York',
    state: 'NY',
    zip: '10001',
    country: 'United States',
    latitude: '40.7128',
    longitude: '-74.0060',
    phone: '+1 (212) 555-0101',
    phoneSecondary: '+1 (212) 555-0102',
    phoneEmergency: '+1 (212) 555-0199',
    email: 'downtown@bakeryos.com',
    emailSecondary: 'manager.downtown@bakeryos.com',
    website: 'https://bakeryos.com/downtown',
    currency: 'USD',
    defaultTaxRate: 8.5,
    orderPrefix: 'ORD-',
    receiptFooter: 'Thank you for visiting Downtown Bakery!',
    lowStockThreshold: 10,
    autoReorder: true,
    defaultOrderStatus: 'pending',
  };
}

const tabs = [
  { value: 'general', label: 'General', icon: Building2 },
  { value: 'hours', label: 'Hours', icon: Clock },
  { value: 'address', label: 'Address', icon: MapPin },
  { value: 'settings', label: 'Settings', icon: Settings2 },
];

function Skeleton() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="flex gap-1 border-b border-border">
        {tabs.map((t) => (
          <div key={t.value} className="h-10 w-24 rounded-t bg-muted" />
        ))}
      </div>
      <div className="grid gap-6 sm:grid-cols-2">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="space-y-2">
            <div className="h-4 w-20 rounded bg-muted" />
            <div className="h-10 w-full rounded-lg bg-muted" />
          </div>
        ))}
      </div>
      <div className="h-10 w-32 rounded-lg bg-muted" />
    </div>
  );
}

function GeneralTab({
  data,
  onChange,
  errors,
}: {
  data: StoreData;
  onChange: (updates: Partial<StoreData>) => void;
  errors: Record<string, string>;
}) {
  return (
    <div className="space-y-8">
      <div className="grid gap-6 sm:grid-cols-2">
        <Input
          label="Store Name"
          value={data.name}
          onChange={(e) => onChange({ name: e.target.value })}
          error={errors.name}
          placeholder="Downtown Bakery"
        />
        <Input
          label="Slug"
          value={data.slug}
          disabled
          placeholder="downtown-bakery"
        />
        <Select
          label="Store Type"
          value={data.type}
          onChange={(e) => onChange({ type: e.target.value })}
        >
          {storeTypes.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </Select>
        <Select
          label="Timezone"
          value={data.timezone}
          onChange={(e) => onChange({ timezone: e.target.value })}
        >
          {timezones.map((tz) => (
            <option key={tz} value={tz}>
              {tz}
            </option>
          ))}
        </Select>
        <Select
          label="Manager"
          value={data.manager}
          onChange={(e) => onChange({ manager: e.target.value })}
        >
          <option value="">No manager assigned</option>
          {managers.map((m) => (
            <option key={m.value} value={m.value}>
              {m.label}
            </option>
          ))}
        </Select>
        <Input
          label="Opening Date"
          type="date"
          value={data.openingDate}
          onChange={(e) => onChange({ openingDate: e.target.value })}
        />
        <div className="flex items-center justify-between rounded-lg border border-border p-4">
          <div>
            <p className="text-sm font-medium text-foreground">Status</p>
            <p className="text-xs text-muted-foreground">
              {data.status === 'Active' ? 'Store is open for business' : 'Store is temporarily closed'}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span
              className={cn(
                'h-2.5 w-2.5 rounded-full',
                data.status === 'Active' ? 'bg-green-500' : 'bg-red-500',
              )}
            />
            <Toggle
              checked={data.status === 'Active'}
              onChange={(v) => onChange({ status: v ? 'Active' : 'Inactive' })}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function HoursTab({
  data,
  onChange,
}: {
  data: StoreData;
  onChange: (updates: Partial<StoreData>) => void;
}) {
  const updateDay = (day: string, updates: Partial<DayHours>) => {
    onChange({
      hours: { ...data.hours, [day]: { ...data.hours[day], ...updates } },
    });
  };

  const applyToWeekdays = () => {
    const template = data.hours['Monday'];
    const hours = { ...data.hours };
    ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].forEach((day) => {
      hours[day] = { ...template };
    });
    onChange({ hours });
  };

  const applyToWeekends = () => {
    const template = data.hours['Saturday'];
    const hours = { ...data.hours };
    hours['Saturday'] = { ...template };
    hours['Sunday'] = { ...template };
    onChange({ hours });
  };

  return (
    <div className="space-y-6">
      <div className="flex gap-2">
        <button
          type="button"
          onClick={applyToWeekdays}
          className="rounded-lg border border-input bg-background px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
        >
          Apply to Weekdays
        </button>
        <button
          type="button"
          onClick={applyToWeekends}
          className="rounded-lg border border-input bg-background px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
        >
          Apply to Weekends
        </button>
      </div>

      <div className="space-y-2">
        {dayNames.map((day) => {
          const dayData = data.hours[day];
          return (
            <div
              key={day}
              className={cn(
                'grid grid-cols-[120px_1fr_1fr_80px] items-center gap-3 rounded-lg border p-3 transition-colors',
                dayData.closed && 'bg-muted/30 opacity-60',
              )}
            >
              <p className="text-sm font-medium text-foreground">{day}</p>
              <input
                type="time"
                value={dayData.open}
                onChange={(e) => updateDay(day, { open: e.target.value })}
                disabled={dayData.closed}
                className={cn(
                  'h-9 rounded-lg border border-input bg-background px-3 text-sm text-foreground',
                  'focus:outline-none focus:ring-2 focus:ring-ring',
                  'disabled:cursor-not-allowed disabled:opacity-50',
                )}
              />
              <input
                type="time"
                value={dayData.close}
                onChange={(e) => updateDay(day, { close: e.target.value })}
                disabled={dayData.closed}
                className={cn(
                  'h-9 rounded-lg border border-input bg-background px-3 text-sm text-foreground',
                  'focus:outline-none focus:ring-2 focus:ring-ring',
                  'disabled:cursor-not-allowed disabled:opacity-50',
                )}
              />
              <label className="flex cursor-pointer items-center gap-2 text-sm text-foreground">
                <input
                  type="checkbox"
                  checked={dayData.closed}
                  onChange={(e) => updateDay(day, { closed: e.target.checked })}
                  className="h-4 w-4 rounded border-input text-primary focus:ring-ring"
                />
                Closed
              </label>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function AddressTab({
  data,
  onChange,
}: {
  data: StoreData;
  onChange: (updates: Partial<StoreData>) => void;
}) {
  return (
    <div className="space-y-8">
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Input
            label="Street Address"
            value={data.street}
            onChange={(e) => onChange({ street: e.target.value })}
            placeholder="123 Baker Street"
          />
        </div>
        <Input
          label="City"
          value={data.city}
          onChange={(e) => onChange({ city: e.target.value })}
          placeholder="New York"
        />
        <Input
          label="State"
          value={data.state}
          onChange={(e) => onChange({ state: e.target.value })}
          placeholder="NY"
        />
        <Input
          label="Zip Code"
          value={data.zip}
          onChange={(e) => onChange({ zip: e.target.value })}
          placeholder="10001"
        />
        <Input
          label="Country"
          value={data.country}
          onChange={(e) => onChange({ country: e.target.value })}
          placeholder="United States"
        />
        <Input
          label="Latitude"
          value={data.latitude}
          onChange={(e) => onChange({ latitude: e.target.value })}
          placeholder="40.7128"
        />
        <Input
          label="Longitude"
          value={data.longitude}
          onChange={(e) => onChange({ longitude: e.target.value })}
          placeholder="-74.0060"
        />
      </div>

      <div className="border-t border-border pt-6">
        <h3 className="mb-4 text-sm font-semibold text-foreground">Contact Details</h3>
        <div className="grid gap-6 sm:grid-cols-2">
          <Input
            label="Phone"
            type="tel"
            value={data.phone}
            onChange={(e) => onChange({ phone: e.target.value })}
            placeholder="+1 (212) 555-0101"
          />
          <Input
            label="Secondary Phone"
            type="tel"
            value={data.phoneSecondary}
            onChange={(e) => onChange({ phoneSecondary: e.target.value })}
            placeholder="+1 (212) 555-0102"
          />
          <Input
            label="Emergency Phone"
            type="tel"
            value={data.phoneEmergency}
            onChange={(e) => onChange({ phoneEmergency: e.target.value })}
            placeholder="+1 (212) 555-0199"
          />
          <Input
            label="Email"
            type="email"
            value={data.email}
            onChange={(e) => onChange({ email: e.target.value })}
            placeholder="store@bakeryos.com"
          />
          <Input
            label="Secondary Email"
            type="email"
            value={data.emailSecondary}
            onChange={(e) => onChange({ emailSecondary: e.target.value })}
            placeholder="manager@bakeryos.com"
          />
          <Input
            label="Website"
            type="url"
            value={data.website}
            onChange={(e) => onChange({ website: e.target.value })}
            placeholder="https://bakeryos.com/store"
          />
        </div>
      </div>
    </div>
  );
}

function SettingsTab({
  data,
  onChange,
}: {
  data: StoreData;
  onChange: (updates: Partial<StoreData>) => void;
}) {
  return (
    <div className="space-y-8">
      <div className="grid gap-6 sm:grid-cols-2">
        <Select
          label="Currency"
          value={data.currency}
          onChange={(e) => onChange({ currency: e.target.value })}
        >
          <option value="USD">USD - US Dollar</option>
          <option value="EUR">EUR - Euro</option>
          <option value="GBP">GBP - British Pound</option>
          <option value="INR">INR - Indian Rupee</option>
        </Select>
        <Input
          label="Default Tax Rate (%)"
          type="number"
          min={0}
          max={100}
          step={0.01}
          value={data.defaultTaxRate}
          onChange={(e) => onChange({ defaultTaxRate: parseFloat(e.target.value) || 0 })}
        />
        <Input
          label="Order Prefix"
          value={data.orderPrefix}
          onChange={(e) => onChange({ orderPrefix: e.target.value })}
          placeholder="ORD-"
        />
        <Input
          label="Low Stock Threshold"
          type="number"
          min={0}
          value={data.lowStockThreshold}
          onChange={(e) => onChange({ lowStockThreshold: parseInt(e.target.value) || 0 })}
        />
        <Select
          label="Default Order Status"
          value={data.defaultOrderStatus}
          onChange={(e) => onChange({ defaultOrderStatus: e.target.value })}
        >
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="preparing">Preparing</option>
        </Select>
        <div className="sm:col-span-2">
          <Textarea
            label="Receipt Footer"
            value={data.receiptFooter}
            onChange={(e) => onChange({ receiptFooter: e.target.value })}
            placeholder="Thank you for your visit!"
            rows={3}
          />
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-sm font-semibold text-foreground">Inventory Settings</h3>
        <div className="divide-y divide-border rounded-xl border">
          <div className="flex items-center justify-between px-4 py-3">
            <div>
              <p className="text-sm font-medium text-foreground">Enable Auto Reorder</p>
              <p className="text-xs text-muted-foreground">
                Automatically reorder stock when it falls below threshold
              </p>
            </div>
            <Toggle
              checked={data.autoReorder}
              onChange={(v) => onChange({ autoReorder: v })}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function EditStoreForm({ id }: { id: string }) {
  const router = useRouter();
  const [data, setData] = useState<StoreData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const { showToast } = useToast();

  useEffect(() => {
    const timer = setTimeout(() => {
      setData(buildMockStore(id));
      setLoading(false);
    }, 800);
    return () => clearTimeout(timer);
  }, [id]);

  const updateField = useCallback((updates: Partial<StoreData>) => {
    setData((prev) => (prev ? { ...prev, ...updates } : prev));
    setErrors((prev) => {
      const next = { ...prev };
      Object.keys(updates).forEach((key) => delete next[key]);
      return next;
    });
  }, []);

  const validate = useCallback((): boolean => {
    const errs: Record<string, string> = {};
    if (!data) return false;
    if (!data.name.trim()) errs.name = 'Store name is required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }, [data]);

  const handleSave = useCallback(() => {
    if (!validate()) return;
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      showToast('success', 'Store saved successfully!');
    }, 1000);
  }, [validate, showToast]);

  if (loading) return <Skeleton />;
  if (!data) return null;

  return (
    <div className="rounded-xl border bg-card shadow-sm">
      <Tabs defaultValue="general">
        <div className="border-b border-border px-6 pt-4">
          <TabList>
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <Tab key={tab.value} value={tab.value}>
                  <span className="flex items-center gap-2">
                    <Icon className="h-4 w-4" />
                    <span className="hidden sm:inline">{tab.label}</span>
                  </span>
                </Tab>
              );
            })}
          </TabList>
        </div>

        <div className="p-6">
          <TabPanel value="general">
            <GeneralTab data={data} onChange={updateField} errors={errors} />
          </TabPanel>
          <TabPanel value="hours">
            <HoursTab data={data} onChange={updateField} />
          </TabPanel>
          <TabPanel value="address">
            <AddressTab data={data} onChange={updateField} />
          </TabPanel>
          <TabPanel value="settings">
            <SettingsTab data={data} onChange={updateField} />
          </TabPanel>

          <div className="mt-8 flex items-center justify-between border-t border-border pt-6">
            <Link
              href="/stores"
              className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              <ChevronLeft className="h-4 w-4" />
              Back to Stores
            </Link>
            <button
              onClick={handleSave}
              disabled={saving}
              className={cn(
                'inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground shadow-sm transition-all',
                'hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
                'disabled:cursor-not-allowed disabled:opacity-50',
              )}
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>
      </Tabs>
    </div>
  );
}

export default function EditStorePage({ params }: { params: { id: string } }) {
  return <EditStoreForm id={params.id}  />;
}
