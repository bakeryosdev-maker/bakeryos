'use server';

import { createClient, type SupabaseClient } from '@supabase/supabase-js';

function createAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } },
  );
}

async function setConfig(supabase: SupabaseClient, name: string, value: string) {
  try {
    await supabase.rpc('set_config', { name, value });
  } catch {
    // set_config may not exist as an RPC; fall back silently
  }
}

export async function deleteInventoryItem(id: string) {
  const supabase = createAdminClient();
  const { error, data } = await supabase
    .from('inventory')
    .update({ deleted_at: new Date().toISOString() })
    .eq('id', id)
    .select('id');
  if (error) throw error;
  if (!data || data.length === 0) throw new Error('Item not found');
}

export async function deleteInventoryMovement(id: string) {
  const supabase = createAdminClient();
  const { error, data } = await supabase
    .from('inventory_movements')
    .delete()
    .eq('id', id)
    .select('id');
  if (error) throw error;
  if (!data || data.length === 0) throw new Error('Item not found');
}

export async function deleteInventoryTransfer(id: string) {
  const supabase = createAdminClient();
  const { error, data } = await supabase
    .from('inventory_transfers')
    .update({ deleted_at: new Date().toISOString() })
    .eq('id', id)
    .select('id');
  if (error) throw error;
  if (!data || data.length === 0) throw new Error('Item not found');
}

export async function deleteInventoryCount(id: string) {
  const supabase = createAdminClient();
  const { error, data } = await supabase
    .from('inventory_counts')
    .update({ deleted_at: new Date().toISOString() })
    .eq('id', id)
    .select('id');
  if (error) throw error;
  if (!data || data.length === 0) throw new Error('Item not found');
}

export interface AddInventoryItemParams {
  store_id: string;
  product_id?: string;
  master_inventory_item_id?: string;
  quantity: number;
  unit?: string;
  batch_number?: string;
  expiry_date?: string;
  manufactured_date?: string;
  received_date?: string;
  location?: string;
  unit_cost?: number;
  low_stock_threshold?: number;
  min_stock_level?: number;
  max_stock_level?: number;
  reorder_point?: number;
}

export async function addInventoryItem(params: AddInventoryItemParams) {
  const supabase = createAdminClient();

  // Set session variables for the movement trigger
  await setConfig(supabase, 'app.movement_type', 'opening');
  await setConfig(supabase, 'app.movement_reason', 'Initial stock entry');

  const { error, data } = await supabase
    .from('inventory')
    .insert({
      store_id: params.store_id,
      product_id: params.product_id || null,
      master_inventory_item_id: params.master_inventory_item_id || null,
      quantity: params.quantity,
      unit: params.unit || 'unit',
      batch_number: params.batch_number || null,
      expiry_date: params.expiry_date || null,
      manufactured_date: params.manufactured_date || null,
      received_date: params.received_date || new Date().toISOString().split('T')[0],
      location: params.location || null,
      unit_cost: params.unit_cost || null,
      total_cost: params.unit_cost ? params.unit_cost * params.quantity : null,
      low_stock_threshold: params.low_stock_threshold ?? 10,
      min_stock_level: params.min_stock_level || null,
      max_stock_level: params.max_stock_level || null,
      reorder_point: params.reorder_point || null,
    })
    .select('id');
  if (error) throw error;
  if (!data || data.length === 0) throw new Error('Failed to create inventory item');
  return data[0].id;
}

// ─── Inventory Operations (with movement tracking) ──────────────────────────

export interface AdjustStockParams {
  inventory_id: string;
  store_id: string;
  product_id: string;
  variant_id?: string;
  current_quantity: number;
  new_quantity: number;
  reason: string;
}

export async function adjustStock(params: AdjustStockParams) {
  const supabase = createAdminClient();

  // Set session variables for the trigger
  await setConfig(supabase, 'app.movement_type', 'adjusted');
  await setConfig(supabase, 'app.movement_reason', params.reason);

  const { error } = await supabase
    .from('inventory')
    .update({ quantity: params.new_quantity })
    .eq('id', params.inventory_id);
  if (error) throw error;
}

export interface ReceiveStockParams {
  store_id: string;
  master_inventory_item_id: string;
  variant_id?: string;
  quantity: number;
  unit_cost?: number;
  batch_number?: string;
  expiry_date?: string;
  reason: string;
  reference_type?: string;
  reference_id?: string;
}

