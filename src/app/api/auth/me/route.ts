import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { jsonError } from "@/lib/auth";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return jsonError("로그인이 필요합니다.", 401);
  }

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: {
      id: true,
      loginId: true,
      name: true,
      officePhone: true,
      role: true,
      status: true,
    },
  });

  if (!user) {
    return jsonError("사용자를 찾을 수 없습니다.", 404);
  }

  return NextResponse.json({ user });
}
