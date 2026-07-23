"use client";

import { useCallback, useEffect, useState } from "react";

type UserRow = {
  id: string;
  loginId: string;
  name: string;
  officePhone: string;
  role: "TEACHER" | "ADMIN";
  status: "PENDING" | "APPROVED" | "REJECTED";
  rejectReason: string | null;
  createdAt: string;
};

type ReservationRow = {
  id: string;
  date: string;
  period: number;
  memo: string | null;
  user: { id: string; name: string; loginId: string };
};

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [reservations, setReservations] = useState<ReservationRow[]>([]);
  const [filter, setFilter] = useState<"PENDING" | "ALL">("PENDING");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const q = filter === "PENDING" ? "?status=PENDING" : "";
      const [uRes, rRes] = await Promise.all([
        fetch(`/api/admin/users${q}`),
        fetch("/api/reservations"),
      ]);
      const uData = await uRes.json();
      const rData = await rRes.json();
      if (!uRes.ok) {
        setError(uData.error ?? "권한 또는 불러오기 오류");
        return;
      }
      setUsers(uData.users);
      if (rRes.ok) setReservations(rData.reservations);
    } catch {
      setError("네트워크 오류");
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    void load();
  }, [load]);

  async function act(id: string, action: "approve" | "reject") {
    let rejectReason: string | undefined;
    if (action === "reject") {
      rejectReason = prompt("거절 사유 (선택)") ?? undefined;
    }
    const res = await fetch(`/api/admin/users/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, rejectReason }),
    });
    const data = await res.json();
    if (!res.ok) {
      alert(data.error ?? "처리 실패");
      return;
    }
    await load();
  }

  async function forceCancel(id: string) {
    if (!confirm("이 예약을 강제 취소할까요?")) return;
    const res = await fetch(`/api/reservations/${id}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) {
      alert(data.error ?? "취소 실패");
      return;
    }
    await load();
  }

  const statusLabel: Record<UserRow["status"], string> = {
    PENDING: "대기",
    APPROVED: "승인",
    REJECTED: "거절",
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
          승인 관리
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          가입 승인·거절 및 타인 예약 강제 취소
        </p>
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setFilter("PENDING")}
          className={`rounded-lg px-3 py-1.5 text-sm ${
            filter === "PENDING"
              ? "bg-teal-800 text-white"
              : "border border-stone-300 bg-white"
          }`}
        >
          대기만
        </button>
        <button
          type="button"
          onClick={() => setFilter("ALL")}
          className={`rounded-lg px-3 py-1.5 text-sm ${
            filter === "ALL"
              ? "bg-teal-800 text-white"
              : "border border-stone-300 bg-white"
          }`}
        >
          전체
        </button>
      </div>

      {loading ? (
        <p className="text-sm text-stone-500">불러오는 중…</p>
      ) : error ? (
        <p className="text-sm text-red-700">{error}</p>
      ) : (
        <ul className="space-y-2">
          {users.length === 0 ? (
            <li className="rounded-xl border border-dashed border-stone-300 px-4 py-6 text-center text-sm text-stone-500">
              표시할 사용자가 없습니다.
            </li>
          ) : (
            users.map((u) => (
              <li
                key={u.id}
                className="rounded-xl border border-stone-200 bg-white px-4 py-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-medium">
                      {u.name}{" "}
                      <span className="text-sm font-normal text-stone-500">
                        ({u.loginId})
                      </span>
                    </p>
                    <p className="mt-0.5 text-sm text-stone-600">
                      내선 {u.officePhone} · {statusLabel[u.status]}
                      {u.role === "ADMIN" ? " · 관리자" : ""}
                    </p>
                    {u.rejectReason ? (
                      <p className="mt-1 text-sm text-amber-800">
                        거절: {u.rejectReason}
                      </p>
                    ) : null}
                  </div>
                  {u.status === "PENDING" || u.status === "REJECTED" ? (
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => act(u.id, "approve")}
                        className="rounded-lg bg-teal-800 px-3 py-1.5 text-sm text-white"
                      >
                        승인
                      </button>
                      {u.status === "PENDING" ? (
                        <button
                          type="button"
                          onClick={() => act(u.id, "reject")}
                          className="rounded-lg border border-stone-300 px-3 py-1.5 text-sm"
                        >
                          거절
                        </button>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              </li>
            ))
          )}
        </ul>
      )}

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">이번 달 전체 예약</h2>
        <ul className="space-y-2">
          {reservations.length === 0 ? (
            <li className="text-sm text-stone-500">예약 없음</li>
          ) : (
            reservations.map((r) => (
              <li
                key={r.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-stone-200 bg-white px-4 py-3"
              >
                <div>
                  <p className="font-medium">
                    {r.date} · {r.period}교시 · {r.user.name}
                  </p>
                  {r.memo ? (
                    <p className="text-sm text-stone-600">{r.memo}</p>
                  ) : null}
                </div>
                <button
                  type="button"
                  onClick={() => forceCancel(r.id)}
                  className="shrink-0 rounded-lg border border-red-200 px-3 py-1.5 text-sm text-red-800 hover:bg-red-50"
                >
                  강제 취소
                </button>
              </li>
            ))
          )}
        </ul>
      </section>
    </div>
  );
}
