import { cn } from "@/lib/utils";

interface UserAvatarProps {
  name?: string | null;
  email?: string;
  className?: string;
}

export function UserAvatar({ name, email, className }: UserAvatarProps) {
  const initial = name?.charAt(0)?.toUpperCase() ?? email?.charAt(0)?.toUpperCase() ?? "?";
  const seed = encodeURIComponent(email ?? name ?? "user");
  return (
    <img
      src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${seed}`}
      alt={name ?? email ?? "User"}
      className={cn("rounded-full border border-border", className)}
    />
  );
}
