import Link from "next/link";

export default function HomePage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center gap-6 p-6">
      <h1 className="text-3xl font-bold text-center">Task Management System</h1>
      <p className="text-neutral-600 dark:text-neutral-400 text-center max-w-md">
        Sign in or create an account to manage your tasks.
      </p>
      <div className="flex gap-4">
        <Link
          href="/login"
          className="px-4 py-2 rounded-lg bg-neutral-900 text-white hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-neutral-200 transition"
        >
          Log in
        </Link>
        <Link
          href="/register"
          className="px-4 py-2 rounded-lg border border-neutral-300 dark:border-neutral-600 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition"
        >
          Register
        </Link>
      </div>
    </main>
  );
}
