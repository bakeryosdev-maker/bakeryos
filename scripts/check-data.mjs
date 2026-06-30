import pg from 'pg';
const { Client } = pg;

const client = new Client({
  host: 'db.zdozlpkpzvimiarcqcgh.supabase.co',
  port: 5432,
  user: 'postgres',
  password: 'Swamynathan@1990',
  database: 'postgres',
  ssl: { rejectUnauthorized: false },
});

async function run() {
  await client.connect();

  const queries = [
    { label: 'a. count inventory (non-deleted)', sql: 'SELECT count(*) FROM inventory WHERE deleted_at IS NULL;' },
    { label: 'b. count inventory_movements', sql: 'SELECT count(*) FROM inventory_movements;' },
    { label: 'c. inventory_movements LIMIT 10', sql: 'SELECT * FROM inventory_movements LIMIT 10;' },
    { label: 'd. count inventory_transfers (non-deleted)', sql: 'SELECT count(*) FROM inventory_transfers WHERE deleted_at IS NULL;' },
    { label: 'e. inventory_transfers LIMIT 10', sql: 'SELECT * FROM inventory_transfers LIMIT 10;' },
    { label: 'f. count inventory_counts (non-deleted)', sql: 'SELECT count(*) FROM inventory_counts WHERE deleted_at IS NULL;' },
    { label: 'g. inventory_counts LIMIT 10', sql: 'SELECT * FROM inventory_counts LIMIT 10;' },
    { label: 'h. inventory sample LIMIT 5', sql: 'SELECT id, store_id, product_id, quantity, unit FROM inventory WHERE deleted_at IS NULL LIMIT 5;' },
    { label: 'i. inventory_movements detail LIMIT 10', sql: 'SELECT id, inventory_id, store_id, product_id, movement_type, quantity, quantity_before, quantity_after FROM inventory_movements LIMIT 10;' },
    { label: 'j. check trigger trg_inventory_track_movement', sql: "SELECT trigger_name FROM information_schema.triggers WHERE trigger_name = 'trg_inventory_track_movement';" },
  ];

  for (const q of queries) {
    console.log(`\n=== ${q.label} ===`);
    console.log(`SQL: ${q.sql}`);
    try {
      const res = await client.query(q.sql);
      console.log(`Rows: ${res.rowCount}`);
      console.table(res.rows);
    } catch (err) {
      console.error(`ERROR: ${err.message}`);
    }
  }

  await client.end();
  console.log('\nDone. Connection closed.');
}

run().catch(err => { console.error('Fatal:', err); process.exit(1); });
