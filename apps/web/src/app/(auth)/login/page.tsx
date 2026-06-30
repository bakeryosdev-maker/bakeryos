import { AuthCard } from '@/components/auth/auth-card';
import { LoginForm } from './login-form';

export default function LoginPage() {
  return (
    <AuthCard
      title="Sign In"
      description="Enter your email below to sign in to your account"
    >
      <LoginForm />
    </AuthCard>
  );
}
