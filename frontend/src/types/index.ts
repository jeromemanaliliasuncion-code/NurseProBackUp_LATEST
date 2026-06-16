// Core domain types for NurseDuty Payroll Pro

export type RecurrenceType = "once" | "daily" | "weekly" | "biweekly" | "monthly";

export interface DutyCode {
  id: string;
  code: string; // e.g. "DAY"
  label: string; // e.g. "RN Day Shift"
  color: string; // hex
  textColor: string; // hex for text on block
  hours: number; // base shift hours (e.g. 11.08)
  // Pay behavior
  isPaid: boolean; // pays at base rate × multiplier
  multiplier: number; // 1 for regular, 2 for OT / D94 / N94
  shiftType: "day" | "night" | "off"; // determines premiums
  isLPN: boolean; // LPNs don't get charge pay
  // Premium toggles (auto-applied based on shift)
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
  province: string;
}

export interface CalendarEntry {
  date: string; // YYYY-MM-DD
  dutyCodeId: string;
  extraPremiums?: string[]; // ids of manually enabled CustomPremium for this shift
}

export interface Reminder {
  id: string;
  date: string; // YYYY-MM-DD (anchor)
  title: string;
  color: string; // hex
  recurrence: RecurrenceType;
  pinned: boolean;
  createdAt: string;
}

export interface Differential {
  meal: { hours: number; useBaseRate: boolean }; // 1.17 × base rate
  evening: { hours: number; rate: number }; // 4.25 × 2.75
  night: { hours: number; rate: number }; // 12.25 × 5.00
  charge: { hours: number; rate: number }; // 12.25 × 3.50
  weekendFridayEvening: { hours: number; rate: number }; // 4.25 × 3.25
  weekendFull: { hours: number; rate: number }; // 12.25 × 3.25
  statMultiplier: number; // 1.5 for regular stat, 2.5 super stat baseline
  superStatMultiplier: number;
}

export interface DeductionItem {
  id: string;
  name: string;
  kind: "fixed" | "percent";
  value: number; // amount or percent (0-100)
  active: boolean;
}

export interface Bill {
  id: string;
  name: string;
  amount: number;
  dueDay: number; // 1-31, day of month
  category: string;
  notes: string;
  createdAt: string;
}

export interface EmployerProfile {
  facilityName: string;
  employeeName: string;
  position: string; // RN / LPN
  unit: string;
  province: string;
  employerName: string;
  payFrequency: "biweekly" | "weekly" | "monthly";
  payPeriodStart: string; // YYYY-MM-DD
  baseRate: number;
  baseHours: number;
}

export interface CustomPremium {
  id: string;
  name: string;
  hours: number;
  rate: number;
  // If false (default for Preceptor), the user must manually toggle this
  // premium for each shift via the duty selector. If true, it always
  // applies to every paid shift in the period (rare).
  autoApply: boolean;
  // Color tag for chips/breakdown rows
  color: string;
}

export interface AppSettings {
  theme: "dark" | "light";
  employer: EmployerProfile;
  differentials: Differential;
  deductions: DeductionItem[];
  customPremiums: CustomPremium[];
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
    notice: number; // D94 + N94
    stat: number;
    superStat: number;
    weekend: number;
    weekendFriday: number;
    meal: number;
    evening: number;
    night: number;
    charge: number;
  };
  gross: number;
  customPremiums: { id: string; name: string; amount: number; color: string }[];
  deductions: { id: string; name: string; amount: number }[];
  totalDeductions: number;
  net: number;
}
