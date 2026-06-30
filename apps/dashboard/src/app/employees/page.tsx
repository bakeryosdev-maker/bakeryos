import { getEmployees } from '@/lib/supabase/queries';
import EmployeesList from './employees-list';

async function safe<T>(fn: () => Promise<T>, fallback: T): Promise<T> {
  try { return await fn(); } catch { return fallback; }
}

export default async function EmployeesPage() {
  const employees = await safe(() => getEmployees(), []);

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-foreground">Employees</h2>
      <EmployeesList employees={employees} />
    </div>
  );
}
