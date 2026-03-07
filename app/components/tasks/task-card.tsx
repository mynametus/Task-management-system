"use client";

import { Calendar } from "lucide-react";
import type { Task } from "@/types";
import { UserAvatar } from "@/components/ui/user-avatar";
import { StatusBadge } from "@/components/ui/status-badge";
import { cn } from "@/lib/utils";

const priorityStyles: Record<string, string> = {
  LOW: "bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300",
  MEDIUM: "bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-300",
  HIGH: "bg-red-100 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-300",
};

interface TaskCardProps {
  task: Task;
  onClick?: () => void;
  onStatusChange?: (status: Task["status"]) => void;
  showStatusSelect?: boolean;
}

export function TaskCard({ task, onClick, onStatusChange, showStatusSelect }: TaskCardProps) {
  const dueDate = task.dueDate ? new Date(task.dueDate) : null;
  const formattedDate = dueDate
    ? dueDate.toLocaleDateString("en-US", { month: "short", day: "numeric" })
    : null;

  return (
    <div
      role={onClick ? "button" : undefined}
      onClick={onClick}
      className={cn(
        "rounded-lg border border-border bg-card p-4 shadow-sm transition-all hover:shadow-md",
        onClick && "cursor-pointer"
      )}
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <span
          className={cn(
            "inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium capitalize",
            priorityStyles[task.priority] ?? "bg-muted text-muted-foreground"
          )}
        >
          {task.priority.toLowerCase()}
        </span>
        {showStatusSelect && onStatusChange ? (
          <select
            value={task.status}
            onClick={(e) => e.stopPropagation()}
            onChange={(e) => onStatusChange(e.target.value as Task["status"])}
            className="rounded border border-border bg-[var(--input-background)] px-2 py-0.5 text-xs"
          >
            <option value="TODO">To Do</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="REVIEW">Review</option>
            <option value="DONE">Done</option>
          </select>
        ) : (
          <StatusBadge status={task.status} />
        )}
      </div>
      <h3 className="mb-2 line-clamp-2 font-medium text-card-foreground">{task.title}</h3>
      <p className="mb-4 line-clamp-2 text-sm text-muted-foreground">
        {task.description || "No description"}
      </p>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {task.assignee ? (
            <UserAvatar name={task.assignee.name} email={task.assignee.email} className="h-7 w-7" />
          ) : (
            <span className="text-xs text-muted-foreground">Unassigned</span>
          )}
        </div>
        {formattedDate && (
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Calendar className="h-3.5 w-3.5" />
            <span>{formattedDate}</span>
          </div>
        )}
      </div>
    </div>
  );
}
