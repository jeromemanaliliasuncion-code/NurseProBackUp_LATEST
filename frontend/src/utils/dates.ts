// Date helpers — pay periods, weekends, holiday detection
import { HolidayTemplate } from "@/src/types";
import { resolveTemplate } from "@/src/utils/holidays";

export function pad(n: number): string {
  return n < 10 ? `0${n}` : `${n}`;
}

export function toISODate(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function fromISO(s: string): Date {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(date: Date, n: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + n);
  return d;
}

export function isSameDay(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

export function isWeekend(date: Date): boolean {
  const d = date.getDay();
  return d === 0 || d === 6;
}

export function isFriday(date: Date): boolean {
  return date.getDay() === 5;
}

export function findHoliday(date: Date, templates: HolidayTemplate[]): HolidayTemplate | undefined {
  const target = toISODate(date);
  for (const t of templates) {
    const d = resolveTemplate(t, date.getFullYear());
    if (d && toISODate(d) === target) return t;
  }
  return undefined;
}

// Get pay period containing a date based on start anchor + biweekly cadence
export interface PayPeriod {
  index: number;
  start: Date;
  end: Date; // inclusive
}

export function getPayPeriod(date: Date, anchorISO: string, frequency: "biweekly" | "weekly" | "monthly"): PayPeriod {
  if (frequency === "monthly") {
    const start = new Date(date.getFullYear(), date.getMonth(), 1);
    const end = new Date(date.getFullYear(), date.getMonth() + 1, 0);
    return { index: 0, start, end };
  }
  const lenDays = frequency === "weekly" ? 7 : 14;
  const anchor = fromISO(anchorISO);
  const diffDays = Math.floor((date.getTime() - anchor.getTime()) / 86400000);
  const idx = Math.floor(diffDays / lenDays);
  const start = addDays(anchor, idx * lenDays);
  const end = addDays(start, lenDays - 1);
  return { index: idx, start, end };
}

export function periodLabel(p: PayPeriod): string {
  const fmt = (d: Date) =>
    d.toLocaleDateString("en-CA", { month: "short", day: "numeric" });
  return `${fmt(p.start)} – ${fmt(p.end)}`;
}

// Get all dates within a [start,end] inclusive range as ISO strings
export function rangeISO(start: Date, end: Date): string[] {
  const out: string[] = [];
  let cur = new Date(start);
  while (cur.getTime() <= end.getTime()) {
    out.push(toISODate(cur));
    cur = addDays(cur, 1);
  }
  return out;
}

// Get all dates in a month including leading/trailing days to fill weeks (Sun-first)
export interface MonthCell {
  date: Date;
  iso: string;
  inMonth: boolean;
}

export function getMonthGrid(year: number, month: number): MonthCell[] {
  const first = new Date(year, month, 1);
  const startDay = first.getDay(); // 0..6 (Sun..Sat)
  const gridStart = addDays(first, -startDay);
  const cells: MonthCell[] = [];
  for (let i = 0; i < 42; i++) {
    const d = addDays(gridStart, i);
    cells.push({
      date: d,
      iso: toISODate(d),
      inMonth: d.getMonth() === month,
    });
  }
  // Trim trailing week if all out of month
  const weeks: MonthCell[][] = [];
  for (let i = 0; i < 6; i++) weeks.push(cells.slice(i * 7, i * 7 + 7));
  const usedWeeks = weeks.filter((w) => w.some((c) => c.inMonth));
  return usedWeeks.flat();
}

export const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export const WEEKDAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
