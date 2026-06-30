'use client';

import { useState, useCallback, useEffect } from 'react';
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
import { useToast } from '@/components/ui/toast';
import { createClient } from '@/lib/supabase/client';
import { createEmployee } from '@/lib/supabase/actions';

interface NewEmployeeData {
  email: string;
  fullName: string;
  role: string;
  primaryStore: string;
  additionalStores: string[];
  jobTitle: string;
  phone: string;
  dateOfBirth: string;
  address: string;
  emergencyContact: string;
  emergencyPhone: string;
  hireDate: string;
  hourlyRate: string;
  salary: string;
  notes: string;
}

const roles = ['admin', 'manager', 'staff'];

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
  allStores,
}: {
  data: NewEmployeeData;
  onChange: (updates: Partial<NewEmployeeData>) => void;
  errors: Record<string, string>;
  allStores: { id: string; name: string }[];
}) {
  const toggleAdditionalStore = (storeId: string) => {
    const stores = data.additionalStores.includes(storeId)
      ? data.additionalStores.filter((s) => s !== storeId)
      : [...data.additionalStores, storeId];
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
              {r.charAt(0).toUpperCase() + r.slice(1)}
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
          {allStores.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </Select>
        <div className="sm:col-span-2">
          <p className="mb-1.5 text-sm font-medium text-foreground">
            Additional Stores
          </p>
          <div className="grid gap-2 sm:grid-cols-2">
            {allStores.filter((s) => s.id !== data.primaryStore).map((store) => (
              <label
                key={store.id}
                className={cn(
                  'flex cursor-pointer items-center gap-3 rounded-lg border px-4 py-3 text-sm transition-colors',
                  data.additionalStores.includes(store.id)
                    ? 'border-primary bg-primary/5'
                    : 'border-border hover:border-muted-foreground/50',
                )}
              >
                <div
                  className={cn(
                    'flex h-5 w-5 items-center justify-center rounded border transition-colors',
                    data.additionalStores.includes(store.id)
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-input',
                  )}
                >
                  {data.additionalStores.includes(store.id) && (
                    <Check className="h-3 w-3" />
                  )}
                </div>
                <span className="text-foreground">{store.name}</span>
                <input
                  type="checkbox"
                  checked={data.additionalStores.includes(store.id)}
                  onChange={() => toggleAdditionalStore(store.id)}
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
    phone: '',
    dateOfBirth: '',
    address: '',
    emergencyContact: '',
    emergencyPhone: '',
    hireDate: '',
    hourlyRate: '',
    salary: '',
    notes: '',
  });
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const { showToast } = useToast();
  const [allStores, setAllStores] = useState<{ id: string; name: string }[]>([]);

  useEffect(() => {
    async function loadStores() {
      const supabase = createClient();
      const { data: storesData } = await supabase
        .from('stores')
        .select('id, name')
        .is('deleted_at', null)
        .order('name');
      if (storesData) {
        setAllStores(storesData);
      }
    }
    loadStores();
  }, []);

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

  const handleSave = useCallback(async () => {
    if (!validate()) return;
    setSaving(true);
    try {
      await createEmployee({
        email: data.email,
        full_name: data.fullName,
        role: data.role,
        job_title: data.jobTitle || undefined,
        hire_date: data.hireDate || undefined,
        hourly_rate: data.hourlyRate ? parseFloat(data.hourlyRate) : undefined,
        salary: data.salary ? parseFloat(data.salary) : undefined,
        notes: data.notes || undefined,
        phone: data.phone || undefined,
        date_of_birth: data.dateOfBirth || undefined,
        address: data.address || undefined,
        emergency_contact: data.emergencyContact || undefined,
        emergency_phone: data.emergencyPhone || undefined,
        primary_store_id: data.primaryStore || undefined,
        additional_store_ids: data.additionalStores.length > 0 ? data.additionalStores : undefined,
      });
      showToast('success', 'Employee created successfully!');
      router.push('/employees');
    } catch (err) {
      showToast('error', `Failed to create: ${err instanceof Error ? err.message : 'Unknown error'}`);
    } finally {
      setSaving(false);
    }
  }, [data, validate, showToast, router]);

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
            <AccountTab data={data} onChange={updateField} errors={errors} allStores={allStores} />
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
