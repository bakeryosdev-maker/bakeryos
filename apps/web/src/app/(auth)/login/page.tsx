import { Card, CardContent, CardHeader, CardTitle } from '@/components/shared';

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>Sign In</CardTitle>
        </CardHeader>
        <CardContent>{/* Auth form will be implemented here */}</CardContent>
      </Card>
    </div>
  );
}
