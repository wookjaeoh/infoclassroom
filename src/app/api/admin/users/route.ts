import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { jsonError, requireAdmin } from "@/lib/auth";
import { UserStatus } from "@prisma/client";

export async function GET(req: Request) {
  const auth = await requireAdmin();
  if ("error" in auth) return auth.error;

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");

  const users = await prisma.user.findMany({
    where:
      status && Object.values(UserStatus).includes(status as UserStatus)
        ? { status: status as UserStatus }
        : undefined,
    orderBy: [{ status: "asc" }, { createdAt: "desc" }],
    select: {
      id: true,
      loginId: true,
      name: true,
      officePhone: true,
      role: true,
      status: true,
      rejectReason: true,
      createdAt: true,
    },
  });

  return NextResponse.json({ users });
}
