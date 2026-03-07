import { NextRequest, NextResponse } from "next/server";
import { getSession, requireSession } from "@/lib/server/auth-api";
import { prisma } from "@/lib/server/db";

export async function GET(req: NextRequest) {
  const session = await getSession(req);
  requireSession(session);

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
  });
  if (!user) {
    return NextResponse.json({ message: "User not found" }, { status: 404 });
  }

  const { password: _, ...safeUser } = user;
  return NextResponse.json(safeUser);
}
