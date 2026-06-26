export interface StoreData {
  id: string;
  name: string;
  slug: string;
  store_type: string | null;
  city: string | null;
  state: string | null;
  phone: string | null;
  email: string | null;
  timezone: string;
  is_active: boolean;
  address: string | null;
}
