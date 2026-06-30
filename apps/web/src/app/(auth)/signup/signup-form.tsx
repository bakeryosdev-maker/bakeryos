'use client';

import { useRef, useState } from 'react';
import { Button, Input } from '@/components/shared';
import { PasswordInput } from '@/components/auth/password-input';
import { AuthError } from '@/components/auth/auth-error';
import { AuthSuccess } from '@/components/auth/auth-success';
import { useAuth } from '@/hooks/use-auth';

export function SignUpForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const { signUp, loading, error, success, clearMessages } = useAuth();
  const [password, setPassword] = useState('');

  async function handleSubmit(formData: FormData) {
    clearMessages();
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;
    const name = formData.get('name') as string;
    const confirmPassword = formData.get('confirmPassword') as string;

    if (password !== confirmPassword) return;

    try {
      await signUp(email, password, name);
      formRef.current?.reset();
      setPassword('');
    } catch {
      // error handled by useAuth
    }
  }

  return (
    <form ref={formRef} action={handleSubmit}>
      <div className="grid gap-4">
        <AuthError message={error} />
        <AuthSuccess message={success} />

        <div className="grid gap-2">
          <label htmlFor="name" className="text-sm font-medium leading-none">
            Full Name
          </label>
          <Input
            id="name"
            name="name"
            type="text"
            placeholder="John Doe"
            required
            autoComplete="name"
            autoFocus={!success}
          />
        </div>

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
          />
        </div>

        <div className="grid gap-2">
          <label htmlFor="password" className="text-sm font-medium leading-none">
            Password
          </label>
          <PasswordInput
            id="password"
            name="password"
            placeholder="Create a password"
            required
            minLength={6}
            autoComplete="new-password"
            showStrength
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <div className="grid gap-2">
          <label htmlFor="confirmPassword" className="text-sm font-medium leading-none">
            Confirm Password
          </label>
          <PasswordInput
            id="confirmPassword"
            name="confirmPassword"
            placeholder="Confirm your password"
            required
            autoComplete="new-password"
          />
        </div>

        <Button type="submit" disabled={loading || !!success} className="w-full gap-2">
          {loading && (
            <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
          )}
          {loading ? 'Creating account...' : 'Create account'}
        </Button>

        <p className="text-center text-sm text-muted-foreground">
          Already have an account?{' '}
          <a href="/login" className="font-medium text-primary underline-offset-4 hover:underline">
            Sign in
          </a>
        </p>
      </div>
    </form>
  );
}
