import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { Role, UserStatus } from "@prisma/client";
import { jsonError } from "@/lib/auth";

const schema = z.object({
  loginId: z
    .string()
    .trim()
    .min(2, "아이디는 2자 이상이어야 합니다.")
    .max(40),
  password: z.string().min(6, "비밀번호는 6자 이상이어야 합니다.").max(100),
  name: z.string().trim().min(1, "이름을 입력하세요.").max(40),
  officePhone: z.string().trim().min(2, "내선/교무실 전화를 입력하세요.").max(40),
  adminCode: z.string().optional(),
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

  const { loginId, password, name, officePhone, adminCode } = parsed.data;

  const existing = await prisma.user.findUnique({ where: { loginId } });
  if (existing) {
    return jsonError("이미 사용 중인 아이디입니다.", 409);
  }

  const expectedAdmin = process.env.ADMIN_SIGNUP_CODE?.trim();
  const wantsAdmin = Boolean(adminCode?.trim());
  let role: Role = Role.TEACHER;
  let status: UserStatus = UserStatus.PENDING;

  if (wantsAdmin) {
    if (!expectedAdmin || adminCode!.trim() !== expectedAdmin) {
      return jsonError("관리자 가입 코드가 올바르지 않습니다.", 403);
    }
    role = Role.ADMIN;
    status = UserStatus.APPROVED;
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: {
      loginId,
      passwordHash,
      name,
      officePhone,
      role,
      status,
    },
  });

  return NextResponse.json(
    {
      user: {
        id: user.id,
        loginId: user.loginId,
        name: user.name,
        role: user.role,
        status: user.status,
      },
      message:
        status === UserStatus.APPROVED
          ? "관리자 계정이 생성되었습니다. 로그인하세요."
          : "가입 신청이 접수되었습니다. 관리자 승인 후 로그인할 수 있습니다.",
    },
    { status: 201 },
  );
}
