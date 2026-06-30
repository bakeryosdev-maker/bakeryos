import { getProducts } from '@/lib/supabase/queries';
import ProductsList from './products-list';

async function safe<T>(fn: () => Promise<T>, fallback: T): Promise<T> {
  try { return await fn(); } catch { return fallback; }
}

export default async function ProductsPage() {
  const products = await safe(() => getProducts(), []);

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-foreground">Products</h2>
      <ProductsList products={products} />
    </div>
  );
}
