export interface Product {
  id: string;
  store_id: string;
  category_id: string | null;
  name: string;
  slug: string;
  description: string | null;
  sku: string | null;
  price: number;
  cost: number | null;
  image_url: string | null;
  is_active: boolean;
  is_featured: boolean;
  category: { id: string; name: string; slug: string } | null;
}
