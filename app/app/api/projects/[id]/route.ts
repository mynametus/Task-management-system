import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSession, requireSession } from "@/lib/server/auth-api";
import { canAccessProject } from "@/lib/server/project-access";
import { prisma } from "@/lib/server/db";

const updateSchema = z.object({
  name: z.string().min(1).optional(),
  description: z.string().optional(),
});

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession(req);
  requireSession(session);
  const { id } = await params;

  const result = await canAccessProject(
    session.userId,
    session.role as import("@prisma/client").UserRole,
    id,
    true
  );
  if ("error" in result) {
    return NextResponse.json(
      { message: result.error },
      { status: result.status }
    );
  }

  const project = await prisma.project.findUnique({
    where: { id },
    include: {
      owner: { select: { id: true, name: true, email: true } },
      members: {
        include: { user: { select: { id: true, name: true, email: true } } },
      },
      _count: { select: { tasks: true } },
    },
  });
  if (!project) {
    return NextResponse.json({ message: "Project not found" }, { status: 404 });
  }
  return NextResponse.json(project);
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession(req);
  requireSession(session);
  const { id } = await params;

  const result = await canAccessProject(
    session.userId,
    session.role as import("@prisma/client").UserRole,
    id,
    false
  );
  if ("error" in result) {
    return NextResponse.json(
      { message: result.error },
      { status: result.status }
    );
  }

  const parsed = updateSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json(
      { message: parsed.error.errors[0]?.message ?? "Validation failed" },
      { status: 400 }
    );
  }

  const project = await prisma.project.update({
    where: { id },
    data: parsed.data,
    include: { owner: { select: { id: true, name: true, email: true } } },
  });
  return NextResponse.json(project);
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession(_req);
  requireSession(session);
  const { id } = await params;

  const result = await canAccessProject(
    session.userId,
    session.role as import("@prisma/client").UserRole,
    id,
    false
  );
  if ("error" in result) {
    return NextResponse.json(
      { message: result.error },
      { status: result.status }
    );
  }

  await prisma.project.delete({ where: { id } });
  return new NextResponse(null, { status: 204 });
}
