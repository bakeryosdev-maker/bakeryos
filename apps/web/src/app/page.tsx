import { ThemeToggle } from '@/components/shared/theme-toggle';

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24">
      <div className="flex flex-col items-center gap-4">
        <h1 className="text-4xl font-bold">BakeryOS</h1>
        <p className="text-muted-foreground">
          Enterprise bakery management system
        </p>
        <ThemeToggle />
      </div>
    </main>
  );
}
