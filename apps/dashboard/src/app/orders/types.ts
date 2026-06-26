export interface Order {
  id: string;
  store_id: string;
  customer_id: string | null;
  status: string;
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  notes: string | null;
  created_at: string;
  updated_at: string;
  customer: { id: string; full_name: string } | null;
  store: { id: string; name: string } | null;
}
