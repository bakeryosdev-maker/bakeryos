import Link from 'next/link';
import { ChevronRight, Home } from 'lucide-react';
import { cn } from '@bakeryos/ui';

export default function InventoryLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="space-y-6">
      <nav className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/" className="flex items-center gap-1 transition-colors hover:text-foreground">
          <Home className="h-4 w-4" />
          Dashboard
        </Link>
        <ChevronRight className="h-4 w-4" />
        <span className="text-foreground">Inventory</span>
      </nav>
      <div>
        <h1 className="text-3xl font-bold text-foreground">Inventory Management</h1>
        <p className="mt-1 text-muted-foreground">Track stock levels, batches, movements, and transfers</p>
      </div>
      {children}
    </div>
  );
}
