import { getProducts } from '@/lib/supabase/queries';
import ProductsList from './products-list';

export default async function ProductsPage() {
  const products = await getProducts();

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-foreground">Products</h2>
      <ProductsList products={products} />
    </div>
  );
}
