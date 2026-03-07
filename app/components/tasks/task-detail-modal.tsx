"use client";

import { X, Calendar, User, Flag } from "lucide-react";
import type { Task } from "@/types";
import { tasksService } from "@/lib/services/tasks.service";
import { UserAvatar } from "@/components/ui/user-avatar";
import { cn } from "@/lib/utils";

interface TaskDetailModalProps {
  task: Task;
  onClose: () => void;
  onUpdate?: () => void;
}

const priorityStyles: Record<string, string> = {
  LOW: "bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300",
  MEDIUM: "bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-300",
  HIGH: "bg-red-100 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-300",
};

const statusLabels: Record<Task["status"], string> = {
  TODO: "To Do",
  IN_PROGRESS: "In Progress",
  REVIEW: "Review",
  DONE: "Done",
};

export function TaskDetailModal({ task, onClose, onUpdate }: TaskDetailModalProps) {
  const dueDate = task.dueDate ? new Date(task.dueDate) : null;
  const formattedDate = dueDate
    ? dueDate.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })
    : "No due date";

  const handleStatusChange = async (status: Task["status"]) => {
    await tasksService.update(task.id, { status });
    onUpdate?.();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="max-h-[90vh] w-full max-w-3xl overflow-hidden rounded-lg border border-border bg-card shadow-xl">
        <div className="flex items-center justify-between border-b border-border p-6">
          <h2 className="text-2xl font-semibold text-card-foreground">{task.title}</h2>
          <button type="button" onClick={onClose} className="rounded-lg p-1 hover:bg-accent" aria-label="Close">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="max-h-[calc(90vh-80px)] overflow-y-auto p-6">
          <div className="mb-6 flex flex-wrap gap-2 items-center">
            <span className={cn("inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium", priorityStyles[task.priority])}>
              <Flag className="mr-1 h-3 w-3" />
              {task.priority.toLowerCase()} priority
            </span>
            <span className="text-sm text-muted-foreground">{statusLabels[task.status]}</span>
            <select
              value={task.status}
              onChange={(e) => handleStatusChange(e.target.value as Task["status"])}
              className="ml-2 rounded-md border border-border bg-[var(--input-background)] px-2 py-1 text-sm focus:ring-2 focus:ring-ring"
            >
              <option value="TODO">To Do</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="REVIEW">Review</option>
              <option value="DONE">Done</option>
            </select>
          </div>
          <div className="mb-6">
            <h3 className="mb-2 font-semibold text-card-foreground">Description</h3>
            <p className="text-muted-foreground">{task.description || "No description"}</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <h4 className="mb-2 flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <User className="h-4 w-4" />
                Assigned to
              </h4>
              {task.assignee ? (
                <div className="flex items-center gap-2">
                  <UserAvatar name={task.assignee.name} email={task.assignee.email} className="h-8 w-8" />
                  <div>
                    <p className="font-medium text-card-foreground">{task.assignee.name ?? task.assignee.email}</p>
                    <p className="text-sm text-muted-foreground">{task.assignee.email}</p>
                  </div>
                </div>
              ) : (
                <p className="text-card-foreground">Unassigned</p>
              )}
            </div>
            <div>
              <h4 className="mb-2 flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <Calendar className="h-4 w-4" />
                Due date
              </h4>
              <p className="text-card-foreground">{formattedDate}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
