"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { tasksApi, type Task } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { AppHeader } from "@/components/app-header";
import { TaskCard } from "@/components/task-card";
import { CreateTaskModal } from "@/components/create-task-modal";
import { TaskDetailModal } from "@/components/task-detail-modal";
import { cn } from "@/lib/utils";

const COLUMNS: { title: string; status: Task["status"] }[] = [
  { title: "To Do", status: "TODO" },
  { title: "In Progress", status: "IN_PROGRESS" },
  { title: "Done", status: "DONE" },
];

const columnBorderColors: Record<Task["status"], string> = {
  TODO: "border-t-blue-500",
  IN_PROGRESS: "border-t-amber-500",
  DONE: "border-t-green-500",
};

export default function BoardPage() {
  const user = useAuth();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  const { data: tasks = [], isLoading } = useQuery({
    queryKey: ["tasks", search || undefined],
    queryFn: () => tasksApi.list(search ? { search } : undefined),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Parameters<typeof tasksApi.update>[1] }) =>
      tasksApi.update(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["tasks"] }),
  });

  const getTasksByStatus = (status: Task["status"]) =>
    tasks.filter((t) => t.status === status);

  return (
    <>
      <AppHeader title="Task Board" user={user} searchValue={search} onSearchChange={setSearch} />
      <div className="border-b border-border p-4">
        <button
          type="button"
          onClick={() => setIsCreateOpen(true)}
          className={cn(
            "inline-flex h-9 items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground",
            "hover:bg-primary/90"
          )}
        >
          <Plus className="h-4 w-4" />
          New Task
        </button>
      </div>
      <main className="flex-1 overflow-x-auto p-6">
        {isLoading ? (
          <p className="text-muted-foreground">Loading…</p>
        ) : (
          <div className="grid min-w-[900px] grid-cols-3 gap-6">
            {COLUMNS.map(({ title, status }) => {
              const columnTasks = getTasksByStatus(status);
              return (
                <div
                  key={status}
                  className={cn(
                    "flex min-h-[calc(100vh-12rem)] flex-col rounded-lg border-t-4 bg-card",
                    columnBorderColors[status]
                  )}
                >
                  <div className="p-4">
                    <div className="flex items-center justify-between">
                      <h2 className="font-semibold text-card-foreground">
                        {title}{" "}
                        <span className="ml-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-muted text-xs text-muted-foreground">
                          {columnTasks.length}
                        </span>
                      </h2>
                    </div>
                  </div>
                  <div className="flex-1 space-y-3 overflow-y-auto px-4 pb-4">
                    {columnTasks.map((task) => (
                      <div key={task.id} onClick={() => setSelectedTask(task)}>
                        <TaskCard task={task} onClick={() => setSelectedTask(task)} />
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
      {isCreateOpen && (
        <CreateTaskModal onClose={() => setIsCreateOpen(false)} />
      )}
      {selectedTask && (
        <TaskDetailModal
          task={selectedTask}
          onClose={() => setSelectedTask(null)}
          onUpdate={() => setSelectedTask(null)}
        />
      )}
    </>
  );
}
