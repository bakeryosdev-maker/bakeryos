import type { ReactNode } from 'react';

export const metadata = {
  title: 'Authentication | BakeryOS',
  description: 'Sign in or create an account',
};

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative min-h-screen bg-gradient-to-br from-background via-background to-muted/50">
      <div className="absolute inset-0 bg-grid-pattern opacity-[0.03]" />
      {children}
    </div>
  );
}
