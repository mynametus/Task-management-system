"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { User } from "@/lib/api";

const AuthContext = createContext<User | null>(null);

export function AuthProvider({ user, children }: { user: User | null; children: ReactNode }) {
  return <AuthContext.Provider value={user}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
