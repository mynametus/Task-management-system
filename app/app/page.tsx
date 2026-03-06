import Link from "next/link";
import { Kanban } from "lucide-react";

export default function HomePage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center gap-8 p-6 bg-background">
      <Link href="/" className="flex items-center gap-2 text-foreground">
        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary">
          <Kanban className="h-7 w-7 text-primary-foreground" />
        </div>
        <span className="text-2xl font-semibold">TaskFlow</span>
      </Link>
      <div className="text-center max-w-md space-y-4">
        <h1 className="text-3xl font-bold text-foreground">
          Manage your tasks efficiently
        </h1>
        <p className="text-muted-foreground">
          Stay organized, collaborate with your team, and achieve your goals faster with TaskFlow.
        </p>
      </div>
      <div className="flex gap-4">
        <Link
          href="/login"
          className="inline-flex h-9 items-center justify-center rounded-md bg-primary px-5 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          Sign in
        </Link>
        <Link
          href="/register"
          className="inline-flex h-9 items-center justify-center rounded-md border border-border bg-background px-5 py-2 text-sm font-medium hover:bg-accent hover:text-accent-foreground"
        >
          Sign up
        </Link>
      </div>
    </main>
  );
}
