import { NextRequest, NextResponse } from "next/server";
import { getSession, requireSession } from "@/lib/server/auth-api";
import { canAccessProject } from "@/lib/server/project-access";
import { prisma } from "@/lib/server/db";

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string; userId: string }> }
) {
  const session = await getSession(_req);
  requireSession(session);
  const { id: projectId, userId: memberUserId } = await params;

  const result = await canAccessProject(
    session.userId,
    session.role as import("@prisma/client").UserRole,
    projectId,
    false
  );
  if ("error" in result) {
    return NextResponse.json(
      { message: result.error },
      { status: result.status }
    );
  }

  await prisma.projectMember.deleteMany({
    where: { projectId, userId: memberUserId },
  });
  return new NextResponse(null, { status: 204 });
}
