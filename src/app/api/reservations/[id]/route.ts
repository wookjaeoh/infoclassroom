import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { jsonError, requireApprovedUser } from "@/lib/auth";

type Ctx = { params: Promise<{ id: string }> };

export async function DELETE(_req: Request, ctx: Ctx) {
  const auth = await requireApprovedUser();
  if ("error" in auth) return auth.error;

  const { id } = await ctx.params;
  const reservation = await prisma.reservation.findUnique({ where: { id } });
  if (!reservation) {
    return jsonError("예약을 찾을 수 없습니다.", 404);
  }

  const isOwner = reservation.userId === auth.session.userId;
  const isAdmin = auth.session.role === "ADMIN";
  if (!isOwner && !isAdmin) {
    return jsonError("본인 예약만 취소할 수 있습니다.", 403);
  }

  await prisma.reservation.delete({ where: { id } });
  return NextResponse.json({
    ok: true,
    forced: isAdmin && !isOwner,
  });
}
