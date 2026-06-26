import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceKey) {
  console.error('Error: NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY environment variables are required.');
  console.error('Copy .env.example to .env and fill in your Supabase credentials.');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceKey);

// Tables ordered for deletion (child tables first, then parents)
const ALL_TABLES = [
  'backup_history', 'backup_configs', 'audit_logs', 'role_permissions', 'roles', 'permissions',
  'notification_templates', 'notification_preferences',
  'health_score_log', 'root_cause_analyses', 'reconciliation_cash', 'reconciliation_freebies',
  'reconciliation_consumption', 'reconciliation_waste', 'reconciliation_stock_items', 'daily_reconciliation',
  'cash_differences', 'bank_deposits', 'cash_expenses', 'cash_transactions', 'cash_sessions', 'cash_registers',
  'dispatch_receipts', 'dispatch_items', 'dispatches', 'production_variances', 'production_costs',
  'batch_ingredients', 'production_batches', 'ingredients',
  'inventory_closing_stock', 'inventory_count_items', 'inventory_counts', 'inventory_transfer_items',
  'inventory_transfers', 'inventory_batches', 'inventory_movements', 'inventory',
  'supplier_rating_history', 'supplier_contacts', 'supplier_order_items', 'supplier_orders', 'suppliers',
  'product_nutrition', 'product_images', 'product_variants', 'product_tags', 'tags', 'categories',
  'employee_stores', 'employee_time_entries', 'employee_shifts', 'employees',
  'customer_addresses', 'customers',
  'order_status_history', 'order_payments', 'order_items', 'orders',
  'recipe_ingredients', 'recipes',
  'store_hours',
  'notifications', 'user_sessions', 'activity_log', 'profiles', 'stores',
  'products', 'organizations',
];

async function truncateAll() {
  console.log('Truncating all tables...');
  for (const table of ALL_TABLES) {
    const { error } = await supabase.from(table).delete().neq('id', '00000000-0000-0000-0000-000000000000');
    if (error && !error.message.includes('does not exist') && !error.message.includes('Could not find')) {
      console.log(`  ${table}: ${error.message}`);
    } else {
      console.log(`  ✓ ${table} cleared`);
    }
  }
}

async function seedStores() {
  const { data, error } = await supabase.from('stores').insert([
    { name: 'Main Bakery', slug: 'main-bakery', timezone: 'America/New_York', is_active: true },
    { name: 'Downtown Cafe', slug: 'downtown-cafe', timezone: 'America/New_York', is_active: true },
    { name: 'Brooklyn Bakehouse', slug: 'brooklyn-bakehouse', timezone: 'America/New_York', is_active: true },
  ]).select();
  if (error) throw new Error(`Stores seed failed: ${error.message}`);
  console.log(`  ✓ ${data.length} stores created`);
  return data;
}

async function seedCategories(stores) {
  const { data, error } = await supabase.from('categories').insert([
    { name: 'Bread', slug: 'bread', description: 'Freshly baked breads', sort_order: 1 },
    { name: 'Pastry', slug: 'pastry', description: 'Buttery pastries and croissants', sort_order: 2 },
    { name: 'Cake', slug: 'cake', description: 'Celebration cakes and tortes', sort_order: 3 },
    { name: 'Cookie', slug: 'cookie', description: 'Cookies and bars', sort_order: 4 },
    { name: 'Pie', slug: 'pie', description: 'Sweet and savory pies', sort_order: 5 },
  ]).select();
  if (error) throw new Error(`Categories seed failed: ${error.message}`);
  console.log(`  ✓ ${data.length} categories created`);
  return data;
}

