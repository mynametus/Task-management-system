"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AppSidebar } from "@/components/app-sidebar";
import { AuthProvider } from "@/lib/auth-context";
import { authApi, type User } from "@/lib/api";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    if (!token) {
      router.replace("/login");
      return;
    }
    authApi.me().then(setUser).catch(() => setUser(null));
  }, [router]);

  const handleLogout = () => {
    if (typeof window !== "undefined") localStorage.removeItem("token");
    router.replace("/login");
    router.refresh();
  };

  return (
    <AuthProvider user={user}>
      <div className="flex h-screen bg-background">
        <AppSidebar user={user} onLogout={handleLogout} />
        <div className="flex flex-1 flex-col overflow-hidden">
          {children}
        </div>
      </div>
    </AuthProvider>
  );
}
