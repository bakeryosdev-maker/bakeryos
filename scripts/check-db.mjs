const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceKey) {
  console.error('Error: NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY environment variables are required.');
  console.error('Copy .env.example to .env and fill in your Supabase credentials.');
  process.exit(1);
}

async function query(sql) {
  const res = await fetch(`${supabaseUrl}/rest/v1/rpc/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'apikey': serviceKey,
      'Authorization': `Bearer ${serviceKey}`,
    },
    body: JSON.stringify({ query: sql }),
  });
  const text = await res.text();
  try { return JSON.parse(text); } catch { return text; }
}

// Try direct SQL endpoint
async function querySql(sql) {
  const res = await fetch(`${supabaseUrl}/sql`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'apikey': serviceKey,
      'Authorization': `Bearer ${serviceKey}`,
    },
    body: JSON.stringify({ query: sql }),
  });
  const text = await res.text();
  console.log('Status:', res.status);
  try { return JSON.parse(text); } catch { return text; }
}

const sql = "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' ORDER BY table_name";
const result = await querySql(sql);
console.log(result);
