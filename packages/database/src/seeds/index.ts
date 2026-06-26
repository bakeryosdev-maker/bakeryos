import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
);

async function seed() {
  console.log('Seeding database...');

  // Insert categories first (products need category_id UUID FK)
  const { data: categories } = await supabase
    .from('categories')
    .upsert([
      { name: 'Bread', slug: 'bread', sort_order: 1 },
      { name: 'Pastry', slug: 'pastry', sort_order: 2 },
      { name: 'Cake', slug: 'cake', sort_order: 3 },
      { name: 'Cookie', slug: 'cookie', sort_order: 4 },
      { name: 'Beverage', slug: 'beverage', sort_order: 5 },
    ], { onConflict: 'slug' })
    .select();

  console.log(`Created ${categories?.length ?? 0} categories`);

  const categoryMap: Record<string, string> = {};
  for (const cat of categories ?? []) {
    categoryMap[cat.slug] = cat.id;
  }

  // Insert stores
  const { data: stores } = await supabase
    .from('stores')
    .upsert([
      { name: 'Main Bakery', slug: 'main-bakery' },
      { name: 'Downtown Cafe', slug: 'downtown-cafe' },
    ], { onConflict: 'slug' })
    .select();

  console.log(`Created ${stores?.length ?? 0} stores`);

  const storeId = stores?.[0]?.id;
  if (!storeId) {
    console.error('No stores created, aborting product seed');
    return;
  }

  // Insert products with correct column names
  const { data: products } = await supabase
    .from('products')
    .upsert([
      { store_id: storeId, name: 'Sourdough Bread', slug: 'sourdough-bread', category_id: categoryMap['bread'], price: 5.99, cost: 2.50 },
      { store_id: storeId, name: 'Croissant', slug: 'croissant', category_id: categoryMap['pastry'], price: 3.49, cost: 1.20 },
      { store_id: storeId, name: 'Chocolate Cake', slug: 'chocolate-cake', category_id: categoryMap['cake'], price: 24.99, cost: 8.00 },
      { store_id: storeId, name: 'Chocolate Chip Cookie', slug: 'chocolate-chip-cookie', category_id: categoryMap['cookie'], price: 1.99, cost: 0.50 },
      { store_id: storeId, name: 'Blueberry Muffin', slug: 'blueberry-muffin', category_id: categoryMap['pastry'], price: 2.99, cost: 1.00 },
    ], { onConflict: 'store_id,slug' })
    .select();

  console.log(`Created ${products?.length ?? 0} products`);

  // Insert sample customers
  const { data: customers } = await supabase
    .from('customers')
    .insert([
      { full_name: 'Alice Johnson', email: 'alice@example.com', phone: '+1-555-0101' },
      { full_name: 'Bob Smith', email: 'bob@example.com', phone: '+1-555-0102' },
    ])
    .select();

  console.log(`Created ${customers?.length ?? 0} customers`);

  console.log('Seeding complete!');
}

seed()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(() => process.exit(0));
