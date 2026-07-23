"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { PERIODS } from "@/lib/constants";
import { daysInCurrentMonth, todayKey, weekdayLabel } from "@/lib/dates";

type ReservationRow = {
  id: string;
  date: string;
  period: number;
  memo: string | null;
  userId: string;
  user: { id: string; name: string; loginId: string };
};

type SlotKey = string;

function keyOf(date: string, period: number): SlotKey {
  return `${date}:${period}`;
}

export function CalendarBoard() {
  const dates = useMemo(() => daysInCurrentMonth(), []);
  const today = todayKey();
  const [selectedDate, setSelectedDate] = useState(
    dates.includes(today) ? today : dates[0]!,
  );
  const [rows, setRows] = useState<ReservationRow[]>([]);
  const [currentUserId, setCurrentUserId] = useState<string>("");
  const [selected, setSelected] = useState<Set<SlotKey>>(new Set());
  const [memo, setMemo] = useState("");
  const [error, setError] = useState("");
  const [okMsg, setOkMsg] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/reservations");
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "불러오기 실패");
        return;
      }
      setRows(data.reservations);
      setCurrentUserId(data.currentUserId);
    } catch {
      setError("네트워크 오류");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const bookedMap = useMemo(() => {
    const m = new Map<SlotKey, ReservationRow>();
    for (const r of rows) m.set(keyOf(r.date, r.period), r);
    return m;
  }, [rows]);

  const bookableDates = dates.filter((d) => d >= today);

  function toggleSlot(date: string, period: number) {
    const k = keyOf(date, period);
    if (bookedMap.has(k)) return;
    if (date < today) return;
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(k)) next.delete(k);
      else next.add(k);
      return next;
    });
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (selected.size === 0) {
      setError("슬롯을 하나 이상 선택하세요.");
      return;
    }
    setSubmitting(true);
    setError("");
    setOkMsg("");
    const slots = [...selected].map((k) => {
      const [date, period] = k.split(":");
      return { date: date!, period: Number(period) };
    });
    try {
      const res = await fetch("/api/reservations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slots, memo: memo.trim() || undefined }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "예약 실패");
        return;
      }
      setSelected(new Set());
      setMemo("");
      setOkMsg(`${slots.length}개 슬롯이 예약되었습니다.`);
      await load();
    } catch {
      setError("네트워크 오류");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
          이번 달 예약
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          교시를 여러 칸 선택할 수 있습니다. 이미 예약된 칸은 선택할 수 없습니다.
        </p>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {bookableDates.map((d) => {
          const active = d === selectedDate;
          return (
            <button
              key={d}
              type="button"
              onClick={() => setSelectedDate(d)}
              className={`shrink-0 rounded-lg border px-3 py-2 text-left text-sm ${
                active
                  ? "border-teal-800 bg-teal-800 text-white"
                  : "border-stone-200 bg-white text-stone-700"
              }`}
            >
              <div className="font-medium">
                {d.slice(5).replace("-", "/")} ({weekdayLabel(d)})
              </div>
            </button>
          );
        })}
      </div>

      {loading ? (
        <p className="text-sm text-stone-500">불러오는 중…</p>
      ) : (
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {PERIODS.map((period) => {
            const k = keyOf(selectedDate, period);
            const booked = bookedMap.get(k);
            const isSelected = selected.has(k);
            const past = selectedDate < today;
            const disabled = Boolean(booked) || past;

            return (
              <button
                key={period}
                type="button"
                disabled={disabled}
                onClick={() => toggleSlot(selectedDate, period)}
                className={`min-h-[64px] rounded-xl border px-4 py-3 text-left transition ${
                  booked
                    ? booked.userId === currentUserId
                      ? "border-teal-300 bg-teal-50"
                      : "cursor-not-allowed border-stone-200 bg-stone-100 opacity-80"
                    : isSelected
                      ? "border-teal-800 bg-teal-800 text-white"
                      : past
                        ? "cursor-not-allowed border-stone-200 bg-stone-100 opacity-60"
                        : "border-stone-200 bg-white hover:border-teal-700"
                }`}
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-base font-semibold">{period}교시</span>
                  {booked ? (
                    <span className="text-xs opacity-80">
                      {booked.userId === currentUserId ? "내 예약" : "예약됨"}
                    </span>
                  ) : isSelected ? (
                    <span className="text-xs">선택됨</span>
                  ) : null}
                </div>
                {booked ? (
                  <p
                    className={`mt-1 text-sm ${
                      booked.userId === currentUserId
                        ? "text-teal-900"
                        : "text-stone-600"
                    }`}
                  >
                    {booked.user.name}
                    {booked.memo ? ` · ${booked.memo}` : ""}
                  </p>
                ) : (
                  <p
                    className={`mt-1 text-sm ${
                      isSelected ? "text-teal-50" : "text-stone-500"
                    }`}
                  >
                    {past ? "지난 시간" : "비어 있음 · 탭하여 선택"}
                  </p>
                )}
              </button>
            );
          })}
        </div>
      )}

      <form
        onSubmit={submit}
        className="sticky bottom-3 space-y-3 rounded-2xl border border-stone-200 bg-white/95 p-4 backdrop-blur"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <span className="text-stone-600">
            선택 {selected.size}칸
            {selected.size > 0 ? (
              <button
                type="button"
                className="ml-2 text-teal-800 underline"
                onClick={() => setSelected(new Set())}
              >
                초기화
              </button>
            ) : null}
          </span>
        </div>
        <label className="block space-y-1.5">
          <span className="text-sm text-stone-600">메모 (선택)</span>
          <input
            className="w-full rounded-lg border border-stone-300 px-3 py-2.5 outline-none focus:border-teal-700"
            value={memo}
            onChange={(e) => setMemo(e.target.value)}
            placeholder="사용 목적 등"
            maxLength={500}
          />
        </label>
        {error ? (
          <p className="text-sm text-red-700">{error}</p>
        ) : null}
        {okMsg ? (
          <p className="text-sm text-teal-800">{okMsg}</p>
        ) : null}
        <button
          type="submit"
          disabled={submitting || selected.size === 0}
          className="w-full rounded-lg bg-teal-800 px-3 py-2.5 font-medium text-white hover:bg-teal-900 disabled:opacity-50"
        >
          {submitting ? "예약 중…" : "선택한 교시 예약"}
        </button>
      </form>
    </div>
  );
}
