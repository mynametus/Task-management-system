import { apiClient } from "@/lib/api-client";
import type { User } from "@/types";
import type { LoginResponse } from "@/types";

export const authService = {
  login: (email: string, password: string) =>
    apiClient.post<LoginResponse>("/auth/login", { email, password }).then((r) => r.data),

  register: (email: string, password: string, name?: string) =>
    apiClient.post<LoginResponse>("/auth/register", { email, password, name }).then((r) => r.data),

  profile: () => apiClient.get<User>("/auth/profile").then((r) => r.data),
};
