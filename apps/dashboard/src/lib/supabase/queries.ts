import { createClient } from './server';
import { createClient as createSupabaseClient } from '@supabase/supabase-js';

export async function getStores() {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('stores')
    .select('*')
    .is('deleted_at', null)
    .order('name');

  if (error) throw error;
  return data ?? [];
}

export async function getStore(id: string) {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('stores')
    .select('*')
    .eq('id', id)
    .is('deleted_at', null)
    .single();

  if (error) throw error;
  return data;
}

export async function getProducts(storeId?: string) {
  const supabase = createClient();
  let query = supabase
    .from('products')
    .select('*, category:categories(id, name, slug)')
    .is('deleted_at', null)
    .order('name');

  if (storeId) {
    query = query.eq('store_id', storeId);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data ?? [];
}

export async function getProduct(id: string) {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('products')
    .select('*, category:categories(id, name, slug), store:stores(id, name, slug)')
    .eq('id', id)
    .is('deleted_at', null)
    .single();

  if (error) throw error;
  return data;
}

export async function getCustomers() {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('customers')
    .select('*')
    .is('deleted_at', null)
    .order('full_name');

  if (error) throw error;
  return data ?? [];
}

export async function getCustomer(id: string) {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('customers')
    .select('*')
    .eq('id', id)
    .is('deleted_at', null)
    .single();

  if (error) throw error;
  return data;
}

export async function getOrders(storeId?: string) {
  const supabase = createClient();
  let query = supabase
    .from('orders')
    .select('*, customer:customers(id, full_name), store:stores(id, name)')
    .is('deleted_at', null)
    .order('created_at', { ascending: false });

  if (storeId) {
    query = query.eq('store_id', storeId);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data ?? [];
}

export async function getOrder(id: string) {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('orders')
    .select('*, customer:customers(id, full_name, email, phone), store:stores(id, name), items:order_items(*)')
    .eq('id', id)
    .is('deleted_at', null)
    .single();

  if (error) throw error;
  return data;
}

export async function getEmployees() {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('employees')
    .select('*, store:stores(id, name)')
    .is('deleted_at', null)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data ?? [];
}

export async function getEmployee(id: string) {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('employees')
    .select('*, store:stores(id, name), stores:employee_stores(store_id, is_primary, store:stores(id, name))')
    .eq('id', id)
    .is('deleted_at', null)
    .single();

  if (error) throw error;
  return data;
}

export async function getSuppliers() {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('suppliers')
    .select('*')
    .is('deleted_at', null)
    .order('name');

  if (error) throw error;
  return data ?? [];
}

export async function getSupplier(id: string) {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('suppliers')
    .select('*, contacts:supplier_contacts(*)')
    .eq('id', id)
    .is('deleted_at', null)
    .single();

  if (error) throw error;
  return data;
}

export async function getInventoryItems(storeId?: string) {
  const supabase = createClient();
  let query = supabase
    .from('inventory')
    .select('*, product:products(id, name, sku, price), master_item:master_inventory_items(id, code, name, unit, category), store:stores(id, name)')
    .is('deleted_at', null)
    .order('created_at', { ascending: false });

  if (storeId) {
    query = query.eq('store_id', storeId);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data ?? [];
}

export async function getInventoryMovements(storeId?: string) {
  const supabase = createClient();
  let query = supabase
    .from('inventory_movements')
    .select('*, product:products(id, name), inventory_id, store:stores(id, name)')
    .order('created_at', { ascending: false });

  if (storeId) {
    query = query.eq('store_id', storeId);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data ?? [];
}

export async function getCashSessions(storeId?: string) {
  const supabase = createClient();
  let query = supabase
    .from('cash_sessions')
    .select('*, register:cash_registers(name), store:stores(id, name)')
    .is('deleted_at', null)
    .order('created_at', { ascending: false });

  if (storeId) {
    query = query.eq('store_id', storeId);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data ?? [];
}

export async function getProductionBatches(storeId?: string) {
  const supabase = createClient();
  let query = supabase
    .from('production_batches')
    .select('*, store:stores(id, name, slug), recipe:recipes(name)')
    .is('deleted_at', null)
    .order('created_at', { ascending: false });

  if (storeId) {
    query = query.eq('store_id', storeId);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data ?? [];
}

export async function getRecipes() {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('recipes')
    .select('*')
    .is('deleted_at', null)
    .order('name');

  if (error) throw error;
  return data ?? [];
}

export async function getNotifications(userId?: string, limit = 50) {
  const supabase = createClient();
  let query = supabase
    .from('notifications')
    .select('*, store:stores(id, name)')
    .is('deleted_at', null)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (userId) {
    query = query.eq('user_id', userId);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data ?? [];
}

export async function getUnreadNotificationCount() {
  const supabase = createClient();
  const { count, error } = await supabase
    .from('notifications')
    .select('*', { count: 'exact', head: true })
    .is('deleted_at', null)
    .eq('read', false)
    .eq('dismissed', false);

  if (error) throw error;
  return count ?? 0;
}

export async function getCategories() {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .is('deleted_at', null)
    .order('sort_order');

  if (error) throw error;
  return data ?? [];
}

export async function getMasterInventoryItems() {
  const supabase = createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } },
  );
  const { data, error } = await supabase
    .from('master_inventory_items')
    .select('*')
    .is('deleted_at', null)
    .eq('is_active', true)
    .order('category')
    .order('name');

  if (error) throw error;
  return data ?? [];
}

export async function getRoles() {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('roles')
    .select('*')
    .is('deleted_at', null)
    .order('priority', { ascending: false });

  if (error) throw error;
  return data ?? [];
}

export async function getAuditLogs(limit = 100) {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('audit_logs')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) throw error;
  return data ?? [];
}

// ── Dashboard Home Queries ──────────────────────────────────────────────────

export async function getDashboardSummary() {
  const supabase = createClient();
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayISO = today.toISOString();

  const [ordersRes, cashRes, batchesRes, inventoryRes, reconRes] = await Promise.all([
    supabase
      .from('orders')
      .select('total', { count: 'exact' })
      .is('deleted_at', null)
      .gte('created_at', todayISO)
      .neq('status', 'cancelled'),
    supabase
      .from('cash_sessions')
      .select('opening_balance')
      .is('deleted_at', null)
      .eq('status', 'open'),
    supabase
      .from('production_batches')
      .select('status, yield_quantity, quantity')
      .is('deleted_at', null)
      .eq('production_date', today.toISOString().split('T')[0]),
    supabase
      .from('inventory')
      .select('id', { count: 'exact', head: true })
      .is('deleted_at', null)
      .lte('quantity', 10),
    supabase
      .from('daily_reconciliation')
      .select('id', { count: 'exact', head: true })
      .is('deleted_at', null)
      .eq('reconciliation_date', today.toISOString().split('T')[0])
      .neq('status', 'completed'),
  ]);

  const totalOrders = ordersRes.count ?? 0;
  const totalSales = (ordersRes.data ?? []).reduce((sum, o) => sum + (o.total ?? 0), 0);
  const cashInHand = (cashRes.data ?? []).reduce((sum, s) => sum + (s.opening_balance ?? 0), 0);

  const batches = batchesRes.data ?? [];
  const batchesActive = batches.filter((b) => b.status === 'in_progress' || b.status === 'planned').length;
  const batchesCompleted = batches.filter((b) => b.status === 'completed').length;

  const stockAlerts = inventoryRes.count ?? 0;
  const pendingReconciliation = reconRes.count ?? 0;

  return {
    totalSales,
    totalOrders,
    cashInHand,
    cashExpenses: 0,
    batchesActive,
    batchesCompleted,
    stockAlerts,
    pendingReconciliation,
  };
}

export async function getWeeklySalesData() {
  const supabase = createClient();
  const now = new Date();
  const weekAgo = new Date(now);
  weekAgo.setDate(weekAgo.getDate() - 7);

  const { data, error } = await supabase
    .from('orders')
    .select('created_at, total')
    .is('deleted_at', null)
    .gte('created_at', weekAgo.toISOString())
    .neq('status', 'cancelled')
    .order('created_at');

  if (error) throw error;

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const grouped: Record<string, number> = {};
  for (const d of dayNames) grouped[d] = 0;

  for (const order of data ?? []) {
    const day = dayNames[new Date(order.created_at).getDay()];
    grouped[day] += order.total ?? 0;
  }

  return Object.entries(grouped).map(([label, value]) => ({ label, value }));
}

export async function getWeeklyCashFlowData() {
  const supabase = createClient();
  const now = new Date();
  const weekAgo = new Date(now);
  weekAgo.setDate(weekAgo.getDate() - 7);

  const { data, error } = await supabase
    .from('cash_transactions')
    .select('created_at, amount, direction')
    .gte('created_at', weekAgo.toISOString())
    .order('created_at');

  if (error) throw error;

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const grouped: Record<string, number> = {};
  for (const d of dayNames) grouped[d] = 0;

  for (const tx of data ?? []) {
    const day = dayNames[new Date(tx.created_at).getDay()];
    grouped[day] += tx.direction === 'in' ? (tx.amount ?? 0) : -(tx.amount ?? 0);
  }

  return Object.entries(grouped).map(([label, value]) => ({ label, value: Math.max(value, 0) }));
}

export async function getTopProducts() {
  const supabase = createClient();
  const now = new Date();
  const monthAgo = new Date(now);
  monthAgo.setMonth(monthAgo.getMonth() - 1);

  const { data, error } = await supabase
    .from('order_items')
    .select('product_name, subtotal, quantity, created_at')
    .gte('created_at', monthAgo.toISOString());

  if (error) throw error;

  const productMap: Record<string, { name: string; sold: number; revenue: number }> = {};
  for (const item of data ?? []) {
    const name = item.product_name;
    if (!productMap[name]) productMap[name] = { name, sold: 0, revenue: 0 };
    productMap[name].sold += item.quantity ?? 0;
    productMap[name].revenue += item.subtotal ?? 0;
  }

  return Object.values(productMap)
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 8)
    .map((p) => ({ ...p, growth: 0 }));
}

export async function getStoreRankings() {
  const supabase = createClient();
  const now = new Date();
  const monthAgo = new Date(now);
  monthAgo.setMonth(monthAgo.getMonth() - 1);

  const { data: stores, error: storesErr } = await supabase
    .from('stores')
    .select('id, name')
    .is('deleted_at', null);

  if (storesErr) throw storesErr;

  const { data: orders, error: ordersErr } = await supabase
    .from('orders')
    .select('store_id, total')
    .is('deleted_at', null)
    .gte('created_at', monthAgo.toISOString())
    .neq('status', 'cancelled');

  if (ordersErr) throw ordersErr;

  const storeMap: Record<string, { name: string; revenue: number; orders: number }> = {};
  for (const s of stores ?? []) storeMap[s.id] = { name: s.name, revenue: 0, orders: 0 };
  for (const o of orders ?? []) {
    if (storeMap[o.store_id]) {
      storeMap[o.store_id].revenue += o.total ?? 0;
      storeMap[o.store_id].orders += 1;
    }
  }

  return Object.values(storeMap)
    .sort((a, b) => b.revenue - a.revenue)
    .map((s, i) => ({ ...s, rank: i + 1, growth: 0, health: 80 }));
}

export async function getDashboardAlerts() {
  const supabase = createClient();

  const { data: lowStock, error: stockErr } = await supabase
    .from('inventory')
    .select('id, quantity, unit, product:products(name)')
    .is('deleted_at', null)
    .lte('quantity', 10);

  if (stockErr) throw stockErr;

  const { data: cashDiff, error: cashErr } = await supabase
    .from('cash_differences')
    .select('id, difference, session:cash_sessions(session_number)')
    .order('created_at', { ascending: false })
    .limit(5);

  if (cashErr) throw cashErr;

  const alerts: { type: 'critical' | 'warning' | 'info'; message: string; icon: string }[] = [];

  for (const item of lowStock ?? []) {
    const productName = (item.product as unknown as { name: string })?.name ?? 'Unknown';
    const severity = item.quantity === 0 ? 'critical' : 'warning';
    alerts.push({
      type: severity,
      message: `${productName} ${item.quantity === 0 ? 'out of stock' : `low — ${item.quantity} ${item.unit} remaining`}`,
      icon: 'Wheat',
    });
  }

  for (const diff of cashDiff ?? []) {
    if (diff.difference !== 0) {
      alerts.push({
        type: Math.abs(diff.difference) > 1000 ? 'critical' : 'warning',
        message: `Cash variance of ₹${Math.abs(diff.difference).toLocaleString('en-IN')} detected`,
        icon: 'IndianRupee',
      });
    }
  }

  return alerts.slice(0, 6);
}

export async function getProductionStats() {
  const supabase = createClient();
  const today = new Date().toISOString().split('T')[0];

  const { data: batches, error } = await supabase
    .from('production_batches')
    .select('id, status, quantity, yield_quantity')
    .is('deleted_at', null)
    .eq('production_date', today);

  if (error) throw error;

  const all = batches ?? [];
  const activeBatches = all.filter((b) => b.status === 'in_progress' || b.status === 'planned').length;
  const completedToday = all.filter((b) => b.status === 'completed').length;
  const totalOutput = all.reduce((sum, b) => sum + (b.yield_quantity ?? b.quantity ?? 0), 0);
  const totalPlanned = all.reduce((sum, b) => sum + (b.quantity ?? 0), 0);
  const yieldRate = totalPlanned > 0 ? Math.round((totalOutput / totalPlanned) * 1000) / 10 : 0;

  const { data: costs } = await supabase
    .from('production_costs')
    .select('total_cost')
    .in('batch_id', all.map((b) => b.id));

  const costsTotal = (costs ?? []).reduce((sum, c) => sum + (c.total_cost ?? 0), 0);

  return {
    activeBatches,
    completedToday,
    totalOutput,
    yieldRate,
    wastage: 0,
    costs: costsTotal,
  };
}

export async function getInventoryTransfers(storeId?: string) {
  const supabase = createClient();
  let query = supabase
    .from('inventory_transfers')
    .select('*, from_store:stores!inventory_transfers_from_store_id_fkey(name), to_store:stores!inventory_transfers_to_store_id_fkey(name), items:inventory_transfer_items(id, quantity, unit, unit_cost, batch_number, inventory_id)')
    .is('deleted_at', null)
    .order('created_at', { ascending: false });

  if (storeId) {
    query = query.or('from_store_id.eq.' + storeId + ',to_store_id.eq.' + storeId);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data ?? [];
}

export async function getInventoryItemsByIds(ids: string[]) {
  if (ids.length === 0) return [];
  const supabase = createClient();
  const { data, error } = await supabase
    .from('inventory')
    .select('id, product:products(id, name), master_item:master_inventory_items(id, name)')
    .in('id', ids)
    .is('deleted_at', null);
  if (error) throw error;
  return data ?? [];
}

export async function getInventoryCounts(storeId?: string) {
  const supabase = createClient();
  let query = supabase
    .from('inventory_counts')
    .select('*, store:stores(id, name), count_items:inventory_count_items(id, variance, expected_quantity, counted_quantity)')
    .order('created_at', { ascending: false });

  if (storeId) {
    query = query.eq('store_id', storeId);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data ?? [];
}

export async function getCashTransactions(sessionId?: string) {
  const supabase = createClient();
  let query = supabase
    .from('cash_transactions')
    .select('*')
    .order('created_at', { ascending: false });

  if (sessionId) {
    query = query.eq('session_id', sessionId);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data ?? [];
}

export async function getCashExpenses() {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('cash_expenses')
    .select('*, transaction:cash_transactions(amount, transaction_type, created_at)')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data ?? [];
}

export async function getDailyReconciliations(storeId?: string) {
  const supabase = createClient();
  let query = supabase
    .from('daily_reconciliation')
    .select('*, store:stores(id, name)')
    .order('reconciliation_date', { ascending: false });

  if (storeId) {
    query = query.eq('store_id', storeId);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data ?? [];
}

export async function getReconciliationItems(reconciliationId: string) {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('reconciliation_stock_items')
    .select('*')
    .eq('reconciliation_id', reconciliationId)
    .order('created_at');

  if (error) throw error;
  return data ?? [];
}
