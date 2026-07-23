export const PERIODS = [1, 2, 3, 4, 5, 6, 7] as const;
export type Period = (typeof PERIODS)[number];

export const PERIOD_COUNT = PERIODS.length;

export const APP_NAME = "정보교육실 예약";

export function isValidPeriod(n: number): n is Period {
  return Number.isInteger(n) && n >= 1 && n <= PERIOD_COUNT;
}
