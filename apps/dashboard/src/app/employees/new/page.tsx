'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
  Save,
  Loader2,
  User,
  UserCircle,
  Briefcase,
  Check,
} from 'lucide-react';
import { cn } from '@bakeryos/ui';
import { Tabs, TabList, Tab, TabPanel } from '@/components/ui/tabs';
import { Input, Select, Textarea } from '@/components/ui/input';
import { Toggle } from '@/components/ui/toggle';
import { useToast } from '@/components/ui/toast';

interface NewEmployeeData {
  email: string;
  fullName: string;
  role: string;
  primaryStore: string;
  additionalStores: string[];
  jobTitle: string;
  sendInvitation: boolean;
  phone: string;
  dateOfBirth: string;
  address: string;
  emergencyContact: string;
  emergencyPhone: string;
  employeeCode: string;
  hireDate: string;
  hourlyRate: string;
  salary: string;
  notes: string;
}

const roles = ['Admin', 'Manager', 'Staff'];

const stores = [
  { value: 'downtown-bakery', label: 'Downtown Bakery' },
  { value: 'westside-wh', label: 'Westside Warehouse' },
  { value: 'airport-kiosk', label: 'Airport Kiosk' },
  { value: 'central-cafe', label: 'Central Cafe' },
  { value: 'east-side-bakery', label: 'East Side Bakery' },
  { value: 'mall-outlet', label: 'Mall Outlet' },
];

