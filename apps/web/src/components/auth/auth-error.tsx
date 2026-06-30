import { cn } from '@/lib/utils';

type AuthErrorProps = {
  message: string | null;
  className?: string;
};

export function AuthError({ message, className }: AuthErrorProps) {
  if (!message) return null;

  return (
    <div className={cn('flex items-center gap-2 rounded-md bg-destructive/10 p-3 text-sm text-destructive', className)}>
      <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
      <span>{message}</span>
    </div>
  );
}
