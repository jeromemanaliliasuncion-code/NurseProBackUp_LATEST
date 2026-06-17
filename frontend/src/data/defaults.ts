import { DutyCode, Holiday, AppSettings } from "@/src/types";

export const DUTY_COLORS = {
  night: "#E5342B",
  day: "#2962FF",
  off_green: "#1E8E3E",
  off_black: "#1A1A1A",
  al: "#F9A826",
  flight_green: "#1A6E3A",
  vac: "#7C4DFF",
  sick: "#FF6F00",
  educ: "#00ACC1",
  notice_day: "#5C6BC0",
  notice_night: "#AD1457",
  ot_day: "#0277BD",
  ot_night: "#C62828",
  ddo: "#37474F",
  general: "#546E7A",
};

export const COLOR_PALETTE = [
  "#E5342B", "#2962FF", "#1E8E3E", "#F9A826", "#7C4DFF", "#00ACC1", "#FF6F00",
  "#AD1457", "#5C6BC0", "#0277BD", "#C62828", "#37474F", "#1A6E3A", "#1A1A1A",
  "#546E7A", "#00897B", "#6D4C41", "#D81B60",
];

export const DEFAULT_DUTY_CODES: DutyCode[] = [
  { id: "DAY", code: "DAY", label: "RN Day Shift", color: DUTY_COLORS.day, textColor: "#FFFFFF", hours: 11.08, isPaid: true, multiplier: 1, shiftType: "day", isLPN: false, applyMeal: true, applyEvening: true, applyNight: false, applyCharge: true, applyWeekend: true, applyStat: true },
  { id: "NIGHT", code: "NIGHT", label: "RN Night Shift", color: DUTY_COLORS.night, textColor: "#FFFFFF", hours: 11.08, isPaid: true, multiplier: 1, shiftType: "night", isLPN: false, applyMeal: true, applyEvening: false, applyNight: true, applyCharge: true, applyWeekend: true, applyStat: true },
  { id: "DL", code: "DL", label: "LPN Day Shift", color: DUTY_COLORS.day, textColor: "#FFFFFF", hours: 11.08, isPaid: true, multiplier: 1, shiftType: "day", isLPN: true, applyMeal: true, applyEvening: true, applyNight: false, applyCharge: false, applyWeekend: true, applyStat: true },
  { id: "NL", code: "NL", label: "LPN Night Shift", color: DUTY_COLORS.night, textColor: "#FFFFFF", hours: 11.08, isPaid: true, multiplier: 1, shiftType: "night", isLPN: true, applyMeal: true, applyEvening: false, applyNight: true, applyCharge: false, applyWeekend: true, applyStat: true },
  { id: "D94", code: "D94", label: "RN Day Notice of Change", color: DUTY_COLORS.notice_day, textColor: "#FFFFFF", hours: 11.08, isPaid: true, multiplier: 2, shiftType: "day", isLPN: false, applyMeal: true, applyEvening: true, applyNight: false, applyCharge: true, applyWeekend: true, applyStat: true },
  { id: "N94", code: "N94", label: "RN Night Notice of Change", color: DUTY_COLORS.notice_night, textColor: "#FFFFFF", hours: 11.08, isPaid: true, multiplier: 2, shiftType: "night", isLPN: false, applyMeal: true, applyEvening: false, applyNight: true, applyCharge: true, applyWeekend: true, applyStat: true },
  { id: "DOT", code: "DOT", label: "RN Day Overtime", color: DUTY_COLORS.ot_day, textColor: "#FFFFFF", hours: 11.08, isPaid: true, multiplier: 2, shiftType: "day", isLPN: false, applyMeal: true, applyEvening: true, applyNight: false, applyCharge: true, applyWeekend: true, applyStat: true },
  { id: "NOT", code: "NOT", label: "RN Night Overtime", color: DUTY_COLORS.ot_night, textColor: "#FFFFFF", hours: 11.08, isPaid: true, multiplier: 2, shiftType: "night", isLPN: false, applyMeal: true, applyEvening: false, applyNight: true, applyCharge: true, applyWeekend: true, applyStat: true },
  { id: "DDO", code: "DDO", label: "Designated Day Off", color: DUTY_COLORS.ddo, textColor: "#FFFFFF", hours: 0, isPaid: false, multiplier: 0, shiftType: "off", isLPN: false, applyMeal: false, applyEvening: false, applyNight: false, applyCharge: false, applyWeekend: false, applyStat: false },
  { id: "OFF", code: "OFF", label: "Regular Day Off", color: DUTY_COLORS.off_green, textColor: "#FFFFFF", hours: 0, isPaid: false, multiplier: 0, shiftType: "off", isLPN: false, applyMeal: false, applyEvening: false, applyNight: false, applyCharge: false, applyWeekend: false, applyStat: false },
  { id: "VT", code: "VT", label: "Vacation", color: DUTY_COLORS.vac, textColor: "#FFFFFF", hours: 11.08, isPaid: true, multiplier: 1, shiftType: "off", isLPN: false, applyMeal: false, applyEvening: false, applyNight: false, applyCharge: false, applyWeekend: false, applyStat: false },
  { id: "ST", code: "ST", label: "Sick Time", color: DUTY_COLORS.sick, textColor: "#FFFFFF", hours: 11.08, isPaid: true, multiplier: 1, shiftType: "off", isLPN: false, applyMeal: false, applyEvening: false, applyNight: false, applyCharge: false, applyWeekend: false, applyStat: false },
  { id: "EDUC", code: "EDUC", label: "Education", color: DUTY_COLORS.educ, textColor: "#FFFFFF", hours: 8, isPaid: true, multiplier: 1, shiftType: "day", isLPN: false, applyMeal: false, applyEvening: false, applyNight: false, applyCharge: false, applyWeekend: false, applyStat: false },
];

