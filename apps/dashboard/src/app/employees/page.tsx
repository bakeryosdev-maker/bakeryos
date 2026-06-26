import { getEmployees } from '@/lib/supabase/queries';
import EmployeesList from './employees-list';

export default async function EmployeesPage() {
  const employees = await getEmployees();

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-foreground">Employees</h2>
      <EmployeesList employees={employees} />
    </div>
  );
}
