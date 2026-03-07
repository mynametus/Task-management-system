"use client";

import { useAuth } from "@/lib/auth-context";
import { AppHeader } from "@/components/layout/app-header";

export default function SettingsPage() {
  const user = useAuth();

  return (
    <>
      <AppHeader title="Settings" user={user} />
      <main className="flex-1 overflow-y-auto p-8">
        <div className="rounded-xl border border-border bg-card p-6">
          <h2 className="text-lg font-semibold text-card-foreground">Settings</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Settings page. User: {user?.name || user?.email || "—"}
          </p>
        </div>
      </main>
    </>
  );
}
