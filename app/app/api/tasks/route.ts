import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { UserRole, TaskStatus } from "@prisma/client";
import { getSession, requireSession } from "@/lib/server/auth-api";
import { ensureProjectAccess } from "@/lib/server/task-access";
import { prisma } from "@/lib/server/db";

const createSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  status: z.enum(["TODO", "IN_PROGRESS", "REVIEW", "DONE"]).optional(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH"]).optional(),
  dueDate: z.string().optional(),
  projectId: z.string(),
  assigneeId: z.string().optional(),
});

const statusEnum = z.enum(["TODO", "IN_PROGRESS", "REVIEW", "DONE"]);

export async function GET(req: NextRequest) {
  const session = await getSession(req);
  requireSession(session);

  const { searchParams } = new URL(req.url);
  const projectId = searchParams.get("projectId") ?? undefined;
  const assigneeId = searchParams.get("assigneeId") ?? undefined;
  const statusParam = searchParams.get("status");
  const status = statusParam ? statusEnum.safeParse(statusParam).success ? (statusParam as TaskStatus) : undefined : undefined;

  const where: Record<string, unknown> = {};
  if (projectId) where.projectId = projectId;
  if (assigneeId) where.assigneeId = assigneeId;
  if (status) where.status = status;
  if (session.role !== UserRole.ADMIN) {
    where.OR = [
      { project: { ownerId: session.userId } },
      { project: { members: { some: { userId: session.userId } } } },
      { assigneeId: session.userId },
    ];
  }

  const tasks = await prisma.task.findMany({
    where: where as object,
    orderBy: [{ createdAt: "desc" }],
    include: {
      project: { select: { id: true, name: true } },
      assignee: { select: { id: true, name: true, email: true } },
    },
  });
  return NextResponse.json(tasks);
}

export async function POST(req: NextRequest) {
  const session = await getSession(req);
  requireSession(session);

  const parsed = createSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json(
      { message: parsed.error.errors[0]?.message ?? "Validation failed" },
      { status: 400 }
    );
  }
  const data = parsed.data;

  const access = await ensureProjectAccess(
    session.userId,
    session.role as UserRole,
    data.projectId
  );
  if ("error" in access) {
    return NextResponse.json(
      { message: access.error },
      { status: access.status }
    );
  }

  const task = await prisma.task.create({
    data: {
      title: data.title,
      description: data.description ?? null,
      status: (data.status as TaskStatus) ?? "TODO",
      priority: (data.priority as import("@prisma/client").TaskPriority) ?? "MEDIUM",
      dueDate: data.dueDate ? new Date(data.dueDate) : null,
      projectId: data.projectId,
      assigneeId: data.assigneeId ?? null,
    },
    include: {
      project: { select: { id: true, name: true } },
      assignee: { select: { id: true, name: true, email: true } },
    },
  });
  return NextResponse.json(task);
}