export async function receiveStock(params: ReceiveStockParams) {
  const supabase = createAdminClient();

  // Find existing inventory item for this store+master_item
  const { data: existing } = await supabase
    .from('inventory')
    .select('id, quantity')
    .eq('store_id', params.store_id)
    .eq('master_inventory_item_id', params.master_inventory_item_id)
    .is('deleted_at', null)
    .maybeSingle();

  if (existing) {
    // Update existing inventory
    const newQty = existing.quantity + params.quantity;
    await setConfig(supabase, 'app.movement_type', 'received');
    await setConfig(supabase, 'app.movement_reason', params.reason);
    if (params.reference_type) await setConfig(supabase, 'app.movement_reference_type', params.reference_type);
    if (params.reference_id) await setConfig(supabase, 'app.movement_reference_id', params.reference_id);

    const { error } = await supabase
      .from('inventory')
      .update({
        quantity: newQty,
        unit_cost: params.unit_cost || undefined,
        batch_number: params.batch_number || undefined,
        expiry_date: params.expiry_date || undefined,
      })
      .eq('id', existing.id);
    if (error) throw error;
  } else {
    // Create new inventory item (trigger will create 'opening' movement)
    await setConfig(supabase, 'app.movement_type', 'opening');
    await setConfig(supabase, 'app.movement_reason', params.reason);

    const { error } = await supabase
      .from('inventory')
      .insert({
        store_id: params.store_id,
        master_inventory_item_id: params.master_inventory_item_id,
        variant_id: params.variant_id || null,
        quantity: params.quantity,
        unit_cost: params.unit_cost || null,
        batch_number: params.batch_number || null,
        expiry_date: params.expiry_date || null,
        unit: 'unit',
      });
    if (error) throw error;
  }
}

export interface TransferStockParams {
  from_store_id: string;
  to_store_id: string;
  items: { inventory_item_id: string; quantity: number }[];
  status?: 'draft' | 'pending';
  notes?: string;
}

export async function transferStock(params: TransferStockParams) {
  const supabase = createAdminClient();

  if (params.items.length === 0) throw new Error('No items to transfer');

  // 1. Create transfer record (admin client bypasses RLS)
  const totalQty = params.items.reduce((sum, i) => sum + i.quantity, 0);
  const { data: transfer, error: transferErr } = await supabase
    .from('inventory_transfers')
    .insert({
      from_store_id: params.from_store_id,
      to_store_id: params.to_store_id,
      status: params.status || 'pending',
      total_items: params.items.length,
      total_quantity: totalQty,
      notes: params.notes || null,
    })
    .select('id')
    .single();

  if (transferErr) throw transferErr;

  // 2. Process each item
  for (const item of params.items) {
    // Get source inventory
    const { data: source, error: srcErr } = await supabase
      .from('inventory')
      .select('id, quantity, product_id, variant_id, store_id, master_inventory_item_id, unit, unit_cost, batch_number')
      .eq('id', item.inventory_item_id)
      .is('deleted_at', null)
      .maybeSingle();

    if (srcErr) throw srcErr;
    if (!source) throw new Error('Source inventory item not found');
    if (source.store_id !== params.from_store_id) throw new Error('Source item is not in the selected store');
    if (source.quantity < item.quantity) throw new Error('Insufficient stock at source');

    // Create transfer item record
    const { error: itemErr } = await supabase
      .from('inventory_transfer_items')
      .insert({
        transfer_id: transfer.id,
        inventory_id: source.id,
        product_id: source.product_id || null,
        quantity: item.quantity,
        unit: source.unit || 'unit',
        unit_cost: source.unit_cost || null,
        batch_number: source.batch_number || null,
      });
    if (itemErr) throw itemErr;

    // Deduct from source
    await setConfig(supabase, 'app.movement_type', 'transferred_out');
    await setConfig(supabase, 'app.movement_reason', params.notes || 'Transfer out');
    await setConfig(supabase, 'app.movement_reference_type', 'transfer');

    const { error: deductErr } = await supabase
      .from('inventory')
      .update({ quantity: source.quantity - item.quantity })
      .eq('id', source.id);
    if (deductErr) throw deductErr;

    // Find destination
    let destQuery = supabase
      .from('inventory')
      .select('id, quantity')
      .eq('store_id', params.to_store_id)
      .is('deleted_at', null);

    if (source.product_id) {
      destQuery = destQuery.eq('product_id', source.product_id);
    } else if (source.master_inventory_item_id) {
      destQuery = destQuery.eq('master_inventory_item_id', source.master_inventory_item_id);
    }

    const { data: dest } = await destQuery.maybeSingle();

    if (dest) {
      await setConfig(supabase, 'app.movement_type', 'transferred_in');
      await setConfig(supabase, 'app.movement_reason', params.notes || 'Transfer in');
      await setConfig(supabase, 'app.movement_reference_type', 'transfer');

      const { error: addErr } = await supabase
        .from('inventory')
        .update({ quantity: dest.quantity + item.quantity })
        .eq('id', dest.id);
      if (addErr) throw addErr;
    } else {
      await setConfig(supabase, 'app.movement_type', 'transferred_in');
      await setConfig(supabase, 'app.movement_reason', params.notes || 'Transfer in');

      const { error: insertErr } = await supabase
        .from('inventory')
        .insert({
          store_id: params.to_store_id,
          product_id: source.product_id || null,
          master_inventory_item_id: source.master_inventory_item_id || null,
          variant_id: source.variant_id || null,
          quantity: item.quantity,
          unit: source.unit || 'unit',
          unit_cost: source.unit_cost || null,
          batch_number: source.batch_number || null,
        });
      if (insertErr) throw insertErr;
    }
  }
}

