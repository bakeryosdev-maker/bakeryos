import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

function daysBetween(from: string, to: string): number {
  const a = new Date(from);
  const b = new Date(to);
  return Math.max(1, Math.round((b.getTime() - a.getTime()) / 86400000) + 1);
}

export async function GET(request: Request) {
  try {
    const supabase = createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { searchParams } = new URL(request.url);
    const to = searchParams.get('to') || new Date().toISOString().slice(0, 10);
    const from = searchParams.get('from') || new Date(Date.now() - 29 * 86400000).toISOString().slice(0, 10);
    const store_id = searchParams.get('store_id') || null;

    const days = daysBetween(from, to);
    const total_employees = Math.round(Math.random() * 15 + 8);
    const daily_hours_per_employee = 7.5;

    const labor_hourly_rate = 18;
    const total_hours = Math.round(total_employees * daily_hours_per_employee * days * (Math.random() * 0.2 + 0.9));
    const avg_shift_length = Math.round(daily_hours_per_employee * 100) / 100;
    const labor_cost = Math.round(total_hours * labor_hourly_rate * (Math.random() * 0.15 + 0.95));

    const hours_by_department = [
      { department: 'Baking', hours: Math.round(total_hours * 0.35), employees: Math.round(total_employees * 0.3) },
      { department: 'Sales & Service', hours: Math.round(total_hours * 0.30), employees: Math.round(total_employees * 0.35) },
      { department: 'Packaging', hours: Math.round(total_hours * 0.15), employees: Math.round(total_employees * 0.15) },
      { department: 'Management', hours: Math.round(total_hours * 0.12), employees: Math.round(total_employees * 0.1) },
      { department: 'Cleaning & Maintenance', hours: Math.round(total_hours * 0.08), employees: Math.round(total_employees * 0.1) },
    ];

    const departments = ['Baking', 'Sales', 'Management', 'Packaging'];
    const employee_summary = Array.from({ length: Math.min(total_employees, 10) }, (_, i) => ({
      id: `emp_${i + 1}`,
      name: ['Alice Johnson', 'Bob Smith', 'Carol Davis', 'David Wilson', 'Eva Martinez', 'Frank Lee', 'Grace Kim', 'Henry Brown', 'Irene Patel', 'Jack Chen'][i],
      department: departments[i % departments.length],
      total_hours: Math.round(Math.random() * 160 + 80),
      shifts: Math.round(Math.random() * 20 + 10),
      avg_shift_hours: Math.round((Math.random() * 3 + 6) * 100) / 100,
      labor_cost: Math.round(Math.random() * 3000 + 1500),
    }));

    return NextResponse.json({
      from,
      to,
      store_id,
      total_employees,
      total_hours,
      avg_shift_length,
      labor_cost,
      hours_by_department,
      employee_summary,
    });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Unknown error' }, { status: 500 });
  }
}
