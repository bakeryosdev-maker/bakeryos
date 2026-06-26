'use client';

import { ToastProvider } from '@/components/ui/toast';
import { Sidebar } from '@/components/sidebar';
import { SupabaseProvider } from '@/providers/supabase-provider';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';

const AUTH_ROUTES = ['/login', '/signup', '/reset-password', '/update-password'];

function LayoutShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isAuthPage = AUTH_ROUTES.includes(pathname);

  if (isAuthPage) {
    return <>{children}</>;
  }

  return (
    <>
      <Sidebar />
      <main className="min-h-screen lg:pl-60">
        <div className="p-4 pt-16 lg:pt-4">{children}</div>
      </main>
    </>
  );
}

export function ClientLayout({ children }: { children: ReactNode }) {
  return (
    <ToastProvider>
      <SupabaseProvider>
        <LayoutShell>{children}</LayoutShell>
      </SupabaseProvider>
    </ToastProvider>
  );
}
