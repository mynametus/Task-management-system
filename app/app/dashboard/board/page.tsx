"use client";

import { useState } from "react";
import useSWR from "swr";
import type { Task } from "@/types";
import { useAuthStore } from "@/lib/auth-store";
import { AppHeader } from "@/components/layout/app-header";
import { TaskCard } from "@/components/tasks/task-card";
import { TaskDetailModal } from "@/components/tasks/task-detail-modal";
import { tasksService } from "@/lib/services/tasks.service";
import { cn } from "@/lib/utils";

const COLUMNS: { title: string; status: Task["status"] }[] = [
  { title: "To Do", status: "TODO" },
  { title: "In Progress", status: "IN_PROGRESS" },
  { title: "Review", status: "REVIEW" },
  { title: "Done", status: "DONE" },
];

const columnBorderColors: Record<Task["status"], string> = {
  TODO: "border-t-blue-500",
  IN_PROGRESS: "border-t-amber-500",
  REVIEW: "border-t-amber-400",
  DONE: "border-t-green-500",
};

export default function BoardPage() {
  const user = useAuthStore((s) => s.user);
  const [search, setSearch] = useState("");
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  const { data: tasks = [], isLoading, mutate } = useSWR("tasks-board", () => tasksService.list());

  const getTasksByStatus = (status: Task["status"]) =>
    tasks.filter((t) => t.status === status);

  const updateTaskStatus = async (taskId: string, status: Task["status"]) => {
    await tasksService.update(taskId, { status });
    mutate();
  };

  return (
    <>
      <AppHeader title="Task Board" user={user} searchValue={search} onSearchChange={setSearch} />
      <main className="flex-1 overflow-x-auto p-6">
        {isLoading ? (
          <p className="text-muted-foreground">Loading…</p>
        ) : (
          <div className="grid min-w-[900px] grid-cols-4 gap-4">
            {COLUMNS.map(({ title, status }) => {
              const columnTasks = getTasksByStatus(status);
              return (
                <div
                  key={status}
                  className={cn(
                    "flex min-h-[calc(100vh-12rem)] flex-col rounded-lg border-t-4 bg-card p-4",
                    columnBorderColors[status]
                  )}
                >
                  <h2 className="mb-4 font-semibold text-card-foreground">
                    {title}{" "}
                    <span className="ml-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-muted text-xs text-muted-foreground">
                      {columnTasks.length}
                    </span>
                  </h2>
                  <div className="flex-1 space-y-3 overflow-y-auto">
                    {columnTasks.map((task) => (
                      <div key={task.id} onClick={() => setSelectedTask(task)} className="cursor-pointer">
                        <TaskCard
                          task={task}
                          onClick={() => setSelectedTask(task)}
                          onStatusChange={(newStatus) => updateTaskStatus(task.id, newStatus)}
                          showStatusSelect
                        />
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
      {selectedTask && (
        <TaskDetailModal
          task={selectedTask}
          onClose={() => setSelectedTask(null)}
          onUpdate={() => {
            mutate();
            setSelectedTask(null);
          }}
        />
      )}
    </>
  );
}
