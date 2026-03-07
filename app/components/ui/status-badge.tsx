import { cn } from "@/lib/utils";
import type { TaskStatus } from "@/types";

const statusConfig: Record<TaskStatus, { label: string; className: string }> = {
  TODO: { label: "To Do", className: "bg-gray-100 text-gray-700 border-gray-200 dark:bg-gray-800 dark:text-gray-300" },
  IN_PROGRESS: { label: "In Progress", className: "bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300" },
  REVIEW: { label: "Review", className: "bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-300" },
  DONE: { label: "Done", className: "bg-green-100 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-300" },
};

export function StatusBadge({ status }: { status: TaskStatus }) {
  const { label, className } = statusConfig[status] ?? statusConfig.TODO;
  return (
    <span className={cn("inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium", className)}>
      {label}
    </span>
  );
}
