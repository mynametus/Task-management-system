"use client";

import { useCallback, useState } from "react";
import { useParams } from "next/navigation";
import useSWR from "swr";
import { Plus } from "lucide-react";
import { useAuthStore } from "@/lib/auth-store";
import { AppHeader } from "@/components/layout/app-header";
import { TaskCard } from "@/components/tasks/task-card";
import { CreateTaskModal } from "@/components/tasks/create-task-modal";
import { TaskDetailModal } from "@/components/tasks/task-detail-modal";
import { projectsService } from "@/lib/services/projects.service";
import { tasksService } from "@/lib/services/tasks.service";
import type { Task } from "@/types";
import { Button } from "@/components/ui/button";

const COLUMNS: { title: string; status: Task["status"] }[] = [
  { title: "To Do", status: "TODO" },
  { title: "In Progress", status: "IN_PROGRESS" },
  { title: "Review", status: "REVIEW" },
  { title: "Done", status: "DONE" },
];

export default function ProjectBoardPage() {
  const params = useParams();
  const projectId = params.id as string;
  const user = useAuthStore((s) => s.user);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  const { data: project, isLoading: projectLoading } = useSWR(
    projectId ? `project-${projectId}` : null,
    () => projectsService.get(projectId)
  );

  const { data: tasks = [], mutate: mutateTasks } = useSWR(
    projectId ? `tasks-${projectId}` : null,
    () => tasksService.list({ projectId })
  );

  const updateTaskStatus = useCallback(
    async (taskId: string, status: Task["status"]) => {
      await tasksService.update(taskId, { status });
      mutateTasks();
    },
    [mutateTasks]
  );

  const getTasksByStatus = (status: Task["status"]) =>
    tasks.filter((t) => t.status === status);

  if (projectLoading || !project) {
    return (
      <>
        <AppHeader title="Project" user={user} />
        <main className="flex-1 p-8">
          <p className="text-muted-foreground">Loading…</p>
        </main>
      </>
    );
  }

  return (
    <>
      <AppHeader title={project.name} user={user} />
      <div className="border-b border-border p-4">
        <Button onClick={() => setIsCreateOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          New Task
        </Button>
      </div>
      <main className="flex-1 overflow-x-auto p-6">
        <div className="grid min-w-[900px] grid-cols-4 gap-4">
          {COLUMNS.map(({ title, status }) => {
            const columnTasks = getTasksByStatus(status);
            return (
              <div
                key={status}
                className="flex min-h-[calc(100vh-12rem)] flex-col rounded-lg border border-border bg-card p-4"
              >
                <h2 className="mb-4 font-semibold">
                  {title}{" "}
                  <span className="ml-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-muted text-xs">
                    {columnTasks.length}
                  </span>
                </h2>
                <div className="flex-1 space-y-3 overflow-y-auto">
                  {columnTasks.map((task) => (
                    <div
                      key={task.id}
                      onClick={() => setSelectedTask(task)}
                      className="cursor-pointer"
                    >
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
      </main>
      {isCreateOpen && (
        <CreateTaskModal
          projectId={projectId}
          onClose={() => setIsCreateOpen(false)}
          onSuccess={() => mutateTasks()}
        />
      )}
      {selectedTask && (
        <TaskDetailModal
          task={selectedTask}
          onClose={() => setSelectedTask(null)}
          onUpdate={() => {
            mutateTasks();
            setSelectedTask(null);
          }}
        />
      )}
    </>
  );
}
