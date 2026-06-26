import { Card, CardBody } from '@bakeryos/ui';
import { SignUpForm } from './signup-form';

export default function SignUpPage() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm space-y-6">
        <div className="flex flex-col items-center gap-2 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-600">
            <span className="text-xl font-bold text-white">B</span>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">Create Account</h1>
          <p className="text-sm text-muted-foreground">Enterprise bakery management</p>
        </div>
        <Card>
          <CardBody>
            <SignUpForm />
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