export interface WasteStockParams {
  inventory_id: string;
  store_id: string;
  product_id: string;
  variant_id?: string;
  current_quantity: number;
  waste_quantity: number;
  reason: string;
  reason_detail?: string;
}

export async function wasteStock(params: WasteStockParams) {
  const supabase = createAdminClient();

  const newQty = params.current_quantity - params.waste_quantity;
  if (newQty < 0) throw new Error('Cannot waste more than available stock');

  // Determine movement type from reason
  const reasonLower = (params.reason || '').toLowerCase();
  let movementType = 'wasted';
  if (reasonLower === 'damaged') movementType = 'damaged';
  else if (reasonLower === 'expired') movementType = 'expired';

  await setConfig(supabase, 'app.movement_type', movementType);
  await setConfig(supabase, 'app.movement_reason', params.reason_detail || params.reason);

  const { error } = await supabase
    .from('inventory')
    .update({ quantity: newQty })
    .eq('id', params.inventory_id);
  if (error) throw error;
}

// ─── Master Inventory Items ──────────────────────────────────────────────────

export interface MasterInventoryItem {
  id: string;
  category: string;
  code: string;
  name: string;
  unit: string;
  is_active: boolean;
}

export async function checkMasterInventoryTableExists(): Promise<boolean> {
  const supabase = createAdminClient();
  try {
    const { error } = await supabase
      .from('master_inventory_items')
      .select('id', { count: 'exact', head: true });
    if (error?.code === 'PGRST205') return false;
    return true;
  } catch {
    return false;
  }
}

export async function getMasterInventoryItems() {
  const supabase = createAdminClient();
  try {
    const { data, error } = await supabase
      .from('master_inventory_items')
      .select('*')
      .is('deleted_at', null)
      .order('category')
      .order('code');
    if (error) {
      if (error.code === 'PGRST205') {
        console.warn('[getMasterInventoryItems] Table does not exist yet. Run migration 00014.');
        return [];
      }
      console.error('[getMasterInventoryItems]', error.message);
      return [];
    }
    return (data ?? []) as MasterInventoryItem[];
  } catch (err) {
    console.error('[getMasterInventoryItems] Table may not exist:', err);
    return [];
  }
}

export async function addMasterInventoryItem(item: { category: string; code: string; name: string; unit: string }) {
  const supabase = createAdminClient();
  try {
    const { error, data } = await supabase
      .from('master_inventory_items')
      .insert({ category: item.category, code: item.code, name: item.name, unit: item.unit })
      .select('id');
    if (error) {
      console.error('[addMasterInventoryItem] Supabase error:', {
        message: error.message,
        details: error.details,
        hint: error.hint,
        code: error.code,
      });
      if (error.code === 'PGRST205') {
        throw new Error('Inventory master table not found. Please run the database migration first.');
      }
      throw new Error(error.message || 'Failed to add item to database');
    }
    if (!data || data.length === 0) throw new Error('Failed to add item');
    return data[0].id;
  } catch (err) {
    console.error('[addMasterInventoryItem] Exception:', err);
    throw err;
  }
}

