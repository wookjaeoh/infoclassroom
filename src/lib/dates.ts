import {
  endOfMonth,
  format,
  isAfter,
  isBefore,
  parseISO,
  startOfDay,
  startOfMonth,
} from "date-fns";

/** YYYY-MM-DD */
export function toDateKey(d: Date): string {
  return format(d, "yyyy-MM-dd");
}

export function todayKey(now = new Date()): string {
  return toDateKey(startOfDay(now));
}

export function monthBounds(now = new Date()) {
  const start = startOfMonth(now);
  const end = endOfMonth(now);
  return { start, end, startKey: toDateKey(start), endKey: toDateKey(end) };
}

/** Bookable: from today through end of current month */
export function isBookableDate(dateKey: string, now = new Date()): boolean {
  const day = startOfDay(parseISO(dateKey));
  const today = startOfDay(now);
  const { end } = monthBounds(now);
  if (isBefore(day, today)) return false;
  if (isAfter(day, end)) return false;
  return true;
}

export function daysInCurrentMonth(now = new Date()): string[] {
  const { start, end } = monthBounds(now);
  const keys: string[] = [];
  const cursor = new Date(start);
  while (cursor <= end) {
    keys.push(toDateKey(cursor));
    cursor.setDate(cursor.getDate() + 1);
  }
  return keys;
}

export function weekdayLabel(dateKey: string): string {
  const names = ["일", "월", "화", "수", "목", "금", "토"];
  return names[parseISO(dateKey).getDay()] ?? "";
}
