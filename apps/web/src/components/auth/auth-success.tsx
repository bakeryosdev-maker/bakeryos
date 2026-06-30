import { cn } from '@/lib/utils';

type AuthSuccessProps = {
  message: string | null;
  className?: string;
};

export function AuthSuccess({ message, className }: AuthSuccessProps) {
  if (!message) return null;

  return (
    <div className={cn('flex items-center gap-2 rounded-md bg-emerald-500/10 p-3 text-sm text-emerald-600 dark:text-emerald-400', className)}>
      <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
      <span>{message}</span>
    </div>
  );
}
