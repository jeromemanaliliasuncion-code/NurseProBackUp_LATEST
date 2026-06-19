import {
  DutyCode,
  HolidayTemplate,
  AppSettings,
} from "@/src/types";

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

// Canadian Federal holidays as RULE-BASED TEMPLATES that resolve for any year.
// User can mark each as Stat or Super Stat per collective agreement.
export const DEFAULT_HOLIDAY_TEMPLATES: HolidayTemplate[] = [
  { id: "ht-newyear", name: "New Year's Day", type: "super", rule: { kind: "fixed", month: 1, day: 1 } },
  { id: "ht-goodfri", name: "Good Friday", type: "regular", rule: { kind: "easterOffset", days: -2 } },
  { id: "ht-victoria", name: "Victoria Day", type: "regular", rule: { kind: "mondayOnOrBefore", month: 5, day: 24 } },
  { id: "ht-canadaday", name: "Canada Day", type: "regular", rule: { kind: "fixed", month: 7, day: 1 } },
  { id: "ht-labour", name: "Labour Day", type: "regular", rule: { kind: "nthWeekday", month: 9, weekday: 1, n: 1 } },
  { id: "ht-truth", name: "Truth & Reconciliation", type: "regular", rule: { kind: "fixed", month: 9, day: 30 } },
  { id: "ht-thanks", name: "Thanksgiving", type: "regular", rule: { kind: "nthWeekday", month: 10, weekday: 1, n: 2 } },
  { id: "ht-remember", name: "Remembrance Day", type: "regular", rule: { kind: "fixed", month: 11, day: 11 } },
  { id: "ht-xmas", name: "Christmas Day", type: "super", rule: { kind: "fixed", month: 12, day: 25 } },
  { id: "ht-boxing", name: "Boxing Day", type: "regular", rule: { kind: "fixed", month: 12, day: 26 } },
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
    paydayOffsetDays: 10,
    baseRate: 62.23,
    baseHours: 11.08,
  },
  differentials: {
    meal: { label: "Meal", hours: 1.17, useBaseRate: true },
    evening: { label: "Evening", hours: 4.25, rate: 2.75 },
    night: { label: "Night", hours: 12.25, rate: 5.0 },
    charge: { label: "Charge", hours: 12.25, rate: 3.5 },
    weekendFridayEvening: { label: "Weekend Fri Day", hours: 4.25, rate: 3.25 },
    weekendFull: { label: "Weekend Fri Night/Sat/Sun", hours: 12.25, rate: 3.25 },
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
  bankPayout: {},
  extraDeductions: {},
  showPayInLieu: true,
  showBankPayout: true,
};

export const REMINDER_COLORS = [
  "#1E8E3E", "#2962FF", "#E5342B", "#F9A826", "#7C4DFF", "#00ACC1", "#FF6F00", "#AD1457",
];
