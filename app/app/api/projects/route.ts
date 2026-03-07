import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { UserRole } from "@prisma/client";
import { getSession, requireSession } from "@/lib/server/auth-api";
import { prisma } from "@/lib/server/db";

const createSchema = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string().optional(),
});

export async function GET(req: NextRequest) {
  const session = await getSession(req);
  requireSession(session);

  if (session.role === UserRole.ADMIN) {
    const list = await prisma.project.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        owner: { select: { id: true, name: true, email: true } },
        _count: { select: { tasks: true, members: true } },
      },
    });
    return NextResponse.json(list);
  }

  const memberProjects = await prisma.projectMember.findMany({
    where: { userId: session.userId },
    select: { projectId: true },
  });
  const owned = await prisma.project.findMany({
    where: { ownerId: session.userId },
    orderBy: { createdAt: "desc" },
    include: {
      owner: { select: { id: true, name: true, email: true } },
      _count: { select: { tasks: true, members: true } },
    },
  });
  const otherIds = memberProjects
    .map((m) => m.projectId)
    .filter((id) => !owned.some((p) => p.id === id));
  if (otherIds.length === 0) return NextResponse.json(owned);
  const asMember = await prisma.project.findMany({
    where: { id: { in: otherIds } },
    orderBy: { createdAt: "desc" },
    include: {
      owner: { select: { id: true, name: true, email: true } },
      _count: { select: { tasks: true, members: true } },
    },
  });
  const combined = [...owned, ...asMember].sort(
    (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
  );
  return NextResponse.json(combined);
}

export async function POST(req: NextRequest) {
  const session = await getSession(req);
  requireSession(session);

  if (session.role !== UserRole.ADMIN && session.role !== UserRole.MANAGER) {
    return NextResponse.json(
      { message: "Only Admin or Manager can create projects" },
      { status: 403 }
    );
  }

  const parsed = createSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json(
      { message: parsed.error.errors[0]?.message ?? "Validation failed" },
      { status: 400 }
    );
  }
  const { name, description } = parsed.data;

  const project = await prisma.project.create({
    data: {
      name,
      description: description ?? null,
      ownerId: session.userId,
      members: {
        create: {
          userId: session.userId,
          role: "MANAGER" as const,
        },
      },
    },
    include: { owner: { select: { id: true, name: true, email: true } } },
  });
  return NextResponse.json(project);
}