async function seedProducts(stores, categories) {
  const products = [
    { store_id: stores[0].id, category_id: categories[0].id, name: 'Sourdough Bread', slug: 'sourdough-bread', price: 5.99, cost: 2.50, description: 'Traditional sourdough with 24-hour fermentation' },
    { store_id: stores[0].id, category_id: categories[1].id, name: 'Croissant', slug: 'croissant', price: 3.49, cost: 1.20, description: 'Classic French butter croissant' },
    { store_id: stores[0].id, category_id: categories[2].id, name: 'Chocolate Cake', slug: 'chocolate-cake', price: 24.99, cost: 8.00, description: 'Rich Belgian chocolate layer cake' },
    { store_id: stores[0].id, category_id: categories[3].id, name: 'Chocolate Chip Cookie', slug: 'chocolate-chip-cookie', price: 1.99, cost: 0.50, description: 'Chewy cookies with dark chocolate chips' },
    { store_id: stores[0].id, category_id: categories[1].id, name: 'Blueberry Muffin', slug: 'blueberry-muffin', price: 2.99, cost: 1.00, description: 'Fresh blueberry streusel muffin' },
    { store_id: stores[1].id, category_id: categories[0].id, name: 'Baguette', slug: 'baguette', price: 4.49, cost: 1.80, description: 'Crispy French baguette' },
    { store_id: stores[1].id, category_id: categories[1].id, name: 'Cinnamon Roll', slug: 'cinnamon-roll', price: 3.99, cost: 1.50, description: 'Soft cinnamon roll with cream cheese icing' },
    { store_id: stores[1].id, category_id: categories[2].id, name: 'Cheesecake', slug: 'cheesecake', price: 22.99, cost: 7.50, description: 'New York style cheesecake' },
    { store_id: stores[2].id, category_id: categories[3].id, name: 'Brownie', slug: 'brownie', price: 2.49, cost: 0.80, description: 'Fudgy dark chocolate brownie' },
    { store_id: stores[2].id, category_id: categories[4].id, name: 'Apple Pie', slug: 'apple-pie', price: 18.99, cost: 6.00, description: 'Classic apple pie with lattice crust' },
  ];
  const { data, error } = await supabase.from('products').insert(products).select();
  if (error) throw new Error(`Products seed failed: ${error.message}`);
  console.log(`  ✓ ${data.length} products created`);
  return data;
}

async function seedCustomers() {
  const { data, error } = await supabase.from('customers').insert([
    { full_name: 'Alice Johnson', email: 'alice@example.com', phone: '+1-555-0101', customer_group: 'regular' },
    { full_name: 'Bob Smith', email: 'bob@example.com', phone: '+1-555-0102', customer_group: 'vip' },
    { full_name: 'Carol Davis', email: 'carol@example.com', phone: '+1-555-0103', customer_group: 'regular' },
    { full_name: 'David Wilson', email: 'david@example.com', phone: '+1-555-0104', customer_group: 'wholesale' },
    { full_name: 'Eve Martinez', email: 'eve@example.com', phone: '+1-555-0105', customer_group: 'regular' },
  ]).select();
  if (error) throw new Error(`Customers seed failed: ${error.message}`);
  console.log(`  ✓ ${data.length} customers created`);
  return data;
}

async function seedSuppliers() {
  const { data, error } = await supabase.from('suppliers').insert([
    { name: 'Flour & Grain Co.', contact_name: 'John Miller', email: 'orders@flourgrain.com', phone: '+1-555-2001', payment_terms: 'net_30' },
    { name: 'Dairy Fresh Supplies', contact_name: 'Sarah Cream', email: 'sarah@dairyfresh.com', phone: '+1-555-2002', payment_terms: 'net_15' },
    { name: 'Sweet Tooth Ingredients', contact_name: 'Mark Sugar', email: 'mark@sweettooth.com', phone: '+1-555-2003', payment_terms: 'net_30' },
  ]).select();
  if (error) throw new Error(`Suppliers seed failed: ${error.message}`);
  console.log(`  ✓ ${data.length} suppliers created`);
  return data;
}

