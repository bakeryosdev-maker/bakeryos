'use client';

import { useState } from 'react';
import { Button } from '@/components/shared';
import { PasswordInput } from '@/components/auth/password-input';
import { AuthError } from '@/components/auth/auth-error';
import { AuthSuccess } from '@/components/auth/auth-success';
import { useAuth } from '@/hooks/use-auth';

export function UpdatePasswordForm() {
  const { updatePassword, loading, error, success, clearMessages } = useAuth();
  const [password, setPassword] = useState('');

  async function handleSubmit(formData: FormData) {
    clearMessages();
    const password = formData.get('password') as string;
    const confirmPassword = formData.get('confirmPassword') as string;

    if (password !== confirmPassword) {
      return;
    }

    try {
      await updatePassword(password);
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
          <label htmlFor="password" className="text-sm font-medium leading-none">
            New Password
          </label>
          <PasswordInput
            id="password"
            name="password"
            placeholder="Enter new password"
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
            placeholder="Confirm new password"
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
          {loading ? 'Updating...' : 'Update password'}
        </Button>
      </div>
    </form>
  );
}
