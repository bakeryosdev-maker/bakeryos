'use client';

import { useState, useCallback, useEffect } from 'react';
import {
  Upload,
  Save,
  Loader2,
  Building2,
  Receipt,
  Settings2,
  Wallet,
} from 'lucide-react';
import { cn } from '@bakeryos/ui';
import { Tabs, TabList, Tab, TabPanel } from '@/components/ui/tabs';
import { Input, Select, Textarea } from '@/components/ui/input';
import { Toggle } from '@/components/ui/toggle';
import { useToast } from '@/components/ui/toast';
import { createClient } from '@/lib/supabase/client';
import { updateOrganization } from '@/lib/supabase/actions';

const ORG_ID = 'e78d52bb-7fe8-4a1d-be34-d4a11cc3428f';

interface OrganizationData {
  name: string;
  businessName: string;
  slug: string;
  logo: string | null;
  phone: string;
  email: string;
  website: string;
  address: string;
  gstNumber: string;
  panNumber: string;
  timezone: string;
  currency: string;
  dateFormat: string;
  timeFormat: string;
  financialYearStart: string;
  financialYearEnd: string;
  defaultTaxRate: number;
  defaultDiscount: number;
  invoicePrefix: string;
  receiptFooter: string;
  autoLowStockAlerts: boolean;
  enableLoyaltyProgram: boolean;
  orderConfirmationSms: boolean;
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
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-10 w-24 rounded-t bg-muted" />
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
  data: OrganizationData;
  onChange: (updates: Partial<OrganizationData>) => void;
  errors: Record<string, string>;
}) {
  const [logoPreview, setLogoPreview] = useState<string | null>(data.logo);
  const [isDragOver, setIsDragOver] = useState(false);

  const handleLogoChange = useCallback(
    (file: File) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        setLogoPreview(result);
        onChange({ logo: result });
      };
      reader.readAsDataURL(file);
    },
    [onChange],
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragOver(false);
      const file = e.dataTransfer.files[0];
      if (file && file.type.startsWith('image/')) {
        handleLogoChange(file);
      }
    },
    [handleLogoChange],
  );

  const handleFilePick = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleLogoChange(file);
    },
    [handleLogoChange],
  );

  const generateSlug = useCallback((name: string) => {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
  }, []);

  return (
    <div className="space-y-8">
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <p className="mb-4 text-sm font-medium text-foreground">Logo</p>
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragOver(true);
            }}
            onDragLeave={() => setIsDragOver(false)}
            onDrop={handleDrop}
            onClick={() => document.getElementById('logo-upload')?.click()}
            className={cn(
              'flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-8 transition-colors',
              isDragOver
                ? 'border-primary bg-primary/5'
                : 'border-border hover:border-muted-foreground/50',
            )}
          >
            {logoPreview ? (
              <div className="relative">
                <img
                  src={logoPreview}
                  alt="Logo preview"
                  className="max-h-32 rounded-lg object-contain"
                />
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLogoPreview(null);
                    onChange({ logo: null });
                  }}
                  className="absolute -right-2 -top-2 rounded-full bg-destructive p-1 text-destructive-foreground shadow-sm"
                >
                  <span className="sr-only">Remove logo</span>
                  <svg
                    className="h-3 w-3"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>
            ) : (
              <>
                <Upload className="mb-2 h-8 w-8 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">
                  <span className="font-medium text-primary">Click to upload</span> or drag and
                  drop
                </p>
                <p className="text-xs text-muted-foreground">PNG, JPG or SVG (max 2MB)</p>
              </>
            )}
            <input
              id="logo-upload"
              type="file"
              accept="image/png,image/jpeg,image/svg+xml"
              onChange={handleFilePick}
              className="hidden"
            />
          </div>
        </div>

        <Input
          label="Organization Name"
          value={data.name}
          onChange={(e) => {
            const val = e.target.value;
            onChange({ name: val, slug: generateSlug(val) });
          }}
          error={errors.name}
          placeholder="BakeryOS"
        />
        <Input
          label="Slug"
          value={data.slug}
          onChange={(e) => onChange({ slug: e.target.value })}
          error={errors.slug}
          placeholder="bakeryos"
        />
        <Input
          label="Business Name"
          value={data.businessName}
          onChange={(e) => onChange({ businessName: e.target.value })}
          error={errors.businessName}
          placeholder="BakeryOS Private Limited"
        />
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
          placeholder="hello@bakeryos.com"
        />
        <Input
          label="Website"
          type="url"
          value={data.website}
          onChange={(e) => onChange({ website: e.target.value })}
          placeholder="https://bakeryos.com"
        />
        <div className="sm:col-span-2">
          <Textarea
            label="Address"
            value={data.address}
            onChange={(e) => onChange({ address: e.target.value })}
            placeholder="Enter your business address"
            rows={3}
          />
        </div>
      </div>
    </div>
  );
}

