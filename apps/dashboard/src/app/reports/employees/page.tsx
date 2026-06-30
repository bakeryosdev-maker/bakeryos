'use client';

import { useState, useEffect } from 'react';
import {
  Users,
  Clock,
  Timer,
  IndianRupee,
  Download,
  FileText,
} from 'lucide-react';
import { cn } from '@bakeryos/ui';
import {
  formatCurrency,
  BarChart,
  FilterBar,
  exportToCSV,
  exportToPDF,
} from '@/lib/reports';
import { useToast } from '@/components/ui/toast';
import { createClient } from '@/lib/supabase/client';

interface EmployeeSummary {
  name: string;
  store: string;
  shifts: number;
  hours: number;
  avgHoursPerShift: number;
  laborCost: number;
  hourlyRate: number;
}

const storeOptions = [
  { value: 'downtown', label: 'Downtown Bakery' },
  { value: 'eastside', label: 'East Side Bakery' },
  { value: 'central', label: 'Central Cafe' },
  { value: 'mall', label: 'Mall Outlet' },
  { value: 'airport', label: 'Airport Kiosk' },
];

function StatCard({ icon: Icon, label, value, color }: { icon: typeof Users; label: string; value: string; color?: string }) {
  return (
    <div className="rounded-xl border bg-card p-5 shadow-sm transition-shadow hover:shadow-md">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className={cn('mt-1 text-2xl font-bold', color || 'text-foreground')}>{value}</p>
        </div>
        <div className={cn('flex h-12 w-12 items-center justify-center rounded-lg', color ? 'bg-current/10' : 'bg-primary/10')}>
          <Icon className={cn('h-6 w-6', color || 'text-primary')} />
        </div>
      </div>
    </div>
  );
}

function Skeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-28 rounded-xl bg-muted" />
        ))}
      </div>
      <div className="flex gap-4">
        <div className="h-10 w-full max-w-sm rounded-lg bg-muted" />
        <div className="h-10 w-32 rounded-lg bg-muted" />
        <div className="h-10 w-32 rounded-lg bg-muted" />
      </div>
      <div className="h-64 rounded-xl bg-muted" />
      <div className="rounded-xl border bg-card shadow-sm">
        <div className="space-y-4 p-6">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex gap-4">
              <div className="h-8 flex-1 rounded bg-muted" />
              <div className="h-8 w-24 rounded bg-muted" />
              <div className="h-8 w-20 rounded bg-muted" />
              <div className="h-8 w-20 rounded bg-muted" />
              <div className="h-8 w-20 rounded bg-muted" />
              <div className="h-8 w-24 rounded bg-muted" />
              <div className="h-8 w-16 rounded bg-muted" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function EmployeeDashboard() {
  const [loading, setLoading] = useState(true);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [store, setStore] = useState('');
  const [employees, setEmployees] = useState<EmployeeSummary[]>([]);
  const [departmentHours, setDepartmentHours] = useState<{ label: string; value: number }[]>([]);
  const { showToast } = useToast();

  useEffect(() => {
    async function load() {
      try {
        const supabase = createClient();
        const { data: empData } = await supabase
          .from('employees')
          .select('*, stores(name), employee_time_entries(clock_in, clock_out)');
        if (empData) {
          const emps = empData.map((e) => {
            const entries = (e.employee_time_entries as { clock_in: string; clock_out: string }[]) || [];
            let totalHours = 0;
            entries.forEach((entry) => {
              if (entry.clock_in && entry.clock_out) {
                totalHours += (new Date(entry.clock_out).getTime() - new Date(entry.clock_in).getTime()) / (1000 * 60 * 60);
              }
            });
            const shiftCount = entries.length || 0;
            return {
              name: e.employee_code || 'Unknown',
              store: (e.stores as { name: string })?.name || 'Unknown',
              shifts: shiftCount,
              hours: Math.round(totalHours * 10) / 10,
              avgHoursPerShift: shiftCount > 0 ? Math.round((totalHours / shiftCount) * 10) / 10 : 0,
              laborCost: Math.round(totalHours * (e.hourly_rate || 0)),
              hourlyRate: e.hourly_rate || 0,
            };
          });
          setEmployees(emps);
          const totalHours = emps.reduce((s, e) => s + e.hours, 0);
          setDepartmentHours([
            { label: 'Total', value: Math.round(totalHours) },
          ]);
        }
      } catch {
        // silent
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const totalEmployees = employees.length;
  const totalHours = employees.reduce((s, e) => s + e.hours, 0);
  const avgShiftLength = employees.length > 0
    ? employees.reduce((s, e) => s + e.avgHoursPerShift, 0) / employees.length
    : 0;
  const laborCost = employees.reduce((s, e) => s + e.laborCost, 0);

  const handleExportCSV = () => {
    const headers = ['Name', 'Store', 'Shifts', 'Hours', 'Avg Hours/Shift', 'Labor Cost', 'Hourly Rate'];
    const rows = employees.map((e) => [
      e.name, e.store, String(e.shifts), String(e.hours),
      String(e.avgHoursPerShift), formatCurrency(e.laborCost), formatCurrency(e.hourlyRate),
    ]);
    exportToCSV('employee-report', headers, rows);
    showToast('success', 'Employee report exported as CSV');
  };

  if (loading) return <Skeleton />;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Users} label="Total Employees" value={String(totalEmployees)} />
        <StatCard icon={Clock} label="Total Hours" value={totalHours.toLocaleString()} color="text-blue-600 dark:text-blue-400" />
        <StatCard icon={Timer} label="Avg Shift Length" value={`${avgShiftLength.toFixed(1)}h`} color="text-amber-600 dark:text-amber-400" />
        <StatCard icon={IndianRupee} label="Labor Cost" value={formatCurrency(laborCost)} color="text-green-600 dark:text-green-400" />
      </div>

      <FilterBar
        from={from}
        to={to}
        onFromChange={setFrom}
        onToChange={setTo}
        store={store}
        onStoreChange={setStore}
        stores={storeOptions}
      />

      {departmentHours.length > 0 && departmentHours.some((d) => d.value > 0) && (
        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold text-foreground">Hours by Employee</h2>
          <BarChart data={departmentHours} height={220} color="bg-blue-500" />
        </div>
      )}

      <div className="rounded-xl border bg-card shadow-sm">
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <h2 className="text-lg font-semibold text-foreground">Employee Summary</h2>
          <div className="flex gap-2">
            <button
              onClick={handleExportCSV}
              className="inline-flex items-center gap-1.5 rounded-lg border border-input bg-background px-3 py-1.5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
            >
              <Download className="h-4 w-4" />
              CSV
            </button>
            <button
              onClick={() => { exportToPDF('employee-report'); showToast('success', 'Employee report exported as PDF'); }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-input bg-background px-3 py-1.5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
            >
              <FileText className="h-4 w-4" />
              PDF
            </button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-border text-sm">
            <thead>
              <tr className="bg-muted/50">
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Store</th>
                <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Shifts</th>
                <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Hours</th>
                <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Avg Hrs/Shift</th>
                <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Labor Cost</th>
                <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">$/hr</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {employees.map((emp) => (
                <tr key={emp.name} className="transition-colors hover:bg-muted/30">
                  <td className="whitespace-nowrap px-6 py-4 font-medium text-foreground">{emp.name}</td>
                  <td className="whitespace-nowrap px-6 py-4 text-muted-foreground">{emp.store}</td>
                  <td className="whitespace-nowrap px-6 py-4 text-right tabular-nums text-foreground">{emp.shifts}</td>
                  <td className="whitespace-nowrap px-6 py-4 text-right tabular-nums text-foreground">{emp.hours}</td>
                  <td className="whitespace-nowrap px-6 py-4 text-right tabular-nums text-foreground">{emp.avgHoursPerShift}</td>
                  <td className="whitespace-nowrap px-6 py-4 text-right tabular-nums text-foreground">{formatCurrency(emp.laborCost)}</td>
                  <td className="whitespace-nowrap px-6 py-4 text-right tabular-nums text-foreground">{formatCurrency(emp.hourlyRate)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default function EmployeeReportPage() {
  return <EmployeeDashboard />;
}
