import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/shared';
import { cn } from '@/lib/utils';
import type { ReactNode } from 'react';

type AuthCardProps = {
  title: string;
  description: string;
  children: ReactNode;
  className?: string;
  footer?: ReactNode;
};

export function AuthCard({ title, description, children, className, footer }: AuthCardProps) {
  return (
    <div className={cn('flex min-h-screen items-center justify-center px-4 py-12', className)}>
      <div className="w-full max-w-sm space-y-6">
        <div className="flex flex-col items-center gap-2 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary">
            <span className="text-xl font-bold text-primary-foreground">B</span>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight">BakeryOS</h1>
        </div>
        <Card>
          <CardHeader className="space-y-1">
            <CardTitle className="text-xl">{title}</CardTitle>
            <CardDescription>{description}</CardDescription>
          </CardHeader>
          <CardContent>{children}</CardContent>
          {footer && (
            <div className="border-t px-6 py-4">
              {footer}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
