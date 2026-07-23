import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { UserStatus } from "@prisma/client";
import { jsonError } from "@/lib/auth";

const schema = z.object({
  loginId: z.string().trim().min(1),
  password: z.string().min(1),
  officePhone: z.string().trim().min(2).max(40).optional(),
});

/** Rejected users re-apply with same account (must prove password). */
export async function POST(req: Request) {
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

  const { loginId, password, officePhone } = parsed.data;
  const user = await prisma.user.findUnique({ where: { loginId } });
  if (!user) {
    return jsonError("계정을 찾을 수 없습니다.", 404);
  }

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) {
    return jsonError("비밀번호가 올바르지 않습니다.", 401);
  }

  if (user.status === UserStatus.APPROVED) {
    return jsonError("이미 승인된 계정입니다. 로그인하세요.");
  }
  if (user.status === UserStatus.PENDING) {
    return jsonError("이미 승인 대기 중입니다.");
  }

  const updated = await prisma.user.update({
    where: { id: user.id },
    data: {
      status: UserStatus.PENDING,
      rejectReason: null,
      ...(officePhone ? { officePhone } : {}),
    },
  });

  return NextResponse.json({
    message: "재신청이 접수되었습니다. 관리자 승인 후 로그인할 수 있습니다.",
    status: updated.status,
  });
}