export async function updateMasterInventoryItem(id: string, updates: { category?: string; code?: string; name?: string; unit?: string; is_active?: boolean }) {
  const supabase = createAdminClient();
  const { error, data } = await supabase
    .from('master_inventory_items')
    .update(updates)
    .eq('id', id)
    .select('id');
  if (error) throw error;
  if (!data || data.length === 0) throw new Error('Item not found');
}

export async function deleteMasterInventoryItem(id: string) {
  const supabase = createAdminClient();
  const { error, data } = await supabase
    .from('master_inventory_items')
    .update({ deleted_at: new Date().toISOString() })
    .eq('id', id)
    .select('id');
  if (error) throw error;
  if (!data || data.length === 0) throw new Error('Item not found');
}

export async function createStore(params: {
  name: string;
  slug: string;
  store_type?: string;
  timezone?: string;
  phone?: string;
  email?: string;
  street?: string;
  city?: string;
  state?: string;
  zip?: string;
  country?: string;
  opening_date?: string;
  has_dine_in?: boolean;
  has_takeaway?: boolean;
  has_delivery?: boolean;
  has_drive_through?: boolean;
  has_parking?: boolean;
}) {
  const supabase = createAdminClient();
  const clean = Object.fromEntries(
    Object.entries(params).map(([k, v]) => [k, v === '' ? null : v]),
  );
  if (clean.store_type && typeof clean.store_type === 'string') {
    clean.store_type = clean.store_type.toLowerCase();
  }
  if (!clean.country) clean.country = 'IN';
  const { data, error } = await supabase
    .from('stores')
    .insert({ ...clean, is_active: true })
    .select('id')
    .single();
  if (error) throw error;
  return data;
}

export async function updateStore(
  id: string,
  params: Record<string, unknown>,
) {
  const supabase = createAdminClient();
  const clean = Object.fromEntries(
    Object.entries(params).map(([k, v]) => [k, v === '' ? null : v]),
  );
  if (clean.store_type && typeof clean.store_type === 'string') {
    clean.store_type = clean.store_type.toLowerCase();
  }
  const { error } = await supabase.from('stores').update(clean).eq('id', id);
  if (error) throw error;
}

// ─── Cash Module Actions ────────────────────────────────────────────────────

export interface OpenSessionParams {
  register_id: string;
  store_id: string;
  opening_balance: number;
  notes?: string;
}

export async function openCashSession(params: OpenSessionParams) {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from('cash_sessions')
    .insert({
      register_id: params.register_id,
      store_id: params.store_id,
      opening_balance: params.opening_balance,
      notes: params.notes || null,
      status: 'open',
    })
    .select('id')
    .single();
  if (error) throw error;
  return data.id;
}

export async function closeCashSession(sessionId: string) {
  const supabase = createAdminClient();
  const { error } = await supabase
    .from('cash_sessions')
    .update({ status: 'closed', closed_at: new Date().toISOString() })
    .eq('id', sessionId);
  if (error) throw error;
}

export interface CreateCashTransactionParams {
  session_id: string;
  transaction_type: 'opening' | 'expense' | 'withdrawal' | 'bank_deposit' | 'closing' | 'adjustment';
  description: string;
  amount: number;
  balance_after?: number;
  reference_type?: string;
  reference_id?: string;
}

export async function createCashTransaction(params: CreateCashTransactionParams) {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from('cash_transactions')
    .insert({
      session_id: params.session_id,
      transaction_type: params.transaction_type,
      description: params.description,
      amount: params.amount,
      balance_after: params.balance_after ?? null,
      reference_type: params.reference_type ?? null,
      reference_id: params.reference_id ?? null,
    })
    .select('id')
    .single();
  if (error) throw error;
  return data.id;
}

export interface CreateBankDepositParams {
  session_id: string;
  bank_name: string;
  account_number?: string;
  deposit_slip_number?: string;
  deposited_by?: string;
  notes?: string;
  amount: number;
}

