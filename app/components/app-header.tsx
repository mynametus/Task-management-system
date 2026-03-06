"use client";

import { Bell, Search } from "lucide-react";
import type { User } from "@/lib/api";
import { cn } from "@/lib/utils";

interface AppHeaderProps {
  title: string;
  user: User | null;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
}

export function AppHeader({ title, user, searchValue = "", onSearchChange }: AppHeaderProps) {
  return (
    <header className="flex h-16 items-center justify-between border-b border-border bg-card px-6">
      <h1 className="text-2xl font-semibold text-card-foreground">{title}</h1>
      <div className="flex items-center gap-4">
        <div className="relative w-80">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search tasks..."
            value={searchValue}
            onChange={(e) => onSearchChange?.(e.target.value)}
            className={cn(
              "flex h-9 w-full rounded-md border border-border bg-[var(--input-background)] pl-9 pr-3 py-1 text-sm",
              "placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            )}
          />
        </div>
        <button type="button" className="relative rounded-lg p-2 hover:bg-accent" aria-label="Notifications">
          <Bell className="h-5 w-5 text-muted-foreground" />
          <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-destructive" />
        </button>
        <img
          src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(user?.email ?? "user")}`}
          alt=""
          className="h-9 w-9 rounded-full"
        />
      </div>
    </header>
  );
}
