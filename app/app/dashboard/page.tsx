"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { CheckCircle2, Clock, ListTodo, AlertCircle } from "lucide-react";
import { tasksApi } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { AppHeader } from "@/components/app-header";
import { TaskCard } from "@/components/task-card";
import { TaskDetailModal } from "@/components/task-detail-modal";
import { cn } from "@/lib/utils";

const statsConfig = [
  {
    title: "Total Tasks",
    icon: ListTodo,
    color: "text-blue-600",
    bgColor: "bg-blue-50 dark:bg-blue-900/20",
  },
  {
    title: "In Progress",
    icon: Clock,
    color: "text-amber-600",
    bgColor: "bg-amber-50 dark:bg-amber-900/20",
  },
  {
    title: "Completed",
    icon: CheckCircle2,
    color: "text-green-600",
    bgColor: "bg-green-50 dark:bg-green-900/20",
  },
  {
    title: "Upcoming Deadlines",
    icon: AlertCircle,
    color: "text-red-600",
    bgColor: "bg-red-50 dark:bg-red-900/20",
  },
];

export default function DashboardPage() {
  const user = useAuth();
  const [search, setSearch] = useState("");
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);

  const { data: tasks = [], isLoading } = useQuery({
    queryKey: ["tasks", search || undefined],
    queryFn: () => tasksApi.list(search ? { search } : undefined),
  });

  const totalTasks = tasks.length;
  const inProgress = tasks.filter((t) => t.status === "IN_PROGRESS").length;
  const completed = tasks.filter((t) => t.status === "DONE").length;
  const now = new Date();
  const upcomingDeadlines = tasks.filter(
    (t) => t.dueDate && new Date(t.dueDate) >= now && t.status !== "DONE"
  ).length;

  const statsValues = [totalTasks, inProgress, completed, upcomingDeadlines];
  const recentTasks = tasks.filter((t) => t.status !== "DONE").slice(0, 4);
  const selectedTask = selectedTaskId ? tasks.find((t) => t.id === selectedTaskId) : null;

  return (
    <>
      <AppHeader title="Dashboard" user={user} searchValue={search} onSearchChange={setSearch} />
      <main className="flex-1 overflow-y-auto p-8">
        <div className="mb-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {statsConfig.map((stat, i) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.title}
                className={cn(
                  "flex flex-col gap-6 rounded-xl border border-border bg-card text-card-foreground p-6"
                )}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">{stat.title}</p>
                    <h3 className="mt-2 text-3xl font-semibold">{statsValues[i]}</h3>
                  </div>
                  <div className={cn("rounded-lg p-3", stat.bgColor)}>
                    <Icon className={cn("h-6 w-6", stat.color)} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        <div className="rounded-xl border border-border bg-card">
          <div className="border-b border-border px-6 pt-6">
            <h2 className="text-lg font-semibold leading-none text-card-foreground">Recent Tasks</h2>
          </div>
          <div className="p-6">
            {isLoading ? (
              <p className="text-muted-foreground">Loading tasks…</p>
            ) : recentTasks.length === 0 ? (
              <p className="text-muted-foreground">No recent tasks.</p>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {recentTasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onClick={() => setSelectedTaskId(task.id)}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
      {selectedTask && (
        <TaskDetailModal
          task={selectedTask}
          onClose={() => setSelectedTaskId(null)}
          onUpdate={() => setSelectedTaskId(null)}
        />
      )}
    </>
  );
}