export async function createBankDeposit(params: CreateBankDepositParams) {
  const supabase = createAdminClient();

  const txId = await createCashTransaction({
    session_id: params.session_id,
    transaction_type: 'bank_deposit',
    description: `Bank deposit to ${params.bank_name}`,
    amount: -Math.abs(params.amount),
  });

  const { error } = await supabase
    .from('bank_deposits')
    .insert({
      transaction_id: txId,
      bank_name: params.bank_name,
      account_number: params.account_number || null,
      deposit_slip_number: params.deposit_slip_number || null,
      deposited_by: params.deposited_by || null,
      notes: params.notes || null,
    });
  if (error) throw error;
}

export interface CreateCashExpenseParams {
  session_id: string;
  expense_category: string;
  vendor_name?: string;
  receipt_number?: string;
  description?: string;
  amount: number;
}

export async function createCashExpense(params: CreateCashExpenseParams) {
  const supabase = createAdminClient();

  const txId = await createCashTransaction({
    session_id: params.session_id,
    transaction_type: 'expense',
    description: params.description || `${params.expense_category} expense`,
    amount: -Math.abs(params.amount),
  });

  const { error } = await supabase
    .from('cash_expenses')
    .insert({
      transaction_id: txId,
      expense_category: params.expense_category,
      vendor_name: params.vendor_name || null,
      receipt_number: params.receipt_number || null,
    });
  if (error) throw error;
}

export interface CreateWithdrawalParams {
  session_id: string;
  amount: number;
  reason?: string;
  description?: string;
}

export async function createWithdrawal(params: CreateWithdrawalParams) {
  const description = [params.reason, params.description].filter(Boolean).join(' - ') || 'Cash withdrawal';
  await createCashTransaction({
    session_id: params.session_id,
    transaction_type: 'withdrawal',
    description,
    amount: -Math.abs(params.amount),
  });
}

// ─── Supplier Actions ──────────────────────────────────────────────────────

export interface CreateSupplierParams {
  name: string;
  category: string;
  gst_number?: string;
  pan_number?: string;
  payment_terms?: string;
  website?: string;
  tags?: string[];
  notes?: string;
  is_active?: boolean;
  rating?: number;
  street?: string;
  city?: string;
  state?: string;
  zip?: string;
  country?: string;
  latitude?: string;
  longitude?: string;
  bank_name?: string;
  bank_account_holder?: string;
  bank_account_number?: string;
  bank_ifsc?: string;
  credit_limit?: number;
  contacts?: { name: string; email: string; phone: string; is_primary?: boolean; contact_type?: string }[];
}

export async function createSupplier(params: CreateSupplierParams) {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from('suppliers')
    .insert({
      name: params.name,
      category: params.category || null,
      gst_number: params.gst_number || null,
      pan_number: params.pan_number || null,
      payment_terms: params.payment_terms || 'net_30',
      website: params.website || null,
      tags: params.tags || [],
      notes: params.notes || null,
      is_active: params.is_active ?? true,
      rating: params.rating ?? 0,
      street: params.street || null,
      city: params.city || null,
      state: params.state || null,
      zip: params.zip || null,
      country: params.country || 'IN',
      latitude: params.latitude ? parseFloat(params.latitude) : null,
      longitude: params.longitude ? parseFloat(params.longitude) : null,
      bank_name: params.bank_name || null,
      bank_account_holder: params.bank_account_holder || null,
      bank_account_number: params.bank_account_number || null,
      bank_ifsc: params.bank_ifsc || null,
      credit_limit: params.credit_limit || 0,
    })
    .select('id')
    .single();
  if (error) throw error;

  if (params.contacts && params.contacts.length > 0) {
    const contacts = params.contacts.map((c, i) => ({
      supplier_id: data.id,
      full_name: c.name,
      email: c.email || null,
      phone: c.phone || null,
      is_primary: c.is_primary ?? i === 0,
    }));
    const { error: contactsError } = await supabase.from('supplier_contacts').insert(contacts);
    if (contactsError) throw contactsError;
  }

  return data.id;
}

export async function updateSupplier(id: string, params: Record<string, unknown>) {
  const supabase = createAdminClient();
  const clean = Object.fromEntries(
    Object.entries(params).map(([k, v]) => [k, v === '' ? null : v]),
  );
  const { error } = await supabase.from('suppliers').update(clean).eq('id', id);
  if (error) throw error;
}

