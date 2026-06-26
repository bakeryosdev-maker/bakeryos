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

interface DayHours {
  open: string;
  close: string;
  closed: boolean;
}

type WeekHours = Record<string, DayHours>;

interface TimeEntry {
  date: string;
  clockIn: string;
  clockOut: string;
  duration: string;
}

interface ActivityLog {
  action: string;
  timestamp: string;
  details: string;
}

interface EmployeeData {
  id: string;
  code: string;
  name: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  address: string;
  role: string;
  primaryStore: string;
  additionalStores: string[];
  jobTitle: string;
  hireDate: string;
  status: string;
  hourlyRate: number;
  salary: number;
  notes: string;
  lastLogin: string;
  invitationStatus: string;
  hours: WeekHours;
  recentTime: TimeEntry[];
  activityLog: ActivityLog[];
  weeklyHours: number;
  monthlyHours: number;
  totalHours: number;
}

const roles = ['Admin', 'Manager', 'Staff'];

const employeeStatuses = ['Pending', 'Invited', 'Active', 'Suspended'];

const stores = [
  { value: 'downtown-bakery', label: 'Downtown Bakery' },
  { value: 'westside-wh', label: 'Westside Warehouse' },
  { value: 'airport-kiosk', label: 'Airport Kiosk' },
  { value: 'central-cafe', label: 'Central Cafe' },
  { value: 'east-side-bakery', label: 'East Side Bakery' },
  { value: 'mall-outlet', label: 'Mall Outlet' },
];

const dayNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const statusColors: Record<string, string> = {
  Active: 'bg-green-500',
  Pending: 'bg-yellow-500',
  Invited: 'bg-blue-500',
  Suspended: 'bg-red-500',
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

function buildMockEmployee(id: string): EmployeeData {
  return {
    id,
    code: `EMP-${id.padStart(3, '0')}`,
    name: 'Alice Johnson',
    email: 'alice@bakeryos.com',
    phone: '+1 (212) 555-0101',
    dateOfBirth: '1990-05-15',
    address: '123 Baker Street, Apt 4B\nNew York, NY 10001',
    role: 'Admin',
    primaryStore: 'downtown-bakery',
    additionalStores: ['central-cafe'],
    jobTitle: 'General Manager',
    hireDate: '2024-01-15',
    status: 'Active',
    hourlyRate: 35.0,
    salary: 72000,
    notes: 'Key holder for all locations. Has completed food safety certification.',
    lastLogin: '2026-06-21 09:15 AM',
    invitationStatus: 'Accepted',
    hours: buildDefaultHours(),
    weeklyHours: 32,
    monthlyHours: 128,
    totalHours: 1840,
    recentTime: [
      { date: '2026-06-21', clockIn: '08:00', clockOut: '16:30', duration: '8h 30m' },
      { date: '2026-06-20', clockIn: '09:00', clockOut: '17:15', duration: '8h 15m' },
      { date: '2026-06-19', clockIn: '08:30', clockOut: '17:00', duration: '8h 30m' },
      { date: '2026-06-18', clockIn: '08:00', clockOut: '16:45', duration: '8h 45m' },
      { date: '2026-06-17', clockIn: '09:15', clockOut: '18:00', duration: '8h 45m' },
    ],
    activityLog: [
      { action: 'Password changed', timestamp: '2026-06-15 14:30', details: 'Password reset via admin panel' },
      { action: 'Role updated', timestamp: '2026-06-10 11:00', details: 'Promoted from Manager to Admin' },
      { action: 'Store assigned', timestamp: '2026-06-01 09:00', details: 'Added to Central Cafe' },
      { action: 'Account created', timestamp: '2024-01-15 08:00', details: 'Employee account created via onboarding' },
    ],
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
            {data.name.split(' ').map((n) => n[0]).join('')}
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
          <p className="text-lg font-semibold text-foreground">{data.name}</p>
          <p className="text-sm text-muted-foreground">{data.code}</p>
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <Input
          label="Employee Code"
          value={data.code}
          disabled
        />
        <Input
          label="Full Name"
          value={data.name}
          onChange={(e) => onChange({ name: e.target.value })}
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
          value={data.dateOfBirth}
          onChange={(e) => onChange({ dateOfBirth: e.target.value })}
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
}: {
  data: EmployeeData;
  onChange: (updates: Partial<EmployeeData>) => void;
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
        <Select
          label="Role"
          value={data.role}
          onChange={(e) => onChange({ role: e.target.value })}
        >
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
        >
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
                    <span className="text-xs">&#10003;</span>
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
        />
        <Input
          label="Hire Date"
          type="date"
          value={data.hireDate}
          onChange={(e) => onChange({ hireDate: e.target.value })}
        />
        <Select
          label="Employee Status"
          value={data.status}
          onChange={(e) => onChange({ status: e.target.value })}
        >
          {employeeStatuses.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </Select>
        <Input
          label="Hourly Rate"
          type="number"
          min={0}
          step={0.01}
          value={data.hourlyRate}
          onChange={(e) => onChange({ hourlyRate: parseFloat(e.target.value) || 0 })}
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
  const [resetting, setResetting] = useState(false);
  const [resending, setResending] = useState(false);
  const { showToast } = useToast();

  const handlePasswordReset = () => {
    setResetting(true);
    setTimeout(() => {
      setResetting(false);
      showToast('success', 'Password reset link generated successfully!');
    }, 800);
  };

  const handleResendInvitation = () => {
    setResending(true);
    setTimeout(() => {
      setResending(false);
      showToast('success', 'Invitation resent to alice@bakeryos.com');
    }, 800);
  };

  return (
    <div className="space-y-8">
      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <p className="mb-1.5 text-sm font-medium text-foreground">
            Last Login
          </p>
          <p className="rounded-lg border border-input bg-background px-3 py-2.5 text-sm text-muted-foreground">
            {data.lastLogin}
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
                statusColors[data.invitationStatus === 'Accepted' ? 'Active' : 'Pending'],
              )}
            />
            <span className="text-sm text-foreground">
              {data.invitationStatus}
            </span>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          onClick={handlePasswordReset}
          disabled={resetting}
          className={cn(
            'inline-flex items-center gap-2 rounded-lg border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted',
            'disabled:cursor-not-allowed disabled:opacity-50',
          )}
        >
          {resetting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <KeyRound className="h-4 w-4" />
          )}
          {resetting ? 'Sending...' : 'Send Password Reset'}
        </button>
        <button
          onClick={handleResendInvitation}
          disabled={resending}
          className={cn(
            'inline-flex items-center gap-2 rounded-lg border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted',
            'disabled:cursor-not-allowed disabled:opacity-50',
          )}
        >
          {resending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Mail className="h-4 w-4" />
          )}
          {resending ? 'Sending...' : 'Resend Invitation'}
        </button>
      </div>

      <div>
        <h3 className="mb-4 text-sm font-semibold text-foreground">
          Account Activity
        </h3>
        <div className="space-y-0 divide-y divide-border rounded-xl border">
          {data.activityLog.map((entry, i) => (
            <div key={i} className="flex items-start gap-3 px-4 py-3">
              <Circle className="mt-0.5 h-2 w-2 shrink-0 fill-primary text-primary" />
              <div className="flex-1">
                <p className="text-sm font-medium text-foreground">
                  {entry.action}
                </p>
                <p className="text-xs text-muted-foreground">
                  {entry.details}
                </p>
              </div>
              <span className="shrink-0 text-xs text-muted-foreground">
                {entry.timestamp}
              </span>
            </div>
          ))}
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

function TimeTab({ data }: { data: EmployeeData }) {
  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border bg-card p-4">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            This Week
          </p>
          <p className="mt-1 text-2xl font-bold text-foreground">
            {data.weeklyHours}h
          </p>
        </div>
        <div className="rounded-xl border bg-card p-4">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            This Month
          </p>
          <p className="mt-1 text-2xl font-bold text-foreground">
            {data.monthlyHours}h
          </p>
        </div>
        <div className="rounded-xl border bg-card p-4">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Total
          </p>
          <p className="mt-1 text-2xl font-bold text-foreground">
            {data.totalHours}h
          </p>
        </div>
      </div>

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
            {data.recentTime.map((entry, i) => (
              <tr key={i} className="transition-colors hover:bg-muted/30">
                <td className="whitespace-nowrap px-4 py-3 text-sm text-foreground">
                  {entry.date}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-sm text-muted-foreground">
                  {entry.clockIn}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-sm text-muted-foreground">
                  {entry.clockOut}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-sm font-medium text-foreground">
                  {entry.duration}
                </td>
              </tr>
            ))}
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

  useEffect(() => {
    const timer = setTimeout(() => {
      setData(buildMockEmployee(id));
      setLoading(false);
    }, 800);
    return () => clearTimeout(timer);
  }, [id]);

  const updateField = useCallback((updates: Partial<EmployeeData>) => {
    setData((prev) => (prev ? { ...prev, ...updates } : prev));
    setErrors((prev) => {
      const next = { ...prev };
      Object.keys(updates).forEach((key) => delete next[key]);
      return next;
    });
  }, []);

  const handleSave = useCallback(() => {
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      showToast('success', 'Employee saved successfully!');
    }, 1000);
  }, [showToast]);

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
            <EmploymentTab data={data} onChange={updateField} />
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
