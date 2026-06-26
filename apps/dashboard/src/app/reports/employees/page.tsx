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

interface EmployeeSummary {
  name: string;
  store: string;
  shifts: number;
  hours: number;
  avgHoursPerShift: number;
  laborCost: number;
  hourlyRate: number;
}

const stores = [
  { value: 'downtown', label: 'Downtown Bakery' },
  { value: 'eastside', label: 'East Side Bakery' },
  { value: 'central', label: 'Central Cafe' },
  { value: 'mall', label: 'Mall Outlet' },
  { value: 'airport', label: 'Airport Kiosk' },
];

const departmentHours = [
  { label: 'Baking', value: 480 },
  { label: 'Sales', value: 320 },
  { label: 'Management', value: 200 },
  { label: 'Cleaning', value: 140 },
  { label: 'Logistics', value: 100 },
];

const employees: EmployeeSummary[] = [
  { name: 'Rajesh Kumar', store: 'Downtown Bakery', shifts: 22, hours: 176, avgHoursPerShift: 8.0, laborCost: 35200, hourlyRate: 200 },
  { name: 'Priya Sharma', store: 'Downtown Bakery', shifts: 20, hours: 150, avgHoursPerShift: 7.5, laborCost: 30000, hourlyRate: 200 },
  { name: 'Amit Patel', store: 'East Side Bakery', shifts: 18, hours: 135, avgHoursPerShift: 7.5, laborCost: 27000, hourlyRate: 200 },
  { name: 'Sneha Reddy', store: 'Central Cafe', shifts: 24, hours: 168, avgHoursPerShift: 7.0, laborCost: 30240, hourlyRate: 180 },
  { name: 'Vikram Singh', store: 'Mall Outlet', shifts: 16, hours: 120, avgHoursPerShift: 7.5, laborCost: 21600, hourlyRate: 180 },
  { name: 'Ananya Gupta', store: 'Downtown Bakery', shifts: 20, hours: 140, avgHoursPerShift: 7.0, laborCost: 28000, hourlyRate: 200 },
  { name: 'Ravi Verma', store: 'East Side Bakery', shifts: 14, hours: 105, avgHoursPerShift: 7.5, laborCost: 18900, hourlyRate: 180 },
  { name: 'Deepa Iyer', store: 'Central Cafe', shifts: 22, hours: 154, avgHoursPerShift: 7.0, laborCost: 27720, hourlyRate: 180 },
  { name: 'Karan Mehta', store: 'Airport Kiosk', shifts: 18, hours: 126, avgHoursPerShift: 7.0, laborCost: 22680, hourlyRate: 180 },
  { name: 'Neha Joshi', store: 'Mall Outlet', shifts: 20, hours: 130, avgHoursPerShift: 6.5, laborCost: 23400, hourlyRate: 180 },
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
  const { showToast } = useToast();

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  const totalEmployees = 24;
  const totalHours = 1240;
  const avgShiftLength = 7.2;
  const laborCost = 248000;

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
        <StatCard icon={Users} label="Total Employees" value="24" />
        <StatCard icon={Clock} label="Total Hours" value="1,240" color="text-blue-600 dark:text-blue-400" />
        <StatCard icon={Timer} label="Avg Shift Length" value="7.2h" color="text-amber-600 dark:text-amber-400" />
        <StatCard icon={IndianRupee} label="Labor Cost" value={formatCurrency(laborCost)} color="text-green-600 dark:text-green-400" />
      </div>

      <FilterBar
        from={from}
        to={to}
        onFromChange={setFrom}
        onToChange={setTo}
        store={store}
        onStoreChange={setStore}
        stores={stores}
      />

      <div className="rounded-xl border bg-card p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold text-foreground">Hours by Department</h2>
        <BarChart data={departmentHours} height={220} color="bg-blue-500" />
      </div>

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