function BusinessDetailsTab({
  data,
  onChange,
  errors,
}: {
  data: OrganizationData;
  onChange: (updates: Partial<OrganizationData>) => void;
  errors: Record<string, string>;
}) {
  return (
    <div className="space-y-8">
      <div className="grid gap-6 sm:grid-cols-2">
        <Input
          label="GST Number"
          value={data.gstNumber}
          onChange={(e) => onChange({ gstNumber: e.target.value })}
          error={errors.gstNumber}
          placeholder="XXAAAAAXXXXXZX"
        />
        <p className="-mt-4 text-xs text-muted-foreground sm:col-span-2">
          Format: 2-digit state code + 10 alphanumeric + 3-digit serial + 1 check digit
        </p>
        <Input
          label="PAN Number"
          value={data.panNumber}
          onChange={(e) => onChange({ panNumber: e.target.value })}
          error={errors.panNumber}
          placeholder="AAAAAXXXXX"
        />
        <p className="-mt-4 text-xs text-muted-foreground sm:col-span-2">
          Format: 5 letters + 4 numbers + 1 letter
        </p>
        <Select label="Timezone" value={data.timezone} onChange={(e) => onChange({ timezone: e.target.value })}>
          {timezones.map((tz) => (
            <option key={tz} value={tz}>
              {tz}
            </option>
          ))}
        </Select>
        <Select label="Currency" value={data.currency} onChange={(e) => onChange({ currency: e.target.value })}>
          <option value="INR">INR - Indian Rupee</option>
          <option value="USD">USD - US Dollar</option>
          <option value="EUR">EUR - Euro</option>
          <option value="GBP">GBP - British Pound</option>
        </Select>
        <Select label="Date Format" value={data.dateFormat} onChange={(e) => onChange({ dateFormat: e.target.value })}>
          <option value="DD/MM/YYYY">DD/MM/YYYY</option>
          <option value="MM/DD/YYYY">MM/DD/YYYY</option>
          <option value="YYYY-MM-DD">YYYY-MM-DD</option>
        </Select>
        <Select label="Time Format" value={data.timeFormat} onChange={(e) => onChange({ timeFormat: e.target.value })}>
          <option value="12h">12-hour (AM/PM)</option>
          <option value="24h">24-hour</option>
        </Select>
      </div>
    </div>
  );
}

