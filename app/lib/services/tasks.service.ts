import { apiClient } from "@/lib/api-client";
import type { Task } from "@/types";

export interface CreateTaskInput {
  title: string;
  description?: string;
  status?: Task["status"];
  priority?: Task["priority"];
  dueDate?: string;
  projectId: string;
  assigneeId?: string;
}

export interface UpdateTaskInput extends Partial<CreateTaskInput> {}

export const tasksService = {
  list: (params?: { projectId?: string; assigneeId?: string; status?: Task["status"] }) => {
    const search = new URLSearchParams(params as Record<string, string>).toString();
    return apiClient.get<Task[]>(`/tasks${search ? `?${search}` : ""}`).then((r) => r.data);
  },

  get: (id: string) => apiClient.get<Task>(`/tasks/${id}`).then((r) => r.data),

  create: (data: CreateTaskInput) =>
    apiClient.post<Task>("/tasks", data).then((r) => r.data),

  update: (id: string, data: UpdateTaskInput) =>
    apiClient.patch<Task>(`/tasks/${id}`, data).then((r) => r.data),

  delete: (id: string) => apiClient.delete(`/tasks/${id}`).then((r) => r.data),
};
