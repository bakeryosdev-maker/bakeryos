'use server';

import { createClient } from '@supabase/supabase-js';

function createAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } },
  );
}

// ─── Batches ────────────────────────────────────────────────────────────────

export async function createBatch(data: {
  store_id: string;
  recipe_id: string;
  production_date: string;
  quantity: number;
  yield_unit: string;
  notes?: string;
}) {
  const supabase = createAdminClient();
  const { error, data: result } = await supabase
    .from('production_batches')
    .insert({
      store_id: data.store_id,
      recipe_id: data.recipe_id,
      production_date: data.production_date,
      quantity: data.quantity,
      yield_unit: data.yield_unit,
      notes: data.notes || null,
      status: 'planned',
    })
    .select('id')
    .single();
  if (error) throw error;
  return result.id;
}

export async function updateBatchStatus(
  batchId: string,
  status: 'planned' | 'in_progress' | 'completed' | 'cancelled',
) {
  const supabase = createAdminClient();
  const updates: Record<string, unknown> = { status };
  if (status === 'in_progress') updates.started_at = new Date().toISOString();
  if (status === 'completed') updates.completed_at = new Date().toISOString();
  const { error } = await supabase
    .from('production_batches')
    .update(updates)
    .eq('id', batchId);
  if (error) throw error;
}

export async function updateBatchIngredientActuals(
  batchId: string,
  ingredients: { id: string; actual_quantity: number }[],
) {
  const supabase = createAdminClient();
  for (const ing of ingredients) {
    const { error } = await supabase
      .from('batch_ingredients')
      .update({ actual_quantity: ing.actual_quantity })
      .eq('id', ing.id);
    if (error) throw error;
  }
}

// ─── Ingredients ────────────────────────────────────────────────────────────

export async function createIngredient(data: {
  organization_id?: string;
  name: string;
  sku?: string;
  category?: string;
  unit: string;
  cost_per_unit?: number;
  stock_quantity?: number;
  minimum_stock?: number;
  is_active?: boolean;
}) {
  const supabase = createAdminClient();
  const { error, data: result } = await supabase
    .from('ingredients')
    .insert({
      organization_id: data.organization_id || null,
      name: data.name,
      sku: data.sku || null,
      category: data.category || null,
      unit: data.unit,
      cost_per_unit: data.cost_per_unit || 0,
      stock_quantity: data.stock_quantity || 0,
      minimum_stock: data.minimum_stock || 0,
      is_active: data.is_active ?? true,
    })
    .select('id')
    .single();
  if (error) throw error;
  return result.id;
}

export async function updateIngredient(
  id: string,
  data: {
    name?: string;
    sku?: string;
    category?: string;
    unit?: string;
    cost_per_unit?: number;
    stock_quantity?: number;
    minimum_stock?: number;
    is_active?: boolean;
  },
) {
  const supabase = createAdminClient();
  const { error } = await supabase
    .from('ingredients')
    .update(data)
    .eq('id', id);
  if (error) throw error;
}

// ─── Dispatches ─────────────────────────────────────────────────────────────

export async function createDispatch(data: {
  store_id: string;
  destination_store_id: string;
  dispatched_at?: string;
  notes?: string;
  items: { product_id?: string; batch_id?: string; quantity: number }[];
}) {
  const supabase = createAdminClient();
  const { error: dispatchErr, data: dispatch } = await supabase
    .from('dispatches')
    .insert({
      store_id: data.store_id,
      destination_store_id: data.destination_store_id,
      status: 'pending',
      dispatched_at: data.dispatched_at || new Date().toISOString(),
      notes: data.notes || null,
    })
    .select('id')
    .single();
  if (dispatchErr) throw dispatchErr;

  for (const item of data.items) {
    const { error: itemErr } = await supabase
      .from('dispatch_items')
      .insert({
        dispatch_id: dispatch.id,
        product_id: item.product_id || null,
        batch_id: item.batch_id || null,
        quantity: item.quantity,
      });
    if (itemErr) throw itemErr;
  }

  return dispatch.id;
}

export async function updateDispatchStatus(
  dispatchId: string,
  status: string,
) {
  const supabase = createAdminClient();
  const { error } = await supabase
    .from('dispatches')
    .update({ status })
    .eq('id', dispatchId);
  if (error) throw error;
}

export async function createDispatchReceipt(data: {
  dispatch_id: string;
  received_by?: string;
  status: string;
  notes?: string;
}) {
  const supabase = createAdminClient();
  const { error } = await supabase
    .from('dispatch_receipts')
    .insert({
      dispatch_id: data.dispatch_id,
      received_by: data.received_by || null,
      received_at: new Date().toISOString(),
      status: data.status,
      notes: data.notes || null,
    });
  if (error) throw error;

  const dispatchStatus = data.status === 'received' ? 'delivered' : data.status === 'partially_received' ? 'delivered' : data.status;
  const { error: updErr } = await supabase
    .from('dispatches')
    .update({ status: dispatchStatus })
    .eq('id', data.dispatch_id);
  if (updErr) throw updErr;
}
