"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { tasksApi, type CreateTaskInput } from "@/lib/api";
import { cn } from "@/lib/utils";

interface CreateTaskModalProps {
  onClose: () => void;
}

export function CreateTaskModal({ onClose }: CreateTaskModalProps) {
  const queryClient = useQueryClient();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<CreateTaskInput["priority"]>("MEDIUM");
  const [dueDate, setDueDate] = useState("");

  const createMutation = useMutation({
    mutationFn: (data: CreateTaskInput) => tasksApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      onClose();
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    createMutation.mutate({
      title: title.trim(),
      ...(description.trim() && { description: description.trim() }),
      priority,
      ...(dueDate && { dueDate }),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="w-full max-w-lg rounded-lg border border-border bg-card p-6 shadow-xl">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-2xl font-semibold text-card-foreground">Create New Task</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 hover:bg-accent"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <label htmlFor="title" className="text-sm font-medium text-foreground">
              Task Title
            </label>
            <input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter task title"
              required
              className={cn(
                "flex h-9 w-full rounded-md border border-border bg-[var(--input-background)] px-3 py-1 text-base",
                "placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              )}
            />
          </div>
          <div className="space-y-2">
            <label htmlFor="description" className="text-sm font-medium text-foreground">
              Description
            </label>
            <textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Enter task description"
              rows={4}
              className={cn(
                "flex min-h-[100px] w-full rounded-md border border-border bg-[var(--input-background)] px-3 py-2 text-base resize-none",
                "placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              )}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label htmlFor="priority" className="text-sm font-medium text-foreground">
                Priority
              </label>
              <select
                id="priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value as CreateTaskInput["priority"])}
                className={cn(
                  "flex h-9 w-full rounded-md border border-border bg-[var(--input-background)] px-3 py-1 text-base",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                )}
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
              </select>
            </div>
            <div className="space-y-2">
              <label htmlFor="dueDate" className="text-sm font-medium text-foreground">
                Due Date
              </label>
              <input
                id="dueDate"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className={cn(
                  "flex h-9 w-full rounded-md border border-border bg-[var(--input-background)] px-3 py-1 text-base",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                )}
              />
            </div>
          </div>
          <div className="flex gap-3 pt-4">
            <button
              type="submit"
              disabled={createMutation.isPending}
              className={cn(
                "flex-1 inline-flex h-9 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground",
                "hover:bg-primary/90 disabled:opacity-50"
              )}
            >
              {createMutation.isPending ? "Creating…" : "Create Task"}
            </button>
            <button
              type="button"
              onClick={onClose}
              className={cn(
                "flex-1 inline-flex h-9 items-center justify-center rounded-md border border-border bg-background text-sm font-medium",
                "hover:bg-accent hover:text-accent-foreground"
              )}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
