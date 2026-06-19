// Core domain types for NurseDuty Payroll Pro

export type RecurrenceType = "once" | "daily" | "weekly" | "biweekly" | "monthly" | "quarterly" | "semiannual" | "annual";

export type AutoPremiumKey = "meal" | "evening" | "night" | "charge" | "weekend" | "stat";

export interface DutyCode {
  id: string;
  code: string;
  label: string;
  color: string;
  textColor: string;
  hours: number;
  isPaid: boolean;
  multiplier: number;
  shiftType: "day" | "night" | "off";
  isLPN: boolean;
  applyMeal: boolean;
  applyEvening: boolean;
  applyNight: boolean;
  applyCharge: boolean;
  applyWeekend: boolean;
  applyStat: boolean;
}

export interface Holiday {
  id: string;
  name: string;
  date: string; // YYYY-MM-DD
  type: "regular" | "super";
  province: string; // "AB", "FED", "BC" etc
}

export type HolidayRule =
  | { kind: "fixed"; month: number; day: number }
  | { kind: "nthWeekday"; month: number; weekday: number; n: number }
  | { kind: "mondayOnOrBefore"; month: number; day: number }
  | { kind: "easterOffset"; days: number };

export interface HolidayTemplate {
  id: string;
  name: string;
  type: "regular" | "super";
  rule: HolidayRule;
}

export interface CalendarEntry {
  date: string;
  dutyCodeId: string;
  extraPremiums?: string[];
  disabledAutos?: AutoPremiumKey[];
  // Override the duty's default hours for THIS day (e.g. EDUC 4h instead of 8h)
  customHours?: number;
}

export interface Reminder {
  id: string;
  date: string;
  title: string;
  color: string;
  recurrence: RecurrenceType;
  pinned: boolean;
  createdAt: string;
}

export interface Differential {
  meal: { label: string; hours: number; useBaseRate: boolean };
  evening: { label: string; hours: number; rate: number };
  night: { label: string; hours: number; rate: number };
  charge: { label: string; hours: number; rate: number };
  weekendFridayEvening: { label: string; hours: number; rate: number };
  weekendFull: { label: string; hours: number; rate: number };
  statMultiplier: number;
  superStatMultiplier: number;
}

export interface DeductionItem {
  id: string;
  name: string;
  kind: "fixed" | "percent";
  value: number;
  active: boolean;
}

export interface Bill {
  id: string;
  name: string;
  amount: number;
  dueDay: number;
  category: string;
  notes: string;
  paid: boolean;
  recurrence: RecurrenceType; // "once" = one-off, others = recurring schedule
  createdAt: string;
}

export interface CustomPremium {
  id: string;
  name: string;
  hours: number;
  rate: number;
  autoApply: boolean;
  color: string;
}

export interface EmployerProfile {
  facilityName: string;
  employeeName: string;
  position: string;
  unit: string;
  province: string;
  employerName: string;
  payFrequency: "biweekly" | "weekly" | "monthly";
  payPeriodStart: string;
  // Days after the work-period END date that paychecks land. 0 = same day, 10 = 10 days later.
  paydayOffsetDays: number;
  baseRate: number;
  baseHours: number;
}

export interface AppSettings {
  theme: "dark" | "light";
  employer: EmployerProfile;
  differentials: Differential;
  deductions: DeductionItem[];
  customPremiums: CustomPremium[];
  // Pay In Lieu per pay-period (keyed by period start ISO date)
  payInLieu: Record<string, number>;
  // Bank Payout Hours per pay-period (keyed by period start ISO date)
  bankPayout: Record<string, number>;
  // Per-period extra one-off deductions (keyed by period start; value is a labelled amount list)
  extraDeductions: Record<string, { id: string; name: string; amount: number }[]>;
  // UI toggles to show/hide special pay rows in Pay tab
  showPayInLieu: boolean;
  showBankPayout: boolean;
}

export interface PayBreakdown {
  hours: {
    regular: number;
    overtime: number;
    notice: number;
    stat: number;
    superStat: number;
    nightShifts: number;
    weekendShifts: number;
    total: number;
  };
  earnings: {
    regular: number;
    overtime: number;
    notice: number;
    stat: number;
    superStat: number;
    weekend: number;
    weekendFriday: number;
    meal: number;
    evening: number;
    night: number;
    charge: number;
  };
  payInLieu: number;
  bankPayoutHours: number;
  bankPayout: number; // = bankPayoutHours × baseRate
  gross: number;
  customPremiums: { id: string; name: string; amount: number; color: string }[];
  deductions: { id: string; name: string; amount: number }[];
  totalDeductions: number;
  net: number;
}
