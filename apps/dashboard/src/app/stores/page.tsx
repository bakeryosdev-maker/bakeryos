import { getStores } from '@/lib/supabase/queries';
import StoresList from './stores-list';

export default async function StoresPage() {
  const stores = await getStores();

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-foreground">Stores</h1>
      <StoresList stores={stores} />
    </div>
  );
}
