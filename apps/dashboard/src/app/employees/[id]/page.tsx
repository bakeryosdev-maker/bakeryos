'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
  Save,
  Loader2,
  User,
  Briefcase,
  Shield,
  Clock,
  Timer,
  ChevronLeft,
  Camera,
  KeyRound,
  Mail,
  Circle,
} from 'lucide-react';
import Link from 'next/link';
import { cn } from '@bakeryos/ui';
import { Tabs, TabList, Tab, TabPanel } from '@/components/ui/tabs';
import { Input, Select, Textarea } from '@/components/ui/input';
import { Toggle } from '@/components/ui/toggle';
import { useToast } from '@/components/ui/toast';
import { createClient } from '@/lib/supabase/client';
import { updateEmployee, updateEmployeeStores, updateEmployeeShifts } from '@/lib/supabase/actions';

interface DayHours {
  open: string;
  close: string;
  closed: boolean;
}

type WeekHours = Record<string, DayHours>;

interface TimeEntry {
  id: string;
  clock_in: string;
  clock_out: string | null;
  notes: string | null;
}

interface EmployeeData {
  id: string;
  employee_code: string;
  full_name: string;
  email: string;
  phone: string;
  date_of_birth: string;
  address: string;
  role: string;
  job_title: string;
  hire_date: string;
  is_active: boolean;
  hourly_rate: number;
  salary: number;
  notes: string;
  last_login_at: string;
  invitation_status: string;
  emergency_contact: string;
  emergency_phone: string;
  primary_store_id: string;
  additional_store_ids: string[];
  stores: { store_id: string; is_primary: boolean }[];
  shifts: { day_of_week: string; start_time: string; end_time: string; is_recurring: boolean }[];
  time_entries: TimeEntry[];
}

const roles = ['admin', 'manager', 'staff'];

const dayNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const statusColors: Record<string, string> = {
  active: 'bg-green-500',
  pending: 'bg-yellow-500',
  invited: 'bg-blue-500',
  suspended: 'bg-red-500',
};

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

function hoursFromShifts(shifts: EmployeeData['shifts']): WeekHours {
  const hours = buildDefaultHours();
  for (const shift of shifts) {
    if (dayNames.includes(shift.day_of_week)) {
      hours[shift.day_of_week] = {
        open: shift.start_time?.substring(0, 5) ?? '08:00',
        close: shift.end_time?.substring(0, 5) ?? '20:00',
        closed: false,
      };
    }
  }
  return hours;
}

async function fetchEmployee(id: string): Promise<EmployeeData | null> {
  const supabase = createClient();
  const { data: emp, error: empError } = await supabase
    .from('employees')
    .select('*, stores:employee_stores(store_id, is_primary), shifts:employee_shifts(*), time_entries:employee_time_entries(*)')
    .eq('id', id)
    .is('deleted_at', null)
    .single();

  if (empError || !emp) return null;

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name')
    .eq('id', id)
    .single();

  const stores = emp.stores ?? [];
  const primaryStore = stores.find((s: { is_primary: boolean }) => s.is_primary);
  const additionalStores = stores.filter((s: { is_primary: boolean }) => !s.is_primary).map((s: { store_id: string }) => s.store_id);

  return {
    id: emp.id,
    employee_code: emp.employee_code ?? '',
    full_name: profile?.full_name ?? emp.email ?? '',
    email: emp.email ?? '',
    phone: emp.phone ?? '',
    date_of_birth: emp.date_of_birth ?? '',
    address: emp.address ?? '',
    role: emp.role ?? 'staff',
    job_title: emp.job_title ?? '',
    hire_date: emp.hire_date ?? '',
    is_active: emp.is_active ?? true,
    hourly_rate: emp.hourly_rate ?? 0,
    salary: emp.salary ?? 0,
    notes: emp.notes ?? '',
    last_login_at: emp.last_login_at ?? '',
    invitation_status: emp.invitation_status ?? 'pending',
    emergency_contact: emp.emergency_contact ?? '',
    emergency_phone: emp.emergency_phone ?? '',
    primary_store_id: primaryStore?.store_id ?? '',
    additional_store_ids: additionalStores,
    stores: stores,
    shifts: emp.shifts ?? [],
    time_entries: emp.time_entries ?? [],
  };
}

