import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSession, requireSession } from "@/lib/server/auth-api";
import { canAccessProject } from "@/lib/server/project-access";
import { prisma } from "@/lib/server/db";

const bodySchema = z.object({
  userId: z.string(),
  role: z.enum(["MANAGER", "MEMBER"]),
});

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession(req);
  requireSession(session);
  const { id: projectId } = await params;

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

  const parsed = bodySchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json(
      { message: parsed.error.errors[0]?.message ?? "Validation failed" },
      { status: 400 }
    );
  }
  const { userId, role } = parsed.data;

  const member = await prisma.projectMember.create({
    data: { projectId, userId, role },
    include: { user: { select: { id: true, name: true, email: true } } },
  });
  return NextResponse.json(member);
}
