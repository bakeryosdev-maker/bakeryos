'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Save, Loader2, Building2, MapPin, Settings2, Check } from 'lucide-react';
import { cn } from '@bakeryos/ui';
import { Tabs, TabList, Tab, TabPanel } from '@/components/ui/tabs';
import { Input, Select, Textarea } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';
import { createStore } from '@/lib/supabase/actions';

interface NewStoreData {
  name: string;
  slug: string;
  type: string;
  timezone: string;
  phone: string;
  email: string;
  street: string;
  city: string;
  state: string;
  zip: string;
  country: string;
  features: string[];
  openingDate: string;
}

const timezones = [
  'UTC',
  'Asia/Kolkata',
  'America/New_York',
  'America/Chicago',
  'America/Denver',
  'America/Los_Angeles',
  'Europe/London',
  'Europe/Paris',
  'Europe/Berlin',
  'Asia/Dubai',
  'Asia/Singapore',
  'Asia/Tokyo',
  'Australia/Sydney',
  'Pacific/Auckland',
];

const storeTypes = [
  { value: 'retail', label: 'Retail' },
  { value: 'warehouse', label: 'Warehouse' },
  { value: 'kiosk', label: 'Kiosk' },
  { value: 'food_truck', label: 'Food Truck' },
  { value: 'popup', label: 'Popup' },
];

const allFeatures = ['Dine In', 'Takeaway', 'Delivery', 'Drive Through', 'Parking'];

const tabs = [
  { value: 'general', label: 'General', icon: Building2 },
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
  data: NewStoreData;
  onChange: (updates: Partial<NewStoreData>) => void;
  errors: Record<string, string>;
}) {
  const generateSlug = useCallback((name: string) => {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
  }, []);

  return (
    <div className="space-y-8">
      <div className="grid gap-6 sm:grid-cols-2">
        <Input
          label="Store Name"
          value={data.name}
          onChange={(e) => {
            const val = e.target.value;
            onChange({ name: val, slug: generateSlug(val) });
          }}
          error={errors.name}
          placeholder="Downtown Bakery"
        />
        <Input
          label="Slug"
          value={data.slug}
          onChange={(e) => onChange({ slug: e.target.value })}
          error={errors.slug}
          placeholder="downtown-bakery"
        />
        <Select
          label="Store Type"
          value={data.type}
          onChange={(e) => onChange({ type: e.target.value })}
          error={errors.type}
        >
          <option value="">Select type</option>
          {storeTypes.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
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
        <Input
          label="Phone"
          type="tel"
          value={data.phone}
          onChange={(e) => onChange({ phone: e.target.value })}
          placeholder="+1 (555) 123-4567"
        />
        <Input
          label="Email"
          type="email"
          value={data.email}
          onChange={(e) => onChange({ email: e.target.value })}
          placeholder="store@bakeryos.com"
        />
        <Input
          label="Opening Date"
          type="date"
          value={data.openingDate}
          onChange={(e) => onChange({ openingDate: e.target.value })}
        />
      </div>
    </div>
  );
}

function AddressTab({
  data,
  onChange,
}: {
  data: NewStoreData;
  onChange: (updates: Partial<NewStoreData>) => void;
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
      </div>
    </div>
  );
}

function SettingsTab({
  data,
  onChange,
}: {
  data: NewStoreData;
  onChange: (updates: Partial<NewStoreData>) => void;
}) {
  const toggleFeature = (feature: string) => {
    const features = data.features.includes(feature)
      ? data.features.filter((f) => f !== feature)
      : [...data.features, feature];
    onChange({ features });
  };

  return (
    <div className="space-y-8">
      <div>
        <p className="mb-3 text-sm font-medium text-foreground">Features</p>
        <div className="grid gap-3 sm:grid-cols-2">
          {allFeatures.map((feature) => (
            <label
              key={feature}
              className={cn(
                'flex cursor-pointer items-center gap-3 rounded-lg border px-4 py-3 text-sm transition-colors',
                data.features.includes(feature)
                  ? 'border-primary bg-primary/5'
                  : 'border-border hover:border-muted-foreground/50',
              )}
            >
              <div
                className={cn(
                  'flex h-5 w-5 items-center justify-center rounded border transition-colors',
                  data.features.includes(feature)
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-input',
                )}
              >
                {data.features.includes(feature) && <Check className="h-3 w-3" />}
              </div>
              <span className="text-foreground">{feature}</span>
              <input
                type="checkbox"
                checked={data.features.includes(feature)}
                onChange={() => toggleFeature(feature)}
                className="sr-only"
              />
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}

function NewStoreForm() {
  const router = useRouter();
  const [data, setData] = useState<NewStoreData>({
    name: '',
    slug: '',
    type: '',
    timezone: 'UTC',
    phone: '',
    email: '',
    street: '',
    city: '',
    state: '',
    zip: '',
    country: 'IN',
    features: [],
    openingDate: '',
  });
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const { showToast } = useToast();

  const updateField = useCallback((updates: Partial<NewStoreData>) => {
    setData((prev) => ({ ...prev, ...updates }));
    setErrors((prev) => {
      const next = { ...prev };
      Object.keys(updates).forEach((key) => delete next[key]);
      return next;
    });
  }, []);

  const validate = useCallback((): boolean => {
    const errs: Record<string, string> = {};
    if (!data.name.trim()) errs.name = 'Store name is required';
    if (!data.slug.trim()) errs.slug = 'Slug is required';
    if (!data.type) errs.type = 'Store type is required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }, [data]);

  const handleSave = useCallback(async () => {
    if (!validate()) return;
    setSaving(true);
    try {
      await createStore({
        name: data.name,
        slug: data.slug,
        store_type: data.type || undefined,
        timezone: data.timezone || 'UTC',
        phone: data.phone || undefined,
        email: data.email || undefined,
        street: data.street || undefined,
        city: data.city || undefined,
        state: data.state || undefined,
        zip: data.zip || undefined,
        country: data.country || undefined,
        opening_date: data.openingDate || undefined,
        has_dine_in: data.features.includes('Dine In'),
        has_takeaway: data.features.includes('Takeaway'),
        has_delivery: data.features.includes('Delivery'),
        has_drive_through: data.features.includes('Drive Through'),
        has_parking: data.features.includes('Parking'),
      });

      showToast('success', 'Store created successfully!');
      router.push('/stores');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to create store');
    } finally {
      setSaving(false);
    }
  }, [validate, data, showToast, router]);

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
          <TabPanel value="address">
            <AddressTab data={data} onChange={updateField} />
          </TabPanel>
          <TabPanel value="settings">
            <SettingsTab data={data} onChange={updateField} />
          </TabPanel>

          <div className="mt-8 flex items-center justify-end border-t border-border pt-6">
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
              {saving ? 'Saving...' : 'Save Store'}
            </button>
          </div>
        </div>
      </Tabs>
    </div>
  );
}

export default function NewStorePage() {
  return <NewStoreForm />;
}
