"use client";

import { useState, useEffect } from "react";
import type { Task, TaskStatus, TaskPriority } from "@/lib/api";

interface TaskListProps {
  tasks: Task[];
  onUpdate: (id: string, data: { status?: TaskStatus; priority?: TaskPriority; title?: string }) => void;
  onDelete: (id: string) => void;
  isUpdating: boolean;
  isDeleting: boolean;
}

const STATUS_OPTIONS: TaskStatus[] = ["TODO", "IN_PROGRESS", "DONE"];
const PRIORITY_OPTIONS: TaskPriority[] = ["LOW", "MEDIUM", "HIGH"];

function TaskItem({
  task,
  onUpdate,
  onDelete,
}: {
  task: Task;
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

  return (
    <li className="flex flex-wrap items-center gap-2 p-3 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900">
      <input
        type="text"
        value={editingTitle}
        onChange={(e) => setEditingTitle(e.target.value)}
        onBlur={handleTitleBlur}
        className="flex-1 min-w-0 px-2 py-1 rounded border border-transparent hover:border-neutral-300 dark:hover:border-neutral-600 bg-transparent focus:outline-none focus:ring-1 focus:ring-neutral-400"
      />
      {task.description && (
        <span className="w-full text-sm text-neutral-500 truncate">
          {task.description}
        </span>
      )}
      <select
        value={task.status}
        onChange={(e) =>
          onUpdate(task.id, { status: e.target.value as TaskStatus })
        }
        className="px-2 py-1 rounded border border-neutral-300 dark:border-neutral-600 bg-white dark:bg-neutral-800 text-sm"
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
        className="px-2 py-1 rounded border border-neutral-300 dark:border-neutral-600 bg-white dark:bg-neutral-800 text-sm"
      >
        {PRIORITY_OPTIONS.map((p) => (
          <option key={p} value={p}>
            {p}
          </option>
        ))}
      </select>
      {task.dueDate && (
        <span className="text-xs text-neutral-500">
          Due: {new Date(task.dueDate).toLocaleDateString()}
        </span>
      )}
      <button
        type="button"
        onClick={() => onDelete(task.id)}
        className="ml-auto px-2 py-1 text-sm text-red-600 dark:text-red-400 hover:underline"
        aria-label={`Delete task ${task.title}`}
      >
        Delete
      </button>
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
      <p className="text-neutral-500 py-4">No tasks yet. Add one above.</p>
    );
  }

  return (
    <ul className="space-y-2">
      {tasks.map((task) => (
        <TaskItem
          key={task.id}
          task={task}
          onUpdate={onUpdate}
          onDelete={onDelete}
        />
      ))}
    </ul>
  );
}
