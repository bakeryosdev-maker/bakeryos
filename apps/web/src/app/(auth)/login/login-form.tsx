'use client';

import { useRef, useState } from 'react';
import { Button, Input } from '@/components/shared';
import { PasswordInput } from '@/components/auth/password-input';
import { Divider } from '@/components/auth/divider';
import { OAuthButtons } from '@/components/auth/oauth-buttons';
import { AuthError } from '@/components/auth/auth-error';
import { useAuth } from '@/hooks/use-auth';
import { getRememberedEmail } from '@/lib/supabase/session';

export function LoginForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const { signIn, signInWithOAuth, loading, error, clearMessages } = useAuth();
  const [rememberMe, setRememberMe] = useState(false);
  const rememberedEmail = getRememberedEmail();

  async function handleSubmit(formData: FormData) {
    clearMessages();
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;

    try {
      await signIn(email, password, rememberMe);
    } catch {
      // error is handled by useAuth
    }
  }

  return (
    <div className="grid gap-6">
      <form ref={formRef} action={handleSubmit}>
        <div className="grid gap-4">
          <AuthError message={error} />

          <div className="grid gap-2">
            <label htmlFor="email" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
              Email
            </label>
            <Input
              id="email"
              name="email"
              type="email"
              placeholder="m@example.com"
              defaultValue={rememberedEmail}
              required
              autoComplete="email"
              autoFocus
            />
          </div>

          <div className="grid gap-2">
            <div className="flex items-center justify-between">
              <label htmlFor="password" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                Password
              </label>
              <a
                href="/reset-password"
                className="text-sm text-muted-foreground underline-offset-4 hover:underline"
              >
                Forgot password?
              </a>
            </div>
            <PasswordInput
              id="password"
              name="password"
              placeholder="Enter your password"
              required
              autoComplete="current-password"
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              id="remember"
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
            />
            <label htmlFor="remember" className="text-sm text-muted-foreground cursor-pointer select-none">
              Remember me
            </label>
          </div>

          <Button type="submit" disabled={loading} className="w-full gap-2">
            {loading && (
              <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
            )}
            {loading ? 'Signing in...' : 'Sign In'}
          </Button>
        </div>
      </form>

      <Divider />

      <OAuthButtons onProviderLogin={signInWithOAuth} />

      <p className="text-center text-sm text-muted-foreground">
        Don&apos;t have an account?{' '}
        <a href="/signup" className="font-medium text-primary underline-offset-4 hover:underline">
          Sign up
        </a>
      </p>
    </div>
  );
}
