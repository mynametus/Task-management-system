import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { UserRole } from "@prisma/client";
import { getSession, requireSession } from "@/lib/server/auth-api";
import { getTaskWithAccess } from "@/lib/server/task-access";
import { prisma } from "@/lib/server/db";

const updateSchema = z.object({
  title: z.string().min(1).optional(),
  description: z.string().optional(),
  status: z.enum(["TODO", "IN_PROGRESS", "REVIEW", "DONE"]).optional(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH"]).optional(),
  dueDate: z.string().optional().nullable(),
  projectId: z.string().optional(),
  assigneeId: z.string().optional().nullable(),
});

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession(_req);
  requireSession(session);
  const { id } = await params;

  const result = await getTaskWithAccess(
    session.userId,
    session.role as UserRole,
    id
  );
  if ("error" in result) {
    return NextResponse.json(
      { message: result.error },
      { status: result.status }
    );
  }
  const { task } = result;
  const { project, ...rest } = task;
  return NextResponse.json({
    ...rest,
    project: { id: project.id, name: project.name },
  });
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession(req);
  requireSession(session);
  const { id } = await params;

  const result = await getTaskWithAccess(
    session.userId,
    session.role as UserRole,
    id
  );
  if ("error" in result) {
    return NextResponse.json(
      { message: result.error },
      { status: result.status }
    );
  }
  const { task } = result;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    body = {};
  }

  if (
    session.role !== UserRole.ADMIN &&
    task.project.ownerId !== session.userId
  ) {
    const manager = task.project.members.find(
      (m) => m.userId === session.userId && m.role === "MANAGER"
    );
    const isAssignee = task.assigneeId === session.userId;
    if (!manager && !isAssignee) {
      return NextResponse.json(
        { message: "Cannot update this task" },
        { status: 403 }
      );
    }
    if (!manager && isAssignee && typeof body === "object" && body !== null && "assigneeId" in body) {
      return NextResponse.json(
        { message: "Only manager can change assignee" },
        { status: 403 }
      );
    }
  }

  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { message: parsed.error.errors[0]?.message ?? "Validation failed" },
      { status: 400 }
    );
  }
  const data = parsed.data;
  const updatePayload: Record<string, unknown> = { ...data };
  if (data.dueDate !== undefined) {
    updatePayload.dueDate = data.dueDate ? new Date(data.dueDate) : null;
  }

  const updated = await prisma.task.update({
    where: { id },
    data: updatePayload as object,
    include: {
      project: { select: { id: true, name: true } },
      assignee: { select: { id: true, name: true, email: true } },
    },
  });
  return NextResponse.json(updated);
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession(_req);
  requireSession(session);
  const { id } = await params;

  const result = await getTaskWithAccess(
    session.userId,
    session.role as UserRole,
    id
  );
  if ("error" in result) {
    return NextResponse.json(
      { message: result.error },
      { status: result.status }
    );
  }
  const { task } = result;

  if (
    session.role !== UserRole.ADMIN &&
    task.project.ownerId !== session.userId
  ) {
    const isManager = task.project.members.some(
      (m) => m.userId === session.userId && m.role === "MANAGER"
    );
    if (!isManager) {
      return NextResponse.json(
        { message: "Cannot delete this task" },
        { status: 403 }
      );
    }
  }

  await prisma.task.delete({ where: { id } });
  return new NextResponse(null, { status: 204 });
}
