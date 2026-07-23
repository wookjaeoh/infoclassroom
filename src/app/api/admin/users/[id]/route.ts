import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { jsonError, requireAdmin } from "@/lib/auth";
import { UserStatus } from "@prisma/client";

type Ctx = { params: Promise<{ id: string }> };

const schema = z.object({
  action: z.enum(["approve", "reject"]),
  rejectReason: z.string().trim().max(300).optional(),
});

export async function PATCH(req: Request, ctx: Ctx) {
  const auth = await requireAdmin();
  if ("error" in auth) return auth.error;

  const { id } = await ctx.params;
  if (id === auth.session.userId) {
    return jsonError("본인 계정 상태는 여기서 변경할 수 없습니다.");
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return jsonError("잘못된 요청입니다.");
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return jsonError("입력값을 확인하세요.");
  }

  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) {
    return jsonError("사용자를 찾을 수 없습니다.", 404);
  }

  if (parsed.data.action === "approve") {
    const updated = await prisma.user.update({
      where: { id },
      data: { status: UserStatus.APPROVED, rejectReason: null },
      select: {
        id: true,
        loginId: true,
        name: true,
        status: true,
        role: true,
      },
    });
    return NextResponse.json({ user: updated });
  }

  const updated = await prisma.user.update({
    where: { id },
    data: {
      status: UserStatus.REJECTED,
      rejectReason: parsed.data.rejectReason?.trim() || null,
    },
    select: {
      id: true,
      loginId: true,
      name: true,
      status: true,
      rejectReason: true,
      role: true,
    },
  });
  return NextResponse.json({ user: updated });
}
