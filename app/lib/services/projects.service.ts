import { apiClient } from "@/lib/api-client";
import type { Project } from "@/types";

export const projectsService = {
  list: () => apiClient.get<Project[]>("/projects").then((r) => r.data),

  get: (id: string) => apiClient.get<Project>(`/projects/${id}`).then((r) => r.data),

  create: (data: { name: string; description?: string }) =>
    apiClient.post<Project>("/projects", data).then((r) => r.data),

  update: (id: string, data: { name?: string; description?: string }) =>
    apiClient.patch<Project>(`/projects/${id}`, data).then((r) => r.data),

  delete: (id: string) => apiClient.delete(`/projects/${id}`).then((r) => r.data),

  addMember: (projectId: string, data: { userId: string; role: "MANAGER" | "MEMBER" }) =>
    apiClient.post(`/projects/${projectId}/members`, data).then((r) => r.data),

  removeMember: (projectId: string, userId: string) =>
    apiClient.delete(`/projects/${projectId}/members/${userId}`).then((r) => r.data),
};
