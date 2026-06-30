import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { ThemeToggle } from '@/components/shared/theme-toggle';

export default async function Home() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (user) {
    redirect('/dashboard');
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24">
      <div className="flex flex-col items-center gap-6">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary shadow-lg">
          <span className="text-3xl font-bold text-primary-foreground">B</span>
        </div>
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold tracking-tight">BakeryOS</h1>
          <p className="text-muted-foreground max-w-sm">
            Enterprise bakery management system
          </p>
        </div>
        <div className="flex items-center gap-4 mt-4">
          <a
            href="/login"
            className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-6 text-sm font-medium text-primary-foreground shadow transition-colors hover:bg-primary/90"
          >
            Sign In
          </a>
          <a
            href="/signup"
            className="inline-flex h-10 items-center justify-center rounded-md border border-input bg-background px-6 text-sm font-medium shadow-sm transition-colors hover:bg-accent hover:text-accent-foreground"
          >
            Get Started
          </a>
        </div>
        <ThemeToggle />
      </div>
    </main>
  );
}