// ─── Employee Actions ──────────────────────────────────────────────────────

export interface CreateEmployeeParams {
  email: string;
  full_name: string;
  role: string;
  job_title?: string;
  hire_date?: string;
  hourly_rate?: number;
  salary?: number;
  notes?: string;
  phone?: string;
  date_of_birth?: string;
  address?: string;
  emergency_contact?: string;
  emergency_phone?: string;
  primary_store_id?: string;
  additional_store_ids?: string[];
}

export async function createEmployee(params: CreateEmployeeParams) {
  const supabase = createAdminClient();

  const tempPassword = Math.random().toString(36).slice(-12) + 'A1!';
  const { data: authData, error: authError } = await supabase.auth.admin.createUser({
    email: params.email,
    password: tempPassword,
    email_confirm: true,
    user_metadata: { full_name: params.full_name },
  });
  if (authError) throw authError;
  const userId = authData.user.id;

  const { error: profileError } = await supabase
    .from('profiles')
    .insert({
      id: userId,
      full_name: params.full_name,
      role: params.role,
      phone: params.phone || null,
    });
  if (profileError) throw profileError;

  const storeId = params.primary_store_id || params.additional_store_ids?.[0];
  if (!storeId) throw new Error('At least one store assignment is required');

  const { data: empData, error: empError } = await supabase
    .from('employees')
    .insert({
      profile_id: userId,
      store_id: storeId,
      email: params.email,
      phone: params.phone || null,
      role: params.role,
      job_title: params.job_title || null,
      hire_date: params.hire_date || null,
      hourly_rate: params.hourly_rate || null,
      salary: params.salary || null,
      notes: params.notes || null,
      date_of_birth: params.date_of_birth || null,
      address: params.address || null,
      emergency_contact: params.emergency_contact || null,
      emergency_phone: params.emergency_phone || null,
      is_active: true,
      invitation_status: 'pending',
    })
    .select('id')
    .single();
  if (empError) throw empError;

  const empId = empData.id;

  if (params.additional_store_ids && params.additional_store_ids.length > 0) {
    const storeInserts = params.additional_store_ids.map((storeId) => ({
      employee_id: empId,
      store_id: storeId,
      is_primary: false,
    }));
    const { error: storesError } = await supabase.from('employee_stores').insert(storeInserts);
    if (storesError) throw storesError;
  }

  return userId;
}

export async function updateEmployee(id: string, params: Record<string, unknown>) {
  const supabase = createAdminClient();
  const clean = Object.fromEntries(
    Object.entries(params).map(([k, v]) => [k, v === '' ? null : v]),
  );
  const { error } = await supabase.from('employees').update(clean).eq('id', id);
  if (error) throw error;
}

export async function updateEmployeeStores(
  employeeId: string,
  primaryStoreId: string,
  additionalStoreIds: string[],
) {
  const supabase = createAdminClient();
  const { error: delError } = await supabase
    .from('employee_stores')
    .delete()
    .eq('employee_id', employeeId);
  if (delError) throw delError;

  if (primaryStoreId) {
    const { error: primaryError } = await supabase
      .from('employee_stores')
      .insert({ employee_id: employeeId, store_id: primaryStoreId, is_primary: true });
    if (primaryError) throw primaryError;
  }

  if (additionalStoreIds.length > 0) {
    const inserts = additionalStoreIds.map((storeId) => ({
      employee_id: employeeId,
      store_id: storeId,
      is_primary: false,
    }));
    const { error: addError } = await supabase.from('employee_stores').insert(inserts);
    if (addError) throw addError;
  }
}

export async function updateEmployeeShifts(
  employeeId: string,
  shifts: { day_of_week: string; start_time: string; end_time: string; is_recurring: boolean }[],
) {
  const supabase = createAdminClient();
  const { error: delError } = await supabase
    .from('employee_shifts')
    .delete()
    .eq('employee_id', employeeId);
  if (delError) throw delError;

  if (shifts.length > 0) {
    const inserts = shifts.map((s) => ({
      employee_id: employeeId,
      day_of_week: s.day_of_week,
      start_time: s.start_time,
      end_time: s.end_time,
      is_recurring: s.is_recurring,
    }));
    const { error: insError } = await supabase.from('employee_shifts').insert(inserts);
    if (insError) throw insError;
  }
}

