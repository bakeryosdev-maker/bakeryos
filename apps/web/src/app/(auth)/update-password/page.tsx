import { AuthCard } from '@/components/auth/auth-card';
import { UpdatePasswordForm } from './update-password-form';

export default function UpdatePasswordPage() {
  return (
    <AuthCard
      title="Update password"
      description="Enter your new password below"
    >
      <UpdatePasswordForm />
    </AuthCard>
  );
}