function FinancialTab({
  data,
  onChange,
  errors,
}: {
  data: OrganizationData;
  onChange: (updates: Partial<OrganizationData>) => void;
  errors: Record<string, string>;
}) {
  return (
    <div className="space-y-8">
      <div className="grid gap-6 sm:grid-cols-2">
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
          label="Financial Year End"
          value={data.financialYearEnd}
          onChange={(e) => onChange({ financialYearEnd: e.target.value })}
        >
          {months.map((m) => (
            <option key={m.value} value={m.value}>
              {m.label}
            </option>
          ))}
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

function SettingsTab({
  data,
  onChange,
}: {
  data: OrganizationData;
  onChange: (updates: Partial<OrganizationData>) => void;
}) {
  return (
    <div className="space-y-8">
      <div className="grid gap-6 sm:grid-cols-2">
        <Input
          label="Invoice Prefix"
          value={data.invoicePrefix}
          onChange={(e) => onChange({ invoicePrefix: e.target.value })}
          placeholder="INV-"
        />
        <div className="sm:col-span-2">
          <Textarea
            label="Receipt Footer"
            value={data.receiptFooter}
            onChange={(e) => onChange({ receiptFooter: e.target.value })}
            placeholder="Thank you for your business!"
            rows={3}
          />
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-sm font-semibold text-foreground">Preferences</h3>
        <div className="divide-y divide-border rounded-xl border">
          <div className="flex items-center justify-between px-4 py-3">
            <div>
              <p className="text-sm font-medium text-foreground">Auto Low Stock Alerts</p>
              <p className="text-xs text-muted-foreground">Get notified when stock runs low</p>
            </div>
            <Toggle checked={data.autoLowStockAlerts} onChange={(v) => onChange({ autoLowStockAlerts: v })} />
          </div>
          <div className="flex items-center justify-between px-4 py-3">
            <div>
              <p className="text-sm font-medium text-foreground">Enable Loyalty Program</p>
              <p className="text-xs text-muted-foreground">Reward customers with points</p>
            </div>
            <Toggle checked={data.enableLoyaltyProgram} onChange={(v) => onChange({ enableLoyaltyProgram: v })} />
          </div>
          <div className="flex items-center justify-between px-4 py-3">
            <div>
              <p className="text-sm font-medium text-foreground">Order Confirmation SMS</p>
              <p className="text-xs text-muted-foreground">Send SMS on order confirmation</p>
            </div>
            <Toggle checked={data.orderConfirmationSms} onChange={(v) => onChange({ orderConfirmationSms: v })} />
          </div>
        </div>
      </div>
    </div>
  );
}

const tabs = [
  { value: 'general', label: 'General', icon: Building2 },
  { value: 'business', label: 'Business Details', icon: Receipt },
  { value: 'financial', label: 'Financial', icon: Wallet },
  { value: 'settings', label: 'Settings', icon: Settings2 },
];

function OrganizationSettings() {
  const [data, setData] = useState<OrganizationData | null>(null);
  const [loading, setLoading] = useState(true);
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
            name: org.name || '',
            businessName: org.name || '',
            slug: org.slug || '',
            logo: org.logo_url || null,
            phone: org.phone || '',
            email: org.email || '',
            website: org.website || '',
            address: org.address || '',
            gstNumber: org.gst_number || '',
            panNumber: org.pan_number || '',
            timezone: org.timezone || 'Asia/Kolkata',
            currency: org.currency || 'INR',
            dateFormat: org.date_format || 'DD/MM/YYYY',
            timeFormat: org.time_format || '12h',
            financialYearStart: org.financial_year_start || 'january',
            financialYearEnd: org.financial_year_end || 'december',
            defaultTaxRate: org.default_tax_rate || 0,
            defaultDiscount: org.default_discount || 0,
            invoicePrefix: (settings.invoicePrefix as string) || 'INV-',
            receiptFooter: (settings.receiptFooter as string) || '',
            autoLowStockAlerts: (settings.autoLowStockAlerts as boolean) ?? true,
            enableLoyaltyProgram: (settings.enableLoyaltyProgram as boolean) ?? false,
            orderConfirmationSms: (settings.orderConfirmationSms as boolean) ?? true,
          });
        }
      } catch {
        showToast('error', 'Failed to load organization settings');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [showToast]);

  const updateField = useCallback((updates: Partial<OrganizationData>) => {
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
    if (!data.name.trim()) errs.name = 'Organization name is required';
    if (!data.slug.trim()) errs.slug = 'Slug is required';
    if (!data.businessName.trim()) errs.businessName = 'Business name is required';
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
        name: data!.name,
        slug: data!.slug,
        logo_url: data!.logo,
        phone: data!.phone,
        email: data!.email,
        website: data!.website,
        address: data!.address,
        gst_number: data!.gstNumber,
        pan_number: data!.panNumber,
        timezone: data!.timezone,
        currency: data!.currency,
        date_format: data!.dateFormat,
        time_format: data!.timeFormat,
        financial_year_start: data!.financialYearStart,
        financial_year_end: data!.financialYearEnd,
        default_tax_rate: data!.defaultTaxRate,
        default_discount: data!.defaultDiscount,
        settings: {
          invoicePrefix: data!.invoicePrefix,
          receiptFooter: data!.receiptFooter,
          autoLowStockAlerts: data!.autoLowStockAlerts,
          enableLoyaltyProgram: data!.enableLoyaltyProgram,
          orderConfirmationSms: data!.orderConfirmationSms,
        },
      });
      showToast('success', 'Organization settings saved successfully!');
    } catch {
      showToast('error', 'Failed to save organization settings');
    } finally {
      setSaving(false);
    }
  }, [validate, data, showToast]);

  if (loading) {
    return <Skeleton />;
  }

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
          <TabPanel value="business">
            <BusinessDetailsTab data={data} onChange={updateField} errors={errors} />
          </TabPanel>
          <TabPanel value="financial">
            <FinancialTab data={data} onChange={updateField} errors={errors} />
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
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>
      </Tabs>
    </div>
  );
}

export default function OrganizationPage() {
  return <OrganizationSettings />;
}