const tabs = [
  { value: 'account', label: 'Account', icon: User },
  { value: 'personal', label: 'Personal', icon: UserCircle },
  { value: 'employment', label: 'Employment', icon: Briefcase },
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

function AccountTab({
  data,
  onChange,
  errors,
}: {
  data: NewEmployeeData;
  onChange: (updates: Partial<NewEmployeeData>) => void;
  errors: Record<string, string>;
}) {
  const toggleAdditionalStore = (storeValue: string) => {
    const stores = data.additionalStores.includes(storeValue)
      ? data.additionalStores.filter((s) => s !== storeValue)
      : [...data.additionalStores, storeValue];
    onChange({ additionalStores: stores });
  };

  return (
    <div className="space-y-8">
      <div className="grid gap-6 sm:grid-cols-2">
        <Input
          label="Email"
          type="email"
          value={data.email}
          onChange={(e) => onChange({ email: e.target.value })}
          error={errors.email}
          placeholder="employee@bakeryos.com"
        />
        <Input
          label="Full Name"
          value={data.fullName}
          onChange={(e) => onChange({ fullName: e.target.value })}
          error={errors.fullName}
          placeholder="John Doe"
        />
        <Select
          label="Role"
          value={data.role}
          onChange={(e) => onChange({ role: e.target.value })}
          error={errors.role}
        >
          <option value="">Select role</option>
          {roles.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </Select>
        <Select
          label="Primary Store"
          value={data.primaryStore}
          onChange={(e) => onChange({ primaryStore: e.target.value })}
          error={errors.primaryStore}
        >
          <option value="">Select store</option>
          {stores.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </Select>
        <div className="sm:col-span-2">
          <p className="mb-1.5 text-sm font-medium text-foreground">
            Additional Stores
          </p>
          <div className="grid gap-2 sm:grid-cols-2">
            {stores.filter((s) => s.value !== data.primaryStore).map((store) => (
              <label
                key={store.value}
                className={cn(
                  'flex cursor-pointer items-center gap-3 rounded-lg border px-4 py-3 text-sm transition-colors',
                  data.additionalStores.includes(store.value)
                    ? 'border-primary bg-primary/5'
                    : 'border-border hover:border-muted-foreground/50',
                )}
              >
                <div
                  className={cn(
                    'flex h-5 w-5 items-center justify-center rounded border transition-colors',
                    data.additionalStores.includes(store.value)
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-input',
                  )}
                >
                  {data.additionalStores.includes(store.value) && (
                    <Check className="h-3 w-3" />
                  )}
                </div>
                <span className="text-foreground">{store.label}</span>
                <input
                  type="checkbox"
                  checked={data.additionalStores.includes(store.value)}
                  onChange={() => toggleAdditionalStore(store.value)}
                  className="sr-only"
                />
              </label>
            ))}
          </div>
        </div>
        <Input
          label="Job Title"
          value={data.jobTitle}
          onChange={(e) => onChange({ jobTitle: e.target.value })}
          placeholder="Baker / Cashier / Manager"
        />
        <div className="flex items-center rounded-lg border border-border p-4">
          <Toggle
            checked={data.sendInvitation}
            onChange={(v) => onChange({ sendInvitation: v })}
            label="Send Invitation"
          />
        </div>
      </div>
    </div>
  );
}

function PersonalTab({
  data,
  onChange,
}: {
  data: NewEmployeeData;
  onChange: (updates: Partial<NewEmployeeData>) => void;
}) {
  return (
    <div className="space-y-8">
      <div className="grid gap-6 sm:grid-cols-2">
        <Input
          label="Phone"
          type="tel"
          value={data.phone}
          onChange={(e) => onChange({ phone: e.target.value })}
          placeholder="+1 (555) 123-4567"
        />
        <Input
          label="Date of Birth"
          type="date"
          value={data.dateOfBirth}
          onChange={(e) => onChange({ dateOfBirth: e.target.value })}
        />
        <div className="sm:col-span-2">
          <Textarea
            label="Address"
            value={data.address}
            onChange={(e) => onChange({ address: e.target.value })}
            placeholder="123 Baker Street, New York, NY 10001"
            rows={3}
          />
        </div>
        <Input
          label="Emergency Contact"
          value={data.emergencyContact}
          onChange={(e) => onChange({ emergencyContact: e.target.value })}
          placeholder="Full name"
        />
        <Input
          label="Emergency Phone"
          type="tel"
          value={data.emergencyPhone}
          onChange={(e) => onChange({ emergencyPhone: e.target.value })}
          placeholder="+1 (555) 987-6543"
        />
      </div>
    </div>
  );
}

function EmploymentTab({
  data,
  onChange,
}: {
  data: NewEmployeeData;
  onChange: (updates: Partial<NewEmployeeData>) => void;
}) {
  return (
    <div className="space-y-8">
      <div className="grid gap-6 sm:grid-cols-2">
        <Input
          label="Employee Code"
          value={data.employeeCode}
          disabled
        />
        <Input
          label="Hire Date"
          type="date"
          value={data.hireDate}
          onChange={(e) => onChange({ hireDate: e.target.value })}
        />
        <Input
          label="Hourly Rate"
          type="number"
          min={0}
          step={0.01}
          value={data.hourlyRate}
          onChange={(e) => onChange({ hourlyRate: e.target.value })}
          placeholder="25.00"
        />
        <Input
          label="Salary"
          type="number"
          min={0}
          step={0.01}
          value={data.salary}
          onChange={(e) => onChange({ salary: e.target.value })}
          placeholder="52000.00"
        />
        <div className="sm:col-span-2">
          <Textarea
            label="Notes"
            value={data.notes}
            onChange={(e) => onChange({ notes: e.target.value })}
            placeholder="Additional notes about this employee..."
            rows={3}
          />
        </div>
      </div>
    </div>
  );
}

function NewEmployeeForm() {
  const router = useRouter();
  const [data, setData] = useState<NewEmployeeData>({
    email: '',
    fullName: '',
    role: '',
    primaryStore: '',
    additionalStores: [],
    jobTitle: '',
    sendInvitation: true,
    phone: '',
    dateOfBirth: '',
    address: '',
    emergencyContact: '',
    emergencyPhone: '',
    employeeCode: 'EMP-009',
    hireDate: '',
    hourlyRate: '',
    salary: '',
    notes: '',
  });
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const { showToast } = useToast();

  const updateField = useCallback((updates: Partial<NewEmployeeData>) => {
    setData((prev) => ({ ...prev, ...updates }));
    setErrors((prev) => {
      const next = { ...prev };
      Object.keys(updates).forEach((key) => delete next[key]);
      return next;
    });
  }, []);

  const validate = useCallback((): boolean => {
    const errs: Record<string, string> = {};
    if (!data.email.trim()) errs.email = 'Email is required';
    if (!data.role) errs.role = 'Role is required';
    if (!data.primaryStore) errs.primaryStore = 'Primary store is required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }, [data]);

  const handleSave = useCallback(() => {
    if (!validate()) return;
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      showToast('success', 'Employee created successfully!');
      router.push('/employees');
    }, 1000);
  }, [validate, showToast, router]);

  return (
    <div className="rounded-xl border bg-card shadow-sm">
      <Tabs defaultValue="account">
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
          <TabPanel value="account">
            <AccountTab data={data} onChange={updateField} errors={errors} />
          </TabPanel>
          <TabPanel value="personal">
            <PersonalTab data={data} onChange={updateField} />
          </TabPanel>
          <TabPanel value="employment">
            <EmploymentTab data={data} onChange={updateField} />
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
              {saving ? 'Saving...' : 'Save Employee'}
            </button>
          </div>
        </div>
      </Tabs>
    </div>
  );
}

export default function NewEmployeePage() {
  return <NewEmployeeForm />;
}
