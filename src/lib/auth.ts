import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession, type SessionPayload } from "@/lib/session";
import { UserStatus } from "@prisma/client";

export function jsonError(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

export async function requireApprovedUser(): Promise<
  { session: SessionPayload } | { error: NextResponse }
> {
  const session = await getSession();
  if (!session) {
    return { error: jsonError("로그인이 필요합니다.", 401) };
  }
  const user = await prisma.user.findUnique({ where: { id: session.userId } });
  if (!user || user.status !== UserStatus.APPROVED) {
    return { error: jsonError("승인된 계정만 이용할 수 있습니다.", 403) };
  }
  return { session };
}

export async function requireAdmin(): Promise<
  { session: SessionPayload } | { error: NextResponse }
> {
  const auth = await requireApprovedUser();
  if ("error" in auth) return auth;
  if (auth.session.role !== "ADMIN") {
    return { error: jsonError("관리자만 접근할 수 있습니다.", 403) };
  }
  return auth;
}
