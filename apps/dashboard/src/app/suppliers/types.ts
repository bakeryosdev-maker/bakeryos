export interface Supplier {
  id: string;
  supplier_code: string;
  name: string;
  category: string | null;
  contact_name: string | null;
  email: string | null;
  phone: string | null;
  gst_number: string | null;
  payment_terms: string | null;
  is_active: boolean;
}