async function seedInventory(stores, products) {
  const items = [];
  for (const store of stores) {
    for (const product of products.filter(p => p.store_id === store.id)) {
      items.push({
        store_id: store.id,
        product_id: product.id,
        quantity: Math.floor(Math.random() * 50) + 10,
        unit: 'unit',
        low_stock_threshold: 10,
      });
    }
  }
  if (items.length === 0) return [];
  const { data, error } = await supabase.from('inventory').insert(items).select();
  if (error) throw new Error(`Inventory seed failed: ${error.message}`);
  console.log(`  ✓ ${data.length} inventory records created`);
  return data;
}

async function seedOrders(stores, products, customers) {
  const { data: orders, error: orderErr } = await supabase.from('orders').insert([
    { store_id: stores[0].id, customer_id: customers[0].id, status: 'completed', subtotal: 9.48, tax: 0.76, discount: 0, total: 10.24 },
    { store_id: stores[0].id, customer_id: customers[1].id, status: 'completed', subtotal: 28.48, tax: 2.28, discount: 2.00, total: 28.76 },
    { store_id: stores[1].id, customer_id: customers[2].id, status: 'completed', subtotal: 8.48, tax: 0.68, discount: 0, total: 9.16 },
    { store_id: stores[2].id, status: 'pending', subtotal: 5.49, tax: 0.44, discount: 0, total: 5.93 },
  ]).select();
  if (orderErr) throw new Error(`Orders seed failed: ${orderErr.message}`);
  console.log(`  ✓ ${orders.length} orders created`);
  return orders;
}

async function seedOrderItems(orders, products) {
  const items = [];
  items.push({ order_id: orders[0].id, product_id: products[0].id, product_name: 'Sourdough Bread', quantity: 1, unit_price: 5.99, subtotal: 5.99 });
  items.push({ order_id: orders[0].id, product_id: products[0].id, product_name: 'Chocolate Chip Cookie', quantity: 1, unit_price: 1.99, subtotal: 1.99 });
  items.push({ order_id: orders[0].id, product_id: products[0].id, product_name: 'Blueberry Muffin', quantity: 1, unit_price: 2.99, subtotal: 2.99 });
  items.push({ order_id: orders[1].id, product_id: products[0].id, product_name: 'Chocolate Cake', quantity: 1, unit_price: 24.99, subtotal: 24.99 });
  items.push({ order_id: orders[1].id, product_id: products[0].id, product_name: 'Croissant', quantity: 1, unit_price: 3.49, subtotal: 3.49 });
  items.push({ order_id: orders[2].id, product_id: products[0].id, product_name: 'Croissant', quantity: 2, unit_price: 3.49, subtotal: 6.98 });
  items.push({ order_id: orders[2].id, product_id: products[0].id, product_name: 'Blueberry Muffin', quantity: 1, unit_price: 2.99, subtotal: 2.99 });
  items.push({ order_id: orders[3].id, product_id: products[0].id, product_name: 'Baguette', quantity: 1, unit_price: 4.49, subtotal: 4.49 });

  const { data, error } = await supabase.from('order_items').insert(items).select();
  if (error) throw new Error(`Order items seed failed: ${error.message}`);
  console.log(`  ✓ ${data.length} order items created`);
}

async function main() {
  console.log('=== BakeryOS Database Reset & Seed ===\n');

  await truncateAll();

  console.log('\nSeeding data...');
  const stores = await seedStores();
  const categories = await seedCategories(stores);
  const products = await seedProducts(stores, categories);
  const customers = await seedCustomers();
  const suppliers = await seedSuppliers();
  const inventory = await seedInventory(stores, products);
  const orders = await seedOrders(stores, products, customers);
  await seedOrderItems(orders, products);

  console.log('\n=== Seed Complete ===');
  console.log(`  Stores:       ${stores.length}`);
  console.log(`  Categories:   ${categories.length}`);
  console.log(`  Products:     ${products.length}`);
  console.log(`  Customers:    ${customers.length}`);
  console.log(`  Suppliers:    ${suppliers.length}`);
  console.log(`  Inventory:    ${inventory.length}`);
  console.log(`  Orders:       ${orders.length}`);
}

main().catch((err) => {
  console.error('\nFailed:', err.message);
  process.exit(1);
});
