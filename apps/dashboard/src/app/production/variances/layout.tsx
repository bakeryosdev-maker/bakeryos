import { ArrowUpDown, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';

export default function VariancesLayout({ children }: { children: ReactNode }) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <nav className="mb-2 flex items-center gap-1.5 text-sm text-muted-foreground">
            <Link href="/" className="transition-colors hover:text-foreground">
              Dashboard
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <Link href="/production" className="transition-colors hover:text-foreground">
              Production
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="text-foreground">Variances</span>
          </nav>
          <h1 className="text-3xl font-bold text-foreground">Production Variances</h1>
          <p className="mt-1 text-muted-foreground">
            Analyze variances between expected and actual production metrics.
          </p>
        </div>
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <ArrowUpDown className="h-6 w-6" />
        </div>
      </div>
      {children}
    </div>
  );
}
