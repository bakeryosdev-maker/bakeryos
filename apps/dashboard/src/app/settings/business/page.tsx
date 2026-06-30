'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  Building2,
  IndianRupee,
  Bell,
  Save,
  Loader2,
  ChevronRight,
} from 'lucide-react';
import Link from 'next/link';
import { Tabs, TabList, Tab, TabPanel } from '@/components/ui/tabs';
import { Input, Select, Textarea } from '@/components/ui/input';
import { Toggle } from '@/components/ui/toggle';
import { useToast } from '@/components/ui/toast';
import { createClient } from '@/lib/supabase/client';
import { updateOrganization } from '@/lib/supabase/actions';

const ORG_ID = 'e78d52bb-7fe8-4a1d-be34-d4a11cc3428f';

interface BusinessData {
  businessName: string;
  legalName: string;
  gstin: string;
  pan: string;
  address: string;
  phone: string;
  email: string;
  website: string;
  logoUrl: string;
  defaultCurrency: string;
  financialYearStart: string;
  timezone: string;
  dateFormat: string;
  timeFormat: string;
  defaultTaxRate: number;
  defaultDiscount: number;
  lowStockAlerts: boolean;
  orderConfirmationSms: boolean;
  emailNotifications: boolean;
  autoReorder: boolean;
  dailySummary: boolean;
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

const months = [
  { value: 'january', label: 'January' },
  { value: 'february', label: 'February' },
  { value: 'march', label: 'March' },
  { value: 'april', label: 'April' },
  { value: 'may', label: 'May' },
  { value: 'june', label: 'June' },
  { value: 'july', label: 'July' },
  { value: 'august', label: 'August' },
  { value: 'september', label: 'September' },
  { value: 'october', label: 'October' },
  { value: 'november', label: 'November' },
  { value: 'december', label: 'December' },
];

function Skeleton() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="flex gap-1 border-b border-border">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-10 w-28 rounded-t bg-muted" />
        ))}
      </div>
      <div className="grid gap-6 sm:grid-cols-2">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="space-y-2">
            <div className="h-4 w-24 rounded bg-muted" />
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
  data: BusinessData;
  onChange: (updates: Partial<BusinessData>) => void;
  errors: Record<string, string>;
}) {
  return (
    <div className="space-y-8">
      <div className="grid gap-6 sm:grid-cols-2">
        <Input
          label="Business Name"
          value={data.businessName}
          onChange={(e) => onChange({ businessName: e.target.value })}
          error={errors.businessName}
          placeholder="Downtown Bakery"
        />
        <Input
          label="Legal Name"
          value={data.legalName}
          onChange={(e) => onChange({ legalName: e.target.value })}
          error={errors.legalName}
          placeholder="Downtown Bakery Private Limited"
        />
        <Input
          label="GSTIN"
          value={data.gstin}
          onChange={(e) => onChange({ gstin: e.target.value })}
          error={errors.gstin}
          placeholder="29ABCDE1234F1Z5"
        />
        <Input
          label="PAN"
          value={data.pan}
          onChange={(e) => onChange({ pan: e.target.value })}
          error={errors.pan}
          placeholder="AAAAA1234X"
        />
        <div className="sm:col-span-2">
          <Textarea
            label="Address"
            value={data.address}
            onChange={(e) => onChange({ address: e.target.value })}
            placeholder="Street\nCity, State Pincode\nCountry"
            rows={3}
          />
        </div>
        <Input
          label="Phone"
          type="tel"
          value={data.phone}
          onChange={(e) => onChange({ phone: e.target.value })}
          placeholder="+1 (212) 555-0101"
        />
        <Input
          label="Email"
          type="email"
          value={data.email}
          onChange={(e) => onChange({ email: e.target.value })}
          placeholder="hello@downtownbakery.com"
        />
        <Input
          label="Website"
          type="url"
          value={data.website}
          onChange={(e) => onChange({ website: e.target.value })}
          placeholder="https://downtownbakery.com"
        />
        <Input
          label="Logo URL"
          value={data.logoUrl}
          onChange={(e) => onChange({ logoUrl: e.target.value })}
          placeholder="https://example.com/logo.png"
        />
      </div>
    </div>
  );
}

