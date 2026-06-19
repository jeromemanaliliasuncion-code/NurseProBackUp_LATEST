// Holiday template engine — computes holiday occurrences for any year from rules
// instead of storing one row per year.

import { Holiday, HolidayTemplate, HolidayRule } from "@/src/types";

function pad(n: number): string { return n < 10 ? `0${n}` : `${n}`; }
function toISO(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

// Meeus/Jones/Butcher Gregorian Easter algorithm
function easterDate(year: number): Date {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const L = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * L) / 451);
  const month = Math.floor((h + L - 7 * m + 114) / 31); // 1..12
  const day = ((h + L - 7 * m + 114) % 31) + 1;
  return new Date(year, month - 1, day);
}

// Resolve a template into a concrete YYYY-MM-DD date for a given year (or null
// if the rule does not produce a date that year).
export function resolveTemplate(t: HolidayTemplate, year: number): Date | null {
  const r = t.rule;
  if (r.kind === "fixed") {
    return new Date(year, r.month - 1, r.day);
  }
  if (r.kind === "nthWeekday") {
    const { month, weekday, n } = r;
    if (n > 0) {
      const first = new Date(year, month - 1, 1);
      let offset = (weekday - first.getDay() + 7) % 7;
      const day = 1 + offset + (n - 1) * 7;
      const d = new Date(year, month - 1, day);
      if (d.getMonth() !== month - 1) return null;
      return d;
    }
    // last occurrence (n = -1) or "Monday on or before <day>" handled via month last day
    const last = new Date(year, month, 0); // last day of month
    let offset = (last.getDay() - weekday + 7) % 7;
    return new Date(year, month - 1, last.getDate() - offset);
  }
  if (r.kind === "mondayOnOrBefore") {
    // Victoria Day: Monday on or before May 24
    const anchor = new Date(year, r.month - 1, r.day);
    const offset = (anchor.getDay() - 1 + 7) % 7; // back to Monday
    return new Date(year, r.month - 1, r.day - offset);
  }
  if (r.kind === "easterOffset") {
    const e = easterDate(year);
    e.setDate(e.getDate() + r.days);
    return e;
  }
  return null;
}

// Convert all templates into Holiday rows for a year range. Used for rendering
// the Holidays list in Settings.
export function expandTemplatesForYear(templates: HolidayTemplate[], year: number): Holiday[] {
  const rows: Holiday[] = [];
  for (const t of templates) {
    const d = resolveTemplate(t, year);
    if (!d) continue;
    rows.push({
      id: `${t.id}-${year}`,
      name: t.name,
      date: toISO(d),
      type: t.type,
      province: "FED",
    });
  }
  rows.sort((a, b) => a.date.localeCompare(b.date));
  return rows;
}

// Quick lookup: is this exact date a holiday according to the templates?
export function findHolidayInTemplates(date: Date, templates: HolidayTemplate[]): HolidayTemplate | undefined {
  const target = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  for (const t of templates) {
    const d = resolveTemplate(t, date.getFullYear());
    if (d && toISO(d) === target) return t;
  }
  return undefined;
}

export function describeRule(r: HolidayRule): string {
  if (r.kind === "fixed") {
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return `${months[r.month - 1]} ${r.day} · every year`;
  }
  if (r.kind === "nthWeekday") {
    const wd = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][r.weekday];
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const nLabel = r.n === -1 ? "last" : ["1st", "2nd", "3rd", "4th", "5th"][r.n - 1];
    return `${nLabel} ${wd} of ${months[r.month - 1]}`;
  }
  if (r.kind === "mondayOnOrBefore") {
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return `Monday on or before ${months[r.month - 1]} ${r.day}`;
  }
  if (r.kind === "easterOffset") {
    if (r.days === -2) return "Good Friday (Easter − 2 days)";
    if (r.days === 0) return "Easter Sunday";
    if (r.days === 1) return "Easter Monday";
    return `Easter ${r.days >= 0 ? "+" : ""}${r.days} days`;
  }
  return "—";
}