// Canadian Federal statutory holidays (preloaded). Users can customize per
// collective agreement via Settings → Holidays.
export const DEFAULT_HOLIDAYS: Holiday[] = [
  // 2025
  { id: "h-2025-01-01", name: "New Year's Day", date: "2025-01-01", type: "super", province: "FED" },
  { id: "h-2025-04-18", name: "Good Friday", date: "2025-04-18", type: "regular", province: "FED" },
  { id: "h-2025-05-19", name: "Victoria Day", date: "2025-05-19", type: "regular", province: "FED" },
  { id: "h-2025-07-01", name: "Canada Day", date: "2025-07-01", type: "regular", province: "FED" },
  { id: "h-2025-09-01", name: "Labour Day", date: "2025-09-01", type: "regular", province: "FED" },
  { id: "h-2025-09-30", name: "Truth & Reconciliation", date: "2025-09-30", type: "regular", province: "FED" },
  { id: "h-2025-10-13", name: "Thanksgiving", date: "2025-10-13", type: "regular", province: "FED" },
  { id: "h-2025-11-11", name: "Remembrance Day", date: "2025-11-11", type: "regular", province: "FED" },
  { id: "h-2025-12-25", name: "Christmas Day", date: "2025-12-25", type: "super", province: "FED" },
  { id: "h-2025-12-26", name: "Boxing Day", date: "2025-12-26", type: "regular", province: "FED" },
  // 2026
  { id: "h-2026-01-01", name: "New Year's Day", date: "2026-01-01", type: "super", province: "FED" },
  { id: "h-2026-04-03", name: "Good Friday", date: "2026-04-03", type: "regular", province: "FED" },
  { id: "h-2026-05-18", name: "Victoria Day", date: "2026-05-18", type: "regular", province: "FED" },
  { id: "h-2026-07-01", name: "Canada Day", date: "2026-07-01", type: "regular", province: "FED" },
  { id: "h-2026-09-07", name: "Labour Day", date: "2026-09-07", type: "regular", province: "FED" },
  { id: "h-2026-09-30", name: "Truth & Reconciliation", date: "2026-09-30", type: "regular", province: "FED" },
  { id: "h-2026-10-12", name: "Thanksgiving", date: "2026-10-12", type: "regular", province: "FED" },
  { id: "h-2026-11-11", name: "Remembrance Day", date: "2026-11-11", type: "regular", province: "FED" },
  { id: "h-2026-12-25", name: "Christmas Day", date: "2026-12-25", type: "super", province: "FED" },
  { id: "h-2026-12-26", name: "Boxing Day", date: "2026-12-26", type: "regular", province: "FED" },
  // 2027
  { id: "h-2027-01-01", name: "New Year's Day", date: "2027-01-01", type: "super", province: "FED" },
  { id: "h-2027-04-02", name: "Good Friday", date: "2027-04-02", type: "regular", province: "FED" },
  { id: "h-2027-07-01", name: "Canada Day", date: "2027-07-01", type: "regular", province: "FED" },
];

export const DEFAULT_SETTINGS: AppSettings = {
  theme: "dark",
  employer: {
    facilityName: "Hospital",
    employeeName: "Nurse",
    position: "RN",
    unit: "Unit 1",
    province: "AB",
    employerName: "AHS",
    payFrequency: "biweekly",
    payPeriodStart: "2026-01-04",
    baseRate: 62.23,
    baseHours: 11.08,
  },
  differentials: {
    meal: { label: "Meal Premium", hours: 1.17, useBaseRate: true },
    evening: { label: "Evening Premium", hours: 4.25, rate: 2.75 },
    night: { label: "Night Premium", hours: 12.25, rate: 5.0 },
    charge: { label: "Charge Premium", hours: 12.25, rate: 3.5 },
    weekendFridayEvening: { label: "Weekend Premium (Fri)", hours: 4.25, rate: 3.25 },
    weekendFull: { label: "Weekend Premium (Sat/Sun)", hours: 12.25, rate: 3.25 },
    statMultiplier: 1.5,
    superStatMultiplier: 2.5,
  },
  deductions: [
    { id: "d-fed", name: "Federal Tax", kind: "percent", value: 15, active: true },
    { id: "d-prov", name: "Provincial Tax", kind: "percent", value: 10, active: true },
    { id: "d-cpp", name: "CPP", kind: "percent", value: 5.95, active: true },
    { id: "d-ei", name: "EI", kind: "percent", value: 1.64, active: true },
    { id: "d-pension", name: "Pension (LAPP)", kind: "percent", value: 8.62, active: true },
    { id: "d-una", name: "UNA Dues", kind: "percent", value: 1.0, active: true },
    { id: "d-benefits", name: "Benefits", kind: "fixed", value: 120, active: true },
    { id: "d-parking", name: "Parking", kind: "fixed", value: 50, active: true },
  ],
  customPremiums: [
    { id: "cp-preceptor", name: "Preceptor", hours: 12.25, rate: 2.0, autoApply: false, color: "#00ACC1" },
  ],
  payInLieu: {},
};

export const REMINDER_COLORS = [
  "#1E8E3E", "#2962FF", "#E5342B", "#F9A826", "#7C4DFF", "#00ACC1", "#FF6F00", "#AD1457",
];
