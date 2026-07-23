import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  createSessionToken,
  setSessionCookie,
} from "@/lib/session";
import { UserStatus } from "@prisma/client";
import { jsonError } from "@/lib/auth";

const schema = z.object({
  loginId: z.string().trim().min(1, "아이디를 입력하세요."),
  password: z.string().min(1, "비밀번호를 입력하세요."),
});

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return jsonError("잘못된 요청입니다.");
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message ?? "입력값을 확인하세요.");
  }

  const { loginId, password } = parsed.data;
  const user = await prisma.user.findUnique({ where: { loginId } });
  if (!user) {
    return jsonError("아이디 또는 비밀번호가 올바르지 않습니다.", 401);
  }

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) {
    return jsonError("아이디 또는 비밀번호가 올바르지 않습니다.", 401);
  }

  if (user.status === UserStatus.PENDING) {
    return NextResponse.json(
      {
        error: "승인 대기 중입니다. 관리자 승인 후 로그인할 수 있습니다.",
        status: "PENDING",
      },
      { status: 403 },
    );
  }

  if (user.status === UserStatus.REJECTED) {
    return NextResponse.json(
      {
        error:
          user.rejectReason?.trim()
            ? `승인이 거절되었습니다: ${user.rejectReason}`
            : "승인이 거절되었습니다. 동일 계정으로 재신청할 수 있습니다.",
        status: "REJECTED",
        rejectReason: user.rejectReason,
      },
      { status: 403 },
    );
  }

  const token = await createSessionToken({
    userId: user.id,
    loginId: user.loginId,
    name: user.name,
    role: user.role,
  });
  await setSessionCookie(token);

  return NextResponse.json({
    user: {
      id: user.id,
      loginId: user.loginId,
      name: user.name,
      role: user.role,
    },
  });
}
