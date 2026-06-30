import { AuthCard } from '@/components/auth/auth-card';
import { SignUpForm } from './signup-form';

export default function SignUpPage() {
  return (
    <AuthCard
      title="Create an account"
      description="Enter your details to create your account"
    >
      <SignUpForm />
    </AuthCard>
  );
}
