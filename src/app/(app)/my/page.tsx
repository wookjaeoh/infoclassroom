"use client";

import { useCallback, useEffect, useState } from "react";

type Row = {
  id: string;
  date: string;
  period: number;
  memo: string | null;
  groupId: string;
};

export default function MyReservationsPage() {
  const [rows, setRows] = useState<Row[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/reservations?scope=mine");
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "불러오기 실패");
        return;
      }
      setRows(data.reservations);
    } catch {
      setError("네트워크 오류");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function cancel(id: string) {
    if (!confirm("이 예약을 취소할까요?")) return;
    const res = await fetch(`/api/reservations/${id}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) {
      alert(data.error ?? "취소 실패");
      return;
    }
    await load();
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
          내 예약
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          수정은 불가합니다. 취소 후 다시 예약하세요.
        </p>
      </div>

      {loading ? (
        <p className="text-sm text-stone-500">불러오는 중…</p>
      ) : error ? (
        <p className="text-sm text-red-700">{error}</p>
      ) : rows.length === 0 ? (
        <p className="rounded-xl border border-dashed border-stone-300 bg-white/60 px-4 py-8 text-center text-sm text-stone-500">
          예약이 없습니다.
        </p>
      ) : (
        <ul className="space-y-2">
          {rows.map((r) => (
            <li
              key={r.id}
              className="flex items-center justify-between gap-3 rounded-xl border border-stone-200 bg-white px-4 py-3"
            >
              <div>
                <p className="font-medium">
                  {r.date} · {r.period}교시
                </p>
                {r.memo ? (
                  <p className="mt-0.5 text-sm text-stone-600">{r.memo}</p>
                ) : null}
              </div>
              <button
                type="button"
                onClick={() => cancel(r.id)}
                className="shrink-0 rounded-lg border border-stone-300 px-3 py-1.5 text-sm text-stone-700 hover:bg-stone-50"
              >
                취소
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