function FinancialTab({
  data,
  onChange,
  errors,
}: {
  data: BusinessData;
  onChange: (updates: Partial<BusinessData>) => void;
  errors: Record<string, string>;
}) {
  return (
    <div className="space-y-8">
      <div className="grid gap-6 sm:grid-cols-2">
        <Select
          label="Default Currency"
          value={data.defaultCurrency}
          onChange={(e) => onChange({ defaultCurrency: e.target.value })}
        >
          <option value="INR">INR - Indian Rupee</option>
          <option value="USD">USD - US Dollar</option>
          <option value="EUR">EUR - Euro</option>
        </Select>
        <Select
          label="Financial Year Start"
          value={data.financialYearStart}
          onChange={(e) => onChange({ financialYearStart: e.target.value })}
        >
          {months.map((m) => (
            <option key={m.value} value={m.value}>
              {m.label}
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
          label="Date Format"
          value={data.dateFormat}
          onChange={(e) => onChange({ dateFormat: e.target.value })}
        >
          <option value="DD/MM/YYYY">DD/MM/YYYY</option>
          <option value="MM/DD/YYYY">MM/DD/YYYY</option>
          <option value="YYYY-MM-DD">YYYY-MM-DD</option>
        </Select>
        <Select
          label="Time Format"
          value={data.timeFormat}
          onChange={(e) => onChange({ timeFormat: e.target.value })}
        >
          <option value="12h">12-hour (AM/PM)</option>
          <option value="24h">24-hour</option>
        </Select>
        <Input
          label="Default Tax Rate (%)"
          type="number"
          min={0}
          max={100}
          step={0.01}
          value={data.defaultTaxRate}
          onChange={(e) => onChange({ defaultTaxRate: parseFloat(e.target.value) || 0 })}
          error={errors.defaultTaxRate}
        />
        <Input
          label="Default Discount (%)"
          type="number"
          min={0}
          max={100}
          step={0.01}
          value={data.defaultDiscount}
          onChange={(e) => onChange({ defaultDiscount: parseFloat(e.target.value) || 0 })}
          error={errors.defaultDiscount}
        />
      </div>
    </div>
  );
}

function NotificationsTab({
  data,
  onChange,
}: {
  data: BusinessData;
  onChange: (updates: Partial<BusinessData>) => void;
}) {
  return (
    <div className="space-y-8">
      <div className="divide-y divide-border rounded-xl border">
        <div className="flex items-center justify-between px-4 py-3">
          <div>
            <p className="text-sm font-medium text-foreground">Low Stock Alerts</p>
            <p className="text-xs text-muted-foreground">Get notified when stock runs low</p>
          </div>
          <Toggle checked={data.lowStockAlerts} onChange={(v) => onChange({ lowStockAlerts: v })} />
        </div>
        <div className="flex items-center justify-between px-4 py-3">
          <div>
            <p className="text-sm font-medium text-foreground">Order Confirmation SMS</p>
            <p className="text-xs text-muted-foreground">Send SMS on order confirmation</p>
          </div>
          <Toggle checked={data.orderConfirmationSms} onChange={(v) => onChange({ orderConfirmationSms: v })} />
        </div>
        <div className="flex items-center justify-between px-4 py-3">
          <div>
            <p className="text-sm font-medium text-foreground">Email Notifications</p>
            <p className="text-xs text-muted-foreground">Receive email notifications for key events</p>
          </div>
          <Toggle checked={data.emailNotifications} onChange={(v) => onChange({ emailNotifications: v })} />
        </div>
        <div className="flex items-center justify-between px-4 py-3">
          <div>
            <p className="text-sm font-medium text-foreground">Auto-Reorder</p>
            <p className="text-xs text-muted-foreground">Automatically reorder low stock items</p>
          </div>
          <Toggle checked={data.autoReorder} onChange={(v) => onChange({ autoReorder: v })} />
        </div>
        <div className="flex items-center justify-between px-4 py-3">
          <div>
            <p className="text-sm font-medium text-foreground">Daily Summary</p>
            <p className="text-xs text-muted-foreground">Receive daily business summary report</p>
          </div>
          <Toggle checked={data.dailySummary} onChange={(v) => onChange({ dailySummary: v })} />
        </div>
      </div>
    </div>
  );
}

const tabs = [
  { value: 'general', label: 'General', icon: Building2 },
  { value: 'financial', label: 'Financial', icon: IndianRupee },
  { value: 'notifications', label: 'Notifications', icon: Bell },
];

function BusinessSettingsContent() {
  const [loaded, setLoaded] = useState(false);
  const [data, setData] = useState<BusinessData | null>(null);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const { showToast } = useToast();

  useEffect(() => {
    async function load() {
      try {
        const supabase = createClient();
        const { data: org } = await supabase
          .from('organizations')
          .select('*')
          .eq('id', ORG_ID)
          .single();
        if (org) {
          const settings = (org.settings as Record<string, unknown>) || {};
          setData({
            businessName: org.name || '',
            legalName: org.name || '',
            gstin: org.gst_number || '',
            pan: org.pan_number || '',
            address: org.address || '',
            phone: org.phone || '',
            email: org.email || '',
            website: org.website || '',
            logoUrl: org.logo_url || '',
            defaultCurrency: org.currency || 'INR',
            financialYearStart: org.financial_year_start || 'january',
            timezone: org.timezone || 'Asia/Kolkata',
            dateFormat: org.date_format || 'DD/MM/YYYY',
            timeFormat: org.time_format || '12h',
            defaultTaxRate: org.default_tax_rate || 0,
            defaultDiscount: org.default_discount || 0,
            lowStockAlerts: (settings.lowStockAlerts as boolean) ?? true,
            orderConfirmationSms: (settings.orderConfirmationSms as boolean) ?? true,
            emailNotifications: (settings.emailNotifications as boolean) ?? true,
            autoReorder: (settings.autoReorder as boolean) ?? false,
            dailySummary: (settings.dailySummary as boolean) ?? true,
          });
        }
      } catch {
        showToast('error', 'Failed to load business settings');
      } finally {
        setLoaded(true);
      }
    }
    load();
  }, [showToast]);

  const updateField = useCallback((updates: Partial<BusinessData>) => {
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
    if (!data.businessName.trim()) errs.businessName = 'Business name is required';
    if (!data.legalName.trim()) errs.legalName = 'Legal name is required';
    if (data.defaultTaxRate < 0 || data.defaultTaxRate > 100)
      errs.defaultTaxRate = 'Must be between 0 and 100';
    if (data.defaultDiscount < 0 || data.defaultDiscount > 100)
      errs.defaultDiscount = 'Must be between 0 and 100';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }, [data]);

  const handleSave = useCallback(async () => {
    if (!validate()) return;
    setSaving(true);
    try {
      await updateOrganization(ORG_ID, {
        name: data!.businessName,
        phone: data!.phone,
        email: data!.email,
        website: data!.website,
        address: data!.address,
        logo_url: data!.logoUrl,
        gst_number: data!.gstin,
        pan_number: data!.pan,
        timezone: data!.timezone,
        currency: data!.defaultCurrency,
        date_format: data!.dateFormat,
        time_format: data!.timeFormat,
        financial_year_start: data!.financialYearStart,
        default_tax_rate: data!.defaultTaxRate,
        default_discount: data!.defaultDiscount,
        settings: {
          lowStockAlerts: data!.lowStockAlerts,
          orderConfirmationSms: data!.orderConfirmationSms,
          emailNotifications: data!.emailNotifications,
          autoReorder: data!.autoReorder,
          dailySummary: data!.dailySummary,
        },
      });
      showToast('success', 'Business settings saved successfully!');
    } catch {
      showToast('error', 'Failed to save business settings');
    } finally {
      setSaving(false);
    }
  }, [validate, data, showToast]);

  if (!loaded || !data) {
    return (
      <div className="space-y-6">
        <nav className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <Link href="/" className="transition-colors hover:text-foreground">Dashboard</Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <Link href="/settings" className="transition-colors hover:text-foreground">Settings</Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="text-foreground">Business</span>
        </nav>
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400">
            <Building2 className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Business Settings</h1>
            <p className="text-sm text-muted-foreground">Company info, currency, financial settings</p>
          </div>
        </div>
        <Skeleton />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <nav className="flex items-center gap-1.5 text-sm text-muted-foreground">
        <Link href="/" className="transition-colors hover:text-foreground">Dashboard</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href="/settings" className="transition-colors hover:text-foreground">Settings</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-foreground">Business</span>
      </nav>

      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400">
          <Building2 className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-foreground">Business Settings</h1>
          <p className="text-sm text-muted-foreground">Company info, currency, financial settings</p>
        </div>
      </div>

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
            <TabPanel value="financial">
              <FinancialTab data={data} onChange={updateField} errors={errors} />
            </TabPanel>
            <TabPanel value="notifications">
              <NotificationsTab data={data} onChange={updateField} />
            </TabPanel>

            <div className="mt-8 flex items-center justify-end border-t border-border pt-6">
              <button
                onClick={handleSave}
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground shadow-sm transition-all hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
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
    </div>
  );
}

export default function BusinessSettingsPage() {
  return <BusinessSettingsContent />;
}
