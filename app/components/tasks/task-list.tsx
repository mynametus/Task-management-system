"use client";

import { useState, useEffect } from "react";
import type { Task, TaskStatus, TaskPriority } from "@/types";

interface TaskListProps {
  tasks: Task[];
  onUpdate: (id: string, data: { status?: TaskStatus; priority?: TaskPriority; title?: string }) => void;
  onDelete: (id: string) => void;
  isUpdating: boolean;
  isDeleting: boolean;
}

const STATUS_OPTIONS: TaskStatus[] = ["TODO", "IN_PROGRESS", "REVIEW", "DONE"];
const PRIORITY_OPTIONS: TaskPriority[] = ["LOW", "MEDIUM", "HIGH"];

function formatDueDate(dateStr: string | null) {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function PriorityBadge({ priority }: { priority: TaskPriority }) {
  const styles = {
    HIGH: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
    MEDIUM: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300",
    LOW: "bg-neutral-100 text-neutral-600 dark:bg-neutral-700 dark:text-neutral-300",
  };
  return (
    <span
      className={`inline-flex items-center rounded px-2 py-0.5 text-xs font-medium ${styles[priority]}`}
    >
      {priority.toLowerCase()}
    </span>
  );
}

function TaskItem({
  task,
  index,
  onUpdate,
  onDelete,
}: {
  task: Task;
  index: number;
  onUpdate: TaskListProps["onUpdate"];
  onDelete: TaskListProps["onDelete"];
}) {
  const [editingTitle, setEditingTitle] = useState(task.title);
  useEffect(() => setEditingTitle(task.title), [task.title]);

  const handleTitleBlur = () => {
    const v = editingTitle.trim();
    if (v && v !== task.title) onUpdate(task.id, { title: v });
    else setEditingTitle(task.title);
  };

  const dueLabel = formatDueDate(task.dueDate);

  return (
    <li className="flex flex-col sm:flex-row sm:items-center gap-3 p-4 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800/50 hover:border-neutral-300 dark:hover:border-neutral-600 transition">
      <div className="flex-1 min-w-0 flex items-start gap-3">
        <span className="flex-shrink-0 w-6 h-6 rounded-full bg-neutral-200 dark:bg-neutral-600 flex items-center justify-center text-xs font-medium text-neutral-600 dark:text-neutral-300">
          {index + 1}
        </span>
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <PriorityBadge priority={task.priority} />
            {dueLabel && (
              <span className="text-xs text-neutral-500 dark:text-neutral-400">
                {dueLabel}
              </span>
            )}
          </div>
          <input
            type="text"
            value={editingTitle}
            onChange={(e) => setEditingTitle(e.target.value)}
            onBlur={handleTitleBlur}
            className="block w-full text-sm font-semibold text-neutral-900 dark:text-white bg-transparent border-none p-0 focus:ring-0 focus:outline-none placeholder:text-neutral-400"
          />
          {task.description && (
            <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400 line-clamp-2">
              {task.description}
            </p>
          )}
        </div>
      </div>
      <div className="flex items-center gap-2 flex-shrink-0">
        <select
          value={task.status}
          onChange={(e) =>
            onUpdate(task.id, { status: e.target.value as TaskStatus })
          }
          className="px-2 py-1.5 rounded-md border border-neutral-300 dark:border-neutral-600 bg-white dark:bg-neutral-800 text-xs text-neutral-900 dark:text-white focus:ring-2 focus:ring-neutral-400 focus:outline-none"
        >
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {s.replace("_", " ")}
            </option>
          ))}
        </select>
        <select
          value={task.priority}
          onChange={(e) =>
            onUpdate(task.id, { priority: e.target.value as TaskPriority })
          }
          className="px-2 py-1.5 rounded-md border border-neutral-300 dark:border-neutral-600 bg-white dark:bg-neutral-800 text-xs text-neutral-900 dark:text-white focus:ring-2 focus:ring-neutral-400 focus:outline-none"
        >
          {PRIORITY_OPTIONS.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => onDelete(task.id)}
          className="px-2 py-1.5 text-xs text-red-600 dark:text-red-400 hover:underline"
          aria-label={`Delete task ${task.title}`}
        >
          Delete
        </button>
      </div>
    </li>
  );
}

export function TaskList({
  tasks,
  onUpdate,
  onDelete,
}: TaskListProps) {
  if (tasks.length === 0) {
    return (
      <p className="text-neutral-500 dark:text-neutral-400 py-6 text-center">
        No tasks yet. Add one above.
      </p>
    );
  }

  return (
    <ul className="space-y-3">
      {tasks.map((task, index) => (
        <TaskItem
          key={task.id}
          task={task}
          index={index}
          onUpdate={onUpdate}
          onDelete={onDelete}
        />
      ))}
    </ul>
  );
}
