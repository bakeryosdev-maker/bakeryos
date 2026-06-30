'use client';

import { Button, Input } from '@/components/shared';
import { AuthError } from '@/components/auth/auth-error';
import { AuthSuccess } from '@/components/auth/auth-success';
import { useAuth } from '@/hooks/use-auth';

export function ResetPasswordForm() {
  const { resetPassword, loading, error, success, clearMessages } = useAuth();

  async function handleSubmit(formData: FormData) {
    clearMessages();
    const email = formData.get('email') as string;
    try {
      await resetPassword(email);
    } catch {
      // error handled by useAuth
    }
  }

  return (
    <form action={handleSubmit}>
      <div className="grid gap-4">
        <AuthError message={error} />
        <AuthSuccess message={success} />

        <div className="grid gap-2">
          <label htmlFor="email" className="text-sm font-medium leading-none">
            Email
          </label>
          <Input
            id="email"
            name="email"
            type="email"
            placeholder="m@example.com"
            required
            autoComplete="email"
            autoFocus={!success}
          />
        </div>

        <Button type="submit" disabled={loading || !!success} className="w-full gap-2">
          {loading && (
            <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
          )}
          {loading ? 'Sending...' : 'Send reset link'}
        </Button>

        <p className="text-center text-sm text-muted-foreground">
          Remember your password?{' '}
          <a href="/login" className="font-medium text-primary underline-offset-4 hover:underline">
            Sign in
          </a>
        </p>
      </div>
    </form>
  );
}
