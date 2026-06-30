import { AuthCard } from '@/components/auth/auth-card';
import { ResetPasswordForm } from './reset-password-form';

export default function ResetPasswordPage() {
  return (
    <AuthCard
      title="Reset password"
      description="Enter your email and we&apos;ll send you a reset link"
    >
      <ResetPasswordForm />
    </AuthCard>
  );
}
