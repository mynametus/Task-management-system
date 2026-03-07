import { UserRole } from "@prisma/client";
import { prisma } from "@/lib/server/db";

export async function ensureProjectAccess(
  userId: string,
  userRole: UserRole,
  projectId: string
) {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    include: { members: true },
  });
  if (!project) return { error: "Project not found", status: 404 as const };
  if (userRole === UserRole.ADMIN || project.ownerId === userId) return {};
  const isMember = project.members.some((m) => m.userId === userId);
  if (!isMember) return { error: "Access denied to this project", status: 403 as const };
  return {};
}

export async function getTaskWithAccess(
  userId: string,
  userRole: UserRole,
  taskId: string
) {
  const task = await prisma.task.findUnique({
    where: { id: taskId },
    include: {
      project: { include: { members: true } },
      assignee: { select: { id: true, name: true, email: true } },
    },
  });
  if (!task) return { error: "Task not found", status: 404 as const };
  if (
    userRole !== UserRole.ADMIN &&
    task.project.ownerId !== userId &&
    !task.project.members.some((m) => m.userId === userId) &&
    task.assigneeId !== userId
  ) {
    return { error: "Access denied to this task", status: 403 as const };
  }
  return { task };
}
