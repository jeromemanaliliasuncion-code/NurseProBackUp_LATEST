// Payroll calculation engine
import {
  AppSettings,
  CalendarEntry,
  DutyCode,
  HolidayTemplate,
  PayBreakdown,
} from "@/src/types";
import { findHoliday, fromISO, isFriday, addDays, rangeISO } from "@/src/utils/dates";

export function getDutyByDate(
  iso: string,
  entries: CalendarEntry[],
  codes: DutyCode[],
): DutyCode | undefined {
  const e = entries.find((x) => x.date === iso);
  if (!e) return undefined;
  return codes.find((c) => c.id === e.dutyCodeId);
}

// Calculate pay for a date range (inclusive) -- handles stat scenarios A/B for nights
export function calculatePay(
  startISO: string,
  endISO: string,
  entries: CalendarEntry[],
  codes: DutyCode[],
  holidayTemplates: HolidayTemplate[],
  settings: AppSettings,
): PayBreakdown {
  const { employer, differentials, deductions } = settings;
  const baseRate = employer.baseRate;

  const earnings = {
    regular: 0,
    overtime: 0,
    notice: 0,
    stat: 0,
    superStat: 0,
    weekend: 0,
    weekendFriday: 0,
    meal: 0,
    evening: 0,
    night: 0,
    charge: 0,
  };
  const hours = {
    regular: 0,
    overtime: 0,
    notice: 0,
    stat: 0,
    superStat: 0,
    nightShifts: 0,
    weekendShifts: 0,
    total: 0,
  };

  const dates = rangeISO(fromISO(startISO), fromISO(endISO));

  // Custom premium accumulators (keyed by id)
  const customAcc: Record<string, { name: string; amount: number; color: string }> = {};
  for (const cp of settings.customPremiums) {
    customAcc[cp.id] = { name: cp.name, amount: 0, color: cp.color };
  }

  for (const iso of dates) {
    const duty = getDutyByDate(iso, entries, codes);
    if (!duty || !duty.isPaid || duty.hours <= 0) continue;

    const entry = entries.find((e) => e.date === iso);
    const enabledExtras = new Set(entry?.extraPremiums ?? []);
    const disabled = new Set(entry?.disabledAutos ?? []);
    // Apply per-shift custom hours if present (e.g. EDUC 4h instead of 8h)
    const effectiveHours = entry?.customHours && entry.customHours > 0 ? entry.customHours : duty.hours;

    const date = fromISO(iso);
    const nextDate = addDays(date, 1);
    const todayHoliday = findHoliday(date, holidayTemplates);
    const nextHoliday = findHoliday(nextDate, holidayTemplates);

    // Determine stat hours split for night shifts:
    // Scenario A: shift starts ON stat day (e.g., 1900 Dec 25 → 0715 Dec 26)
    //   stat = 4.41, regular = 6.67  (5 hrs on stat day at 1900-2400 minus 1 break ≈ 4.41)
    // Scenario B: shift starts day BEFORE stat (e.g., 1900 Dec 24 → 0715 Dec 25)
    //   stat = 6.67, regular = 4.41
    let statHours = 0;
    let regHours = effectiveHours;
    let isStatToday = false;
    let isSuperToday = false;

    if (duty.applyStat) {
      if (duty.shiftType === "night") {
        if (todayHoliday) {
          isStatToday = true;
          isSuperToday = todayHoliday.type === "super";
          statHours = 4.41;
          regHours = effectiveHours - statHours;
        } else if (nextHoliday) {
          isStatToday = true;
          isSuperToday = nextHoliday.type === "super";
          statHours = 6.67;
          regHours = effectiveHours - statHours;
        }
      } else if (duty.shiftType === "day" && todayHoliday) {
        isStatToday = true;
        isSuperToday = todayHoliday.type === "super";
        statHours = effectiveHours;
        regHours = 0;
      }
    }

    // Pay calculations
    const isOTorNotice = duty.multiplier > 1;
    const regularEarn = regHours * baseRate * duty.multiplier;
    const statMult = isSuperToday ? differentials.superStatMultiplier : differentials.statMultiplier;
    const statEarn = statHours * baseRate * statMult;

    if (duty.id === "DOT" || duty.id === "NOT") {
      earnings.overtime += regularEarn;
      hours.overtime += regHours;
    } else if (duty.id === "D94" || duty.id === "N94") {
      earnings.notice += regularEarn;
      hours.notice += regHours;
    } else if (duty.id === "VT" || duty.id === "ST" || duty.id === "EDUC") {
      earnings.regular += regularEarn;
      hours.regular += regHours;
    } else {
      earnings.regular += regularEarn;
      hours.regular += regHours;
    }

    if (statHours > 0) {
      if (isSuperToday) {
        earnings.superStat += statEarn;
        hours.superStat += statHours;
      } else {
        earnings.stat += statEarn;
        hours.stat += statHours;
      }
    }

    hours.total += effectiveHours;
    if (duty.shiftType === "night") hours.nightShifts += 1;

    // Premiums (apply only if shift toggles allow AND user hasn't disabled it per-shift)
    if (duty.applyMeal && !disabled.has("meal")) {
      earnings.meal += differentials.meal.hours * baseRate;
    }
    if (duty.applyEvening && !disabled.has("evening")) {
      earnings.evening += differentials.evening.hours * differentials.evening.rate;
    }
    if (duty.applyNight && !disabled.has("night")) {
      earnings.night += differentials.night.hours * differentials.night.rate;
    }
    if (duty.applyCharge && !disabled.has("charge")) {
      earnings.charge += differentials.charge.hours * differentials.charge.rate;
    }
    if (duty.applyWeekend && !disabled.has("weekend")) {
      const sat = date.getDay() === 6;
      const sun = date.getDay() === 0;
      const fri = isFriday(date);
      const fridayDay = fri && duty.shiftType === "day";
      const fridayNight = fri && duty.shiftType === "night";
      if (sat || sun || fridayNight) {
        earnings.weekend += differentials.weekendFull.hours * differentials.weekendFull.rate;
        hours.weekendShifts += 1;
      } else if (fridayDay) {
        earnings.weekendFriday += differentials.weekendFridayEvening.hours * differentials.weekendFridayEvening.rate;
      }
    }

    // unused
    void isStatToday;
    void isOTorNotice;

    // Custom premiums for this shift
    for (const cp of settings.customPremiums) {
      const applies = cp.autoApply || enabledExtras.has(cp.id);
      if (applies) {
        customAcc[cp.id].amount += cp.hours * cp.rate;
      }
    }
  }

  const customPremiums = Object.entries(customAcc)
    .map(([id, v]) => ({ id, name: v.name, amount: v.amount, color: v.color }))
    .filter((c) => c.amount > 0);
  const customTotal = customPremiums.reduce((s, c) => s + c.amount, 0);

  const periodKey = startISO;
  const payInLieu = settings.payInLieu?.[periodKey] ?? 0;
  const bankPayoutHours = settings.bankPayout?.[periodKey] ?? 0;
  const bankPayout = bankPayoutHours * baseRate;

  const gross =
    earnings.regular +
    earnings.overtime +
    earnings.notice +
    earnings.stat +
    earnings.superStat +
    earnings.weekend +
    earnings.weekendFriday +
    earnings.meal +
    earnings.evening +
    earnings.night +
    earnings.charge +
    customTotal +
    payInLieu +
    bankPayout;

  // Deductions
  const dedRows = deductions
    .filter((d) => d.active)
    .map((d) => ({
      id: d.id,
      name: d.name,
      amount: d.kind === "fixed" ? d.value : (gross * d.value) / 100,
    }));
  // Add per-period one-off deductions
  const extras = settings.extraDeductions?.[periodKey] ?? [];
  for (const e of extras) {
    dedRows.push({ id: e.id, name: e.name, amount: e.amount });
  }
  const totalDeductions = dedRows.reduce((s, d) => s + d.amount, 0);
  const net = gross - totalDeductions;

  return {
    hours,
    earnings,
    payInLieu,
    bankPayoutHours,
    bankPayout,
    gross,
    customPremiums,
    deductions: dedRows,
    totalDeductions,
    net,
  };
}

export function round2(n: number): number {
  // Avoid floating-point quirks like 100.055 → 100.05 by nudging the
  // mantissa using EPSILON before rounding.
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function formatCurrency(n: number): string {
  return `$${round2(n).toLocaleString("en-CA", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function formatHours(n: number): string {
  return `${round2(n).toFixed(2)} h`;
}
