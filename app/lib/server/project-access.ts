import { UserRole, ProjectMemberRole } from "@prisma/client";
import { prisma } from "@/lib/server/db";

export async function canAccessProject(
  userId: string,
  userRole: UserRole,
  projectId: string,
  allowMember = false
) {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    include: { members: true },
  });
  if (!project) return { error: "Project not found", status: 404 as const };
  if (userRole === UserRole.ADMIN) return { project };
  if (project.ownerId === userId) return { project };
  const member = project.members.find((m) => m.userId === userId);
  if (member && (allowMember || member.role === ProjectMemberRole.MANAGER))
    return { project };
  return { error: "Access denied to this project", status: 403 as const };
}