// ─── Settings Actions ────────────────────────────────────────────────────────

export async function updateOrganization(id: string, updates: Record<string, unknown>) {
  const supabase = createAdminClient();
  const clean = Object.fromEntries(
    Object.entries(updates).map(([k, v]) => [k, v === '' ? null : v]),
  );
  const { error } = await supabase.from('organizations').update(clean).eq('id', id);
  if (error) throw error;
}

export async function upsertTaxRate(params: {
  id?: string;
  organization_id: string;
  name: string;
  code: string;
  rate: number;
  type: string;
  is_default: boolean;
  effective_from: string;
  effective_to?: string;
}) {
  const supabase = createAdminClient();
  if (params.id) {
    const { error } = await supabase
      .from('tax_rates')
      .update({
        name: params.name,
        code: params.code,
        rate: params.rate,
        type: params.type,
        is_default: params.is_default,
        effective_from: params.effective_from,
        effective_to: params.effective_to || null,
      })
      .eq('id', params.id);
    if (error) throw error;
  } else {
    const { error } = await supabase.from('tax_rates').insert({
      organization_id: params.organization_id,
      name: params.name,
      code: params.code,
      rate: params.rate,
      type: params.type,
      is_default: params.is_default,
      is_active: true,
      effective_from: params.effective_from,
      effective_to: params.effective_to || null,
    });
    if (error) throw error;
  }
}

export async function toggleTaxRateActive(id: string, is_active: boolean) {
  const supabase = createAdminClient();
  const { error } = await supabase.from('tax_rates').update({ is_active }).eq('id', id);
  if (error) throw error;
}

export async function setDefaultTaxRate(organization_id: string, except_id: string) {
  const supabase = createAdminClient();
  const { error } = await supabase
    .from('tax_rates')
    .update({ is_default: false })
    .eq('organization_id', organization_id)
    .neq('id', except_id);
  if (error) throw error;
}

export async function createRole(params: {
  organization_id: string;
  name: string;
  slug: string;
  description: string;
}) {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from('roles')
    .insert({
      organization_id: params.organization_id,
      name: params.name,
      slug: params.slug,
      description: params.description,
      is_system: false,
      priority: 10,
    })
    .select('id')
    .single();
  if (error) throw error;
  return data.id;
}

export async function deleteRole(id: string) {
  const supabase = createAdminClient();
  await supabase.from('role_permissions').delete().eq('role_id', id);
  const { error } = await supabase.from('roles').delete().eq('id', id);
  if (error) throw error;
}

export async function assignPermissionsToRole(roleId: string, permissionIds: string[]) {
  const supabase = createAdminClient();
  await supabase.from('role_permissions').delete().eq('role_id', roleId);
  if (permissionIds.length > 0) {
    const { error } = await supabase
      .from('role_permissions')
      .insert(permissionIds.map((pid) => ({ role_id: roleId, permission_id: pid })));
    if (error) throw error;
  }
}

export async function saveBackupConfig(params: {
  organization_id: string;
  frequency: string;
  retention_days: number;
  backup_type: string;
  include_media: boolean;
  time_of_day: string;
  is_active: boolean;
}) {
  const supabase = createAdminClient();
  const { data: existing } = await supabase
    .from('backup_configs')
    .select('id')
    .eq('organization_id', params.organization_id)
    .maybeSingle();
  if (existing) {
    const { error } = await supabase
      .from('backup_configs')
      .update(params)
      .eq('id', existing.id);
    if (error) throw error;
  } else {
    const { error } = await supabase.from('backup_configs').insert(params);
    if (error) throw error;
  }
}

export async function markReconciliationStatus(id: string, status: string) {
  const supabase = createAdminClient();
  const { error } = await supabase.from('daily_reconciliation').update({ status }).eq('id', id);
  if (error) throw error;
}

export async function markRootCauseResolved(id: string) {
  const supabase = createAdminClient();
  const { error } = await supabase
    .from('root_cause_analyses')
    .update({ status: 'Resolved', resolution_date: new Date().toISOString().split('T')[0] })
    .eq('id', id);
  if (error) throw error;
}

