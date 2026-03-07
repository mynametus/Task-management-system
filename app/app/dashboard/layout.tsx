"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import useSWR from "swr";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { useAuthStore } from "@/lib/auth-store";
import { authService } from "@/lib/services/auth.service";
export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { token, user, setUser, clearAuth } = useAuthStore();

  const { data: profile } = useSWR(
    token ? "auth-profile" : null,
    () => authService.profile(),
    { revalidateOnFocus: false }
  );

  useEffect(() => {
    if (profile) setUser(profile);
  }, [profile, setUser]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!token) {
      router.replace("/login");
    }
  }, [token, router]);

  const handleLogout = () => {
    clearAuth();
    router.replace("/login");
    router.refresh();
  };

  return (
    <div className="flex h-screen bg-background">
      <AppSidebar user={user} onLogout={handleLogout} />
      <div className="flex flex-1 flex-col overflow-hidden">
        {children}
      </div>
    </div>
  );
}
