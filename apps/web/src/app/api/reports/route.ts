import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

const REPORT_TYPES = [
  { id: 'daily', name: 'Daily Report', description: 'Daily sales, revenue, and expense breakdown', category: 'sales' },
  { id: 'weekly', name: 'Weekly Report', description: 'Weekly aggregated performance metrics and trends', category: 'sales' },
  { id: 'monthly', name: 'Monthly Report', description: 'Monthly financial summary with comparisons', category: 'financial' },
  { id: 'inventory', name: 'Inventory Report', description: 'Current stock levels, values, and low stock alerts', category: 'inventory' },
  { id: 'cash', name: 'Cash Management Report', description: 'Cash flow, collections, and deposit summaries', category: 'financial' },
  { id: 'stores', name: 'Store Performance Report', description: 'Multi-store KPI comparison and health scores', category: 'operations' },
  { id: 'employees', name: 'Employee Report', description: 'Labor hours, costs, and department distribution', category: 'hr' },
  { id: 'products', name: 'Product Performance Report', description: 'Product sales, margins, and category analysis', category: 'sales' },
  { id: 'production', name: 'Production Report', description: 'Batch yields, costs, and ingredient usage', category: 'production' },
  { id: 'waste', name: 'Waste Report', description: 'Waste tracking, categories, and trend analysis', category: 'production' },
  { id: 'profit', name: 'Profit & Loss Report', description: 'Revenue, COGS, expenses, and net profit', category: 'financial' },
];

export async function GET() {
  try {
    const supabase = createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    return NextResponse.json({ reports: REPORT_TYPES });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Unknown error' }, { status: 500 });
  }
}