// ─── Customer Actions ──────────────────────────────────────────────────────

export async function createCustomer(params: {
  full_name: string;
  email?: string;
  phone?: string;
  notes?: string;
  customer_group?: string;
}) {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from('customers')
    .insert({
      full_name: params.full_name,
      email: params.email || null,
      phone: params.phone || null,
      notes: params.notes || null,
      customer_group: params.customer_group || 'regular',
    })
    .select('id')
    .single();
  if (error) throw error;
  return data;
}

export async function updateCustomer(id: string, params: Record<string, unknown>) {
  const supabase = createAdminClient();
  const clean = Object.fromEntries(
    Object.entries(params).map(([k, v]) => [k, v === '' ? null : v]),
  );
  const { error } = await supabase.from('customers').update(clean).eq('id', id);
  if (error) throw error;
}

// ─── Order Actions ─────────────────────────────────────────────────────────

export async function createOrder(params: {
  store_id: string;
  customer_id?: string;
  notes?: string;
  advance_amount?: number;
  items: { product_id?: string; product_name: string; quantity: number; unit_price: number }[];
}) {
  const supabase = createAdminClient();

  const subtotal = params.items.reduce((sum, item) => sum + item.quantity * item.unit_price, 0);

  const { data: order, error: orderError } = await supabase
    .from('orders')
    .insert({
      store_id: params.store_id,
      customer_id: params.customer_id || null,
      status: 'pending',
      subtotal,
      tax: 0,
      discount: 0,
      total: subtotal,
      notes: params.notes || null,
    })
    .select('id')
    .single();
  if (orderError) throw orderError;

  if (params.items.length > 0) {
    const orderItems = params.items.map((item) => ({
      order_id: order.id,
      product_id: item.product_id || null,
      product_name: item.product_name,
      quantity: item.quantity,
      unit_price: item.unit_price,
      subtotal: item.quantity * item.unit_price,
    }));
    const { error: itemsError } = await supabase.from('order_items').insert(orderItems);
    if (itemsError) throw itemsError;
  }

  if (params.advance_amount && params.advance_amount > 0) {
    const { error: paymentError } = await supabase.from('order_payments').insert({
      order_id: order.id,
      payment_method: 'cash',
      payment_status: 'completed',
      amount: params.advance_amount,
    });
    if (paymentError) throw paymentError;
  }

  await supabase.from('order_status_history').insert({
    order_id: order.id,
    from_status: null,
    to_status: 'pending',
  });

  if (params.customer_id) {
    try {
      const { data: customer } = await supabase
        .from('customers')
        .select('total_orders, total_spent')
        .eq('id', params.customer_id)
        .single();

      await supabase
        .from('customers')
        .update({
          total_orders: (customer?.total_orders ?? 0) + 1,
          total_spent: (customer?.total_spent ?? 0) + subtotal,
        })
        .eq('id', params.customer_id);
    } catch {
      // Best-effort: don't fail order creation if stats update fails
    }
  }

  return order;
}

const validStatusTransitions: Record<string, string[]> = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['preparing', 'cancelled'],
  preparing: ['ready', 'cancelled'],
  ready: ['completed'],
  completed: [],
  cancelled: [],
  refunded: [],
};

export async function updateOrderStatus(id: string, status: string) {
  const supabase = createAdminClient();

  const { data: current } = await supabase
    .from('orders')
    .select('status')
    .eq('id', id)
    .single();

  if (current) {
    const allowed = validStatusTransitions[current.status];
    if (!allowed || !allowed.includes(status)) {
      throw new Error(`Cannot transition from "${current.status}" to "${status}"`);
    }
  }

  const { error } = await supabase
    .from('orders')
    .update({ status })
    .eq('id', id);
  if (error) throw error;

  await supabase.from('order_status_history').insert({
    order_id: id,
    from_status: current?.status || null,
    to_status: status,
  });
}

export async function updateOrder(id: string, params: Record<string, unknown>) {
  const supabase = createAdminClient();
  const { error } = await supabase.from('orders').update(params).eq('id', id);
  if (error) throw error;
}

export async function deleteOrder(id: string) {
  const supabase = createAdminClient();
  const { error } = await supabase
    .from('orders')
    .update({ deleted_at: new Date().toISOString() })
    .eq('id', id);
  if (error) throw error;
}