const tabs = [
  { value: 'profile', label: 'Profile', icon: User },
  { value: 'employment', label: 'Employment', icon: Briefcase },
  { value: 'security', label: 'Security', icon: Shield },
  { value: 'shifts', label: 'Shifts', icon: Clock },
  { value: 'time', label: 'Time', icon: Timer },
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

function ProfileTab({
  data,
  onChange,
}: {
  data: EmployeeData;
  onChange: (updates: Partial<EmployeeData>) => void;
}) {
  return (
    <div className="space-y-8">
      <div className="flex items-center gap-6">
        <div className="relative flex h-20 w-20 items-center justify-center rounded-full bg-primary/10">
          <span className="text-2xl font-bold text-primary">
            {data.full_name.split(' ').map((n) => n[0]).join('')}
          </span>
          <button
            type="button"
            onClick={() => alert('Avatar upload coming soon')}
            className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
          >
            <Camera className="h-3.5 w-3.5" />
          </button>
        </div>
        <div>
          <p className="text-lg font-semibold text-foreground">{data.full_name}</p>
          <p className="text-sm text-muted-foreground">{data.employee_code}</p>
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <Input
          label="Employee Code"
          value={data.employee_code}
          disabled
        />
        <Input
          label="Full Name"
          value={data.full_name}
          onChange={(e) => onChange({ full_name: e.target.value })}
        />
        <Input
          label="Email"
          type="email"
          value={data.email}
          disabled
        />
        <Input
          label="Phone"
          type="tel"
          value={data.phone}
          onChange={(e) => onChange({ phone: e.target.value })}
        />
        <Input
          label="Date of Birth"
          type="date"
          value={data.date_of_birth}
          onChange={(e) => onChange({ date_of_birth: e.target.value })}
        />
        <div className="sm:col-span-2">
          <Textarea
            label="Address"
            value={data.address}
            onChange={(e) => onChange({ address: e.target.value })}
            rows={3}
          />
        </div>
      </div>
    </div>
  );
}

function EmploymentTab({
  data,
  onChange,
  allStores,
}: {
  data: EmployeeData;
  onChange: (updates: Partial<EmployeeData>) => void;
  allStores: { id: string; name: string }[];
}) {
  const toggleAdditionalStore = (storeId: string) => {
    const current = data.additional_store_ids.includes(storeId)
      ? data.additional_store_ids.filter((s) => s !== storeId)
      : [...data.additional_store_ids, storeId];
    onChange({ additional_store_ids: current });
  };

  return (
    <div className="space-y-8">
      <div className="grid gap-6 sm:grid-cols-2">
        <Select
          label="Role"
          value={data.role}
          onChange={(e) => onChange({ role: e.target.value })}
        >
          {roles.map((r) => (
            <option key={r} value={r}>
              {r.charAt(0).toUpperCase() + r.slice(1)}
            </option>
          ))}
        </Select>
        <Select
          label="Primary Store"
          value={data.primary_store_id}
          onChange={(e) => onChange({ primary_store_id: e.target.value })}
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
            {allStores.filter((s) => s.id !== data.primary_store_id).map((store) => (
              <label
                key={store.id}
                className={cn(
                  'flex cursor-pointer items-center gap-3 rounded-lg border px-4 py-3 text-sm transition-colors',
                  data.additional_store_ids.includes(store.id)
                    ? 'border-primary bg-primary/5'
                    : 'border-border hover:border-muted-foreground/50',
                )}
              >
                <div
                  className={cn(
                    'flex h-5 w-5 items-center justify-center rounded border transition-colors',
                    data.additional_store_ids.includes(store.id)
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-input',
                  )}
                >
                  {data.additional_store_ids.includes(store.id) && (
                    <span className="text-xs">&#10003;</span>
                  )}
                </div>
                <span className="text-foreground">{store.name}</span>
                <input
                  type="checkbox"
                  checked={data.additional_store_ids.includes(store.id)}
                  onChange={() => toggleAdditionalStore(store.id)}
                  className="sr-only"
                />
              </label>
            ))}
          </div>
        </div>
        <Input
          label="Job Title"
          value={data.job_title}
          onChange={(e) => onChange({ job_title: e.target.value })}
        />
        <Input
          label="Hire Date"
          type="date"
          value={data.hire_date}
          onChange={(e) => onChange({ hire_date: e.target.value })}
        />
        <div className="flex items-center rounded-lg border border-border p-4">
          <Toggle
            checked={data.is_active}
            onChange={(v) => onChange({ is_active: v })}
            label="Active Employee"
          />
        </div>
        <Input
          label="Hourly Rate"
          type="number"
          min={0}
          step={0.01}
          value={data.hourly_rate}
          onChange={(e) => onChange({ hourly_rate: parseFloat(e.target.value) || 0 })}
        />
        <Input
          label="Salary"
          type="number"
          min={0}
          step={0.01}
          value={data.salary}
          onChange={(e) => onChange({ salary: parseFloat(e.target.value) || 0 })}
        />
        <div className="sm:col-span-2">
          <Textarea
            label="Notes"
            value={data.notes}
            onChange={(e) => onChange({ notes: e.target.value })}
            rows={3}
          />
        </div>
      </div>
    </div>
  );
}

function SecurityTab({ data }: { data: EmployeeData }) {
  return (
    <div className="space-y-8">
      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <p className="mb-1.5 text-sm font-medium text-foreground">
            Last Login
          </p>
          <p className="rounded-lg border border-input bg-background px-3 py-2.5 text-sm text-muted-foreground">
            {data.last_login_at || 'Never'}
          </p>
        </div>
        <div>
          <p className="mb-1.5 text-sm font-medium text-foreground">
            Invitation Status
          </p>
          <div className="flex items-center gap-2 rounded-lg border border-input bg-background px-3 py-2.5">
            <span
              className={cn(
                'h-2 w-2 rounded-full',
                statusColors[data.invitation_status] ?? 'bg-gray-500',
              )}
            />
            <span className="text-sm text-foreground">
              {data.invitation_status ? data.invitation_status.charAt(0).toUpperCase() + data.invitation_status.slice(1) : 'Unknown'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

function ShiftsTab({
  data,
  onChange,
}: {
  data: EmployeeData;
  onChange: (updates: Partial<EmployeeData>) => void;
}) {
  const hours = hoursFromShifts(data.shifts);

  const updateDay = (day: string, updates: Partial<DayHours>) => {
    const newHours = { ...hours, [day]: { ...hours[day], ...updates } };
    const shifts = dayNames.map((d) => ({
      day_of_week: d,
      start_time: newHours[d].open + ':00',
      end_time: newHours[d].close + ':00',
      is_recurring: true,
    }));
    onChange({ shifts });
  };

  const applyToWeekdays = () => {
    const template = hours['Monday'];
    const newHours = { ...hours };
    ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].forEach((day) => {
      newHours[day] = { ...template };
    });
    const shifts = dayNames.map((d) => ({
      day_of_week: d,
      start_time: newHours[d].open + ':00',
      end_time: newHours[d].close + ':00',
      is_recurring: true,
    }));
    onChange({ shifts });
  };

  const applyToWeekends = () => {
    const template = hours['Saturday'];
    const newHours = { ...hours };
    hours['Saturday'] = { ...template };
    hours['Sunday'] = { ...template };
    const shifts = dayNames.map((d) => ({
      day_of_week: d,
      start_time: newHours[d].open + ':00',
      end_time: newHours[d].close + ':00',
      is_recurring: true,
    }));
    onChange({ shifts });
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
          const dayData = hours[day];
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

function TimeTab({ data }: { data: EmployeeData }) {
  const formatDuration = (clockIn: string, clockOut: string | null) => {
    if (!clockOut) return 'In progress';
    const start = new Date(clockIn);
    const end = new Date(clockOut);
    const diffMs = end.getTime() - start.getTime();
    const hours = Math.floor(diffMs / (1000 * 60 * 60));
    const mins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${mins}m`;
  };

  const entries = data.time_entries ?? [];

  return (
    <div className="space-y-8">
      <div className="overflow-x-auto rounded-xl border bg-card">
        <table className="min-w-full divide-y divide-border">
          <thead>
            <tr className="bg-muted/50">
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Date
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Clock In
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Clock Out
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Duration
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {entries.map((entry) => (
              <tr key={entry.id} className="transition-colors hover:bg-muted/30">
                <td className="whitespace-nowrap px-4 py-3 text-sm text-foreground">
                  {entry.clock_in ? new Date(entry.clock_in).toLocaleDateString() : '—'}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-sm text-muted-foreground">
                  {entry.clock_in ? new Date(entry.clock_in).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—'}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-sm text-muted-foreground">
                  {entry.clock_out ? new Date(entry.clock_out).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—'}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-sm font-medium text-foreground">
                  {formatDuration(entry.clock_in, entry.clock_out)}
                </td>
              </tr>
            ))}
            {entries.length === 0 && (
              <tr>
                <td colSpan={4} className="py-8 text-center text-muted-foreground">
                  No time entries yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function EditEmployeeForm({ id }: { id: string }) {
  const router = useRouter();
  const [data, setData] = useState<EmployeeData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const { showToast } = useToast();
  const [allStores, setAllStores] = useState<{ id: string; name: string }[]>([]);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const supabase = createClient();
      const { data: storesData } = await supabase
        .from('stores')
        .select('id, name')
        .is('deleted_at', null)
        .order('name');
      if (!cancelled && storesData) {
        setAllStores(storesData);
      }

      const employee = await fetchEmployee(id);
      if (!cancelled) {
        setData(employee);
        setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, [id]);

  const updateField = useCallback((updates: Partial<EmployeeData>) => {
    setData((prev) => (prev ? { ...prev, ...updates } : prev));
    setErrors((prev) => {
      const next = { ...prev };
      Object.keys(updates).forEach((key) => delete next[key]);
      return next;
    });
  }, []);

  const handleSave = useCallback(async () => {
    if (!data) return;
    setSaving(true);
    try {
      await updateEmployee(data.id, {
        phone: data.phone || null,
        role: data.role,
        job_title: data.job_title || null,
        hire_date: data.hire_date || null,
        is_active: data.is_active,
        hourly_rate: data.hourly_rate || null,
        salary: data.salary || null,
        notes: data.notes || null,
        date_of_birth: data.date_of_birth || null,
        address: data.address || null,
        emergency_contact: data.emergency_contact || null,
        emergency_phone: data.emergency_phone || null,
      });

      await updateEmployeeStores(data.id, data.primary_store_id, data.additional_store_ids);

      await updateEmployeeShifts(
        data.id,
        data.shifts.map((s) => ({
          day_of_week: s.day_of_week,
          start_time: s.start_time,
          end_time: s.end_time,
          is_recurring: s.is_recurring,
        })),
      );

      showToast('success', 'Employee saved successfully!');
    } catch (err) {
      showToast('error', `Failed to save: ${err instanceof Error ? err.message : 'Unknown error'}`);
    } finally {
      setSaving(false);
    }
  }, [data, showToast]);

  if (loading) return <Skeleton />;
  if (!data) return null;

  return (
    <div className="rounded-xl border bg-card shadow-sm">
      <Tabs defaultValue="profile">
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
          <TabPanel value="profile">
            <ProfileTab data={data} onChange={updateField} />
          </TabPanel>
          <TabPanel value="employment">
            <EmploymentTab data={data} onChange={updateField} allStores={allStores} />
          </TabPanel>
          <TabPanel value="security">
            <SecurityTab data={data} />
          </TabPanel>
          <TabPanel value="shifts">
            <ShiftsTab data={data} onChange={updateField} />
          </TabPanel>
          <TabPanel value="time">
            <TimeTab data={data} />
          </TabPanel>

          <div className="mt-8 flex items-center justify-between border-t border-border pt-6">
            <Link
              href="/employees"
              className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              <ChevronLeft className="h-4 w-4" />
              Back to Employees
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

export default function EditEmployeePage({
  params,
}: {
  params: { id: string };
}) {
  return <EditEmployeeForm id={params.id}  />;
}
