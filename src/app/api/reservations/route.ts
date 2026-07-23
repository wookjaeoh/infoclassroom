import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { jsonError, requireApprovedUser } from "@/lib/auth";
import { isValidPeriod } from "@/lib/constants";
import { isBookableDate, monthBounds } from "@/lib/dates";

export async function GET(req: Request) {
  const auth = await requireApprovedUser();
  if ("error" in auth) return auth.error;

  const { searchParams } = new URL(req.url);
  const scope = searchParams.get("scope") ?? "month";

  if (scope === "mine") {
    const rows = await prisma.reservation.findMany({
      where: { userId: auth.session.userId },
      orderBy: [{ date: "asc" }, { period: "asc" }],
      include: {
        user: { select: { name: true, loginId: true } },
      },
    });
    return NextResponse.json({ reservations: rows });
  }

  const { startKey, endKey } = monthBounds();
  const rows = await prisma.reservation.findMany({
    where: {
      date: { gte: startKey, lte: endKey },
    },
    orderBy: [{ date: "asc" }, { period: "asc" }],
    include: {
      user: { select: { id: true, name: true, loginId: true } },
    },
  });

  return NextResponse.json({
    reservations: rows,
    range: { start: startKey, end: endKey },
    currentUserId: auth.session.userId,
  });
}

const createSchema = z.object({
  slots: z
    .array(
      z.object({
        date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
        period: z.number().int(),
      }),
    )
    .min(1, "슬롯을 하나 이상 선택하세요."),
  memo: z.string().trim().max(500).optional(),
});

export async function POST(req: Request) {
  const auth = await requireApprovedUser();
  if ("error" in auth) return auth.error;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return jsonError("잘못된 요청입니다.");
  }

  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message ?? "입력값을 확인하세요.");
  }

  const { slots, memo } = parsed.data;

  const seen = new Set<string>();
  for (const slot of slots) {
    if (!isValidPeriod(slot.period)) {
      return jsonError("교시는 1~7만 가능합니다.");
    }
    if (!isBookableDate(slot.date)) {
      return jsonError(
        `${slot.date} ${slot.period}교시는 예약할 수 없습니다. (오늘~이번 달만)`,
      );
    }
    const key = `${slot.date}:${slot.period}`;
    if (seen.has(key)) {
      return jsonError("중복된 슬롯이 있습니다.");
    }
    seen.add(key);
  }

  const groupId = randomUUID();
  const memoValue = memo?.trim() ? memo.trim() : null;

  try {
    const created = await prisma.$transaction(
      slots.map((slot) =>
        prisma.reservation.create({
          data: {
            date: slot.date,
            period: slot.period,
            memo: memoValue,
            groupId,
            userId: auth.session.userId,
          },
        }),
      ),
    );
    return NextResponse.json({ reservations: created, groupId }, { status: 201 });
  } catch (e) {
    if (
      e instanceof Prisma.PrismaClientKnownRequestError &&
      e.code === "P2002"
    ) {
      return jsonError("이미 예약된 슬롯이 포함되어 있습니다. 다시 선택하세요.", 409);
    }
    throw e;
  }
}
