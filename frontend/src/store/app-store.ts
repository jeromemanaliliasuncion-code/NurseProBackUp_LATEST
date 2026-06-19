// Lightweight subscribable global store with AsyncStorage persistence.
// No external state library, just React useSyncExternalStore.
import { useSyncExternalStore } from "react";
import { storage } from "@/src/utils/storage";
import {
  AppSettings,
  AutoPremiumKey,
  Bill,
  CalendarEntry,
  DutyCode,
  HolidayTemplate,
  Reminder,
} from "@/src/types";
import {
  DEFAULT_DUTY_CODES,
  DEFAULT_HOLIDAY_TEMPLATES,
  DEFAULT_SETTINGS,
} from "@/src/data/defaults";

const STORAGE_KEY = "ndp.state.v1";

export interface AppState {
  hydrated: boolean;
  editLocked: boolean;
  settings: AppSettings;
  dutyCodes: DutyCode[];
  holidayTemplates: HolidayTemplate[];
  entries: CalendarEntry[];
  reminders: Reminder[];
  bills: Bill[];
}

const initial: AppState = {
  hydrated: false,
  editLocked: true,
  settings: DEFAULT_SETTINGS,
  dutyCodes: DEFAULT_DUTY_CODES,
  holidayTemplates: DEFAULT_HOLIDAY_TEMPLATES,
  entries: [],
  reminders: [],
  bills: [],
};

let state: AppState = initial;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

function setState(updater: (s: AppState) => AppState) {
  state = updater(state);
  emit();
  // persist (omit hydrated flag)
  void storage.setItem(STORAGE_KEY, JSON.stringify({
    settings: state.settings,
    dutyCodes: state.dutyCodes,
    holidayTemplates: state.holidayTemplates,
    entries: state.entries,
    reminders: state.reminders,
    bills: state.bills,
  }));
}

export async function hydrateStore() {
  try {
    const raw = await storage.getItem<string>(STORAGE_KEY, "");
    if (raw) {
      const parsed = JSON.parse(raw as string);
      state = {
        ...state,
        ...parsed,
        dutyCodes: parsed.dutyCodes?.length ? parsed.dutyCodes : DEFAULT_DUTY_CODES,
        holidayTemplates: parsed.holidayTemplates?.length ? parsed.holidayTemplates : DEFAULT_HOLIDAY_TEMPLATES,
        bills: (parsed.bills ?? []).map((b: any) => ({ paid: false, recurrence: b.recurrence ?? "monthly", ...b })),
        settings: {
          ...DEFAULT_SETTINGS,
          ...(parsed.settings ?? {}),
          // Differentials may need labels backfilled for older saves
          differentials: {
            ...DEFAULT_SETTINGS.differentials,
            ...(parsed.settings?.differentials ?? {}),
            meal: { ...DEFAULT_SETTINGS.differentials.meal, ...(parsed.settings?.differentials?.meal ?? {}) },
            evening: { ...DEFAULT_SETTINGS.differentials.evening, ...(parsed.settings?.differentials?.evening ?? {}) },
            night: { ...DEFAULT_SETTINGS.differentials.night, ...(parsed.settings?.differentials?.night ?? {}) },
            charge: { ...DEFAULT_SETTINGS.differentials.charge, ...(parsed.settings?.differentials?.charge ?? {}) },
            weekendFridayEvening: { ...DEFAULT_SETTINGS.differentials.weekendFridayEvening, ...(parsed.settings?.differentials?.weekendFridayEvening ?? {}) },
            weekendFull: { ...DEFAULT_SETTINGS.differentials.weekendFull, ...(parsed.settings?.differentials?.weekendFull ?? {}) },
          },
          customPremiums: parsed.settings?.customPremiums ?? DEFAULT_SETTINGS.customPremiums,
          payInLieu: parsed.settings?.payInLieu ?? {},
          bankPayout: parsed.settings?.bankPayout ?? {},
          extraDeductions: parsed.settings?.extraDeductions ?? {},
          showPayInLieu: parsed.settings?.showPayInLieu ?? true,
          showBankPayout: parsed.settings?.showBankPayout ?? true,
          employer: {
            ...DEFAULT_SETTINGS.employer,
            ...(parsed.settings?.employer ?? {}),
          },
        },
        hydrated: true,
      };
    } else {
      state = { ...state, hydrated: true };
    }
  } catch {
    state = { ...state, hydrated: true };
  }
  emit();
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function useAppStore<T>(selector: (s: AppState) => T): T {
  return useSyncExternalStore(
    subscribe,
    () => selector(state),
    () => selector(state),
  );
}

// ---------- mutations ----------
export const actions = {
  setTheme(theme: "dark" | "light") {
    setState((s) => ({ ...s, settings: { ...s.settings, theme } }));
  },
  setEntry(date: string, dutyCodeId: string | null, extraPremiums?: string[], disabledAutos?: AutoPremiumKey[], customHours?: number) {
    setState((s) => {
      const others = s.entries.filter((e) => e.date !== date);
      const next = dutyCodeId
        ? [...others, { date, dutyCodeId, extraPremiums: extraPremiums ?? [], disabledAutos: disabledAutos ?? [], customHours }]
        : others;
      return { ...s, entries: next };
    });
  },
  setEditLocked(v: boolean) {
    setState((s) => ({ ...s, editLocked: v }));
  },
  toggleEntryPremium(date: string, premiumId: string) {
    setState((s) => ({
      ...s,
      entries: s.entries.map((e) => {
        if (e.date !== date) return e;
        const cur = e.extraPremiums ?? [];
        const has = cur.includes(premiumId);
        return { ...e, extraPremiums: has ? cur.filter((p) => p !== premiumId) : [...cur, premiumId] };
      }),
    }));
  },
  toggleAutoOff(date: string, key: AutoPremiumKey) {
    setState((s) => ({
      ...s,
      entries: s.entries.map((e) => {
        if (e.date !== date) return e;
        const cur = e.disabledAutos ?? [];
        const has = cur.includes(key);
        return { ...e, disabledAutos: has ? cur.filter((k) => k !== key) : [...cur, key] };
      }),
    }));
  },
  setPayInLieu(periodStartISO: string, amount: number) {
    setState((s) => ({
      ...s,
      settings: { ...s.settings, payInLieu: { ...s.settings.payInLieu, [periodStartISO]: amount } },
    }));
  },
  setBankPayout(periodStartISO: string, amount: number) {
    setState((s) => ({
      ...s,
      settings: { ...s.settings, bankPayout: { ...s.settings.bankPayout, [periodStartISO]: amount } },
    }));
  },
  // Per-period one-off deductions
  addExtraDeduction(periodStartISO: string, name: string, amount: number) {
    setState((s) => {
      const list = s.settings.extraDeductions?.[periodStartISO] ?? [];
      const next = [...list, { id: `ed-${Date.now()}`, name: name || "Deduction", amount }];
      return { ...s, settings: { ...s.settings, extraDeductions: { ...s.settings.extraDeductions, [periodStartISO]: next } } };
    });
  },
  updateExtraDeduction(periodStartISO: string, id: string, patch: { name?: string; amount?: number }) {
    setState((s) => {
      const list = (s.settings.extraDeductions?.[periodStartISO] ?? []).map((d) => (d.id === id ? { ...d, ...patch } : d));
      return { ...s, settings: { ...s.settings, extraDeductions: { ...s.settings.extraDeductions, [periodStartISO]: list } } };
    });
  },
  removeExtraDeduction(periodStartISO: string, id: string) {
    setState((s) => {
      const list = (s.settings.extraDeductions?.[periodStartISO] ?? []).filter((d) => d.id !== id);
      return { ...s, settings: { ...s.settings, extraDeductions: { ...s.settings.extraDeductions, [periodStartISO]: list } } };
    });
  },
  addHolidayTemplate(t: HolidayTemplate) {
    setState((s) => ({ ...s, holidayTemplates: [...s.holidayTemplates, t] }));
  },
  updateHolidayTemplate(id: string, patch: Partial<HolidayTemplate>) {
    setState((s) => ({ ...s, holidayTemplates: s.holidayTemplates.map((h) => (h.id === id ? { ...h, ...patch } : h)) }));
  },
  removeHolidayTemplate(id: string) {
    setState((s) => ({ ...s, holidayTemplates: s.holidayTemplates.filter((h) => h.id !== id) }));
  },
  clearEntry(date: string) {
    setState((s) => ({ ...s, entries: s.entries.filter((e) => e.date !== date) }));
  },
  addReminder(r: Reminder) {
    setState((s) => ({ ...s, reminders: [r, ...s.reminders] }));
  },
  updateReminder(id: string, patch: Partial<Reminder>) {
    setState((s) => ({ ...s, reminders: s.reminders.map((r) => (r.id === id ? { ...r, ...patch } : r)) }));
  },
  removeReminder(id: string) {
    setState((s) => ({ ...s, reminders: s.reminders.filter((r) => r.id !== id) }));
  },
  // Bills (not deducted from net pay; just a list)
  addBill(b: Bill) {
    setState((s) => ({ ...s, bills: [b, ...s.bills] }));
  },
  updateBill(id: string, patch: Partial<Bill>) {
    setState((s) => ({ ...s, bills: s.bills.map((b) => (b.id === id ? { ...b, ...patch } : b)) }));
  },
  removeBill(id: string) {
    setState((s) => ({ ...s, bills: s.bills.filter((b) => b.id !== id) }));
  },
  updateEmployer(patch: Partial<AppSettings["employer"]>) {
    setState((s) => ({ ...s, settings: { ...s.settings, employer: { ...s.settings.employer, ...patch } } }));
  },
  updateUiToggle(key: "showPayInLieu" | "showBankPayout", value: boolean) {
    setState((s) => ({ ...s, settings: { ...s.settings, [key]: value } }));
  },
  updateDifferentials(patch: Partial<AppSettings["differentials"]>) {
    setState((s) => ({ ...s, settings: { ...s.settings, differentials: { ...s.settings.differentials, ...patch } } }));
  },
  updateDeduction(id: string, patch: Partial<AppSettings["deductions"][number]>) {
    setState((s) => ({
      ...s,
      settings: {
        ...s.settings,
        deductions: s.settings.deductions.map((d) => (d.id === id ? { ...d, ...patch } : d)),
      },
    }));
  },
  addDeduction(d: AppSettings["deductions"][number]) {
    setState((s) => ({ ...s, settings: { ...s.settings, deductions: [...s.settings.deductions, d] } }));
  },
  removeDeduction(id: string) {
    setState((s) => ({ ...s, settings: { ...s.settings, deductions: s.settings.deductions.filter((d) => d.id !== id) } }));
  },
  moveDeduction(id: string, delta: number) {
    setState((s) => {
      const arr = [...s.settings.deductions];
      const idx = arr.findIndex((d) => d.id === id);
      const target = idx + delta;
      if (idx < 0 || target < 0 || target >= arr.length) return s;
      const [item] = arr.splice(idx, 1);
      arr.splice(target, 0, item);
      return { ...s, settings: { ...s.settings, deductions: arr } };
    });
  },
  // Custom premiums (e.g. Preceptor)
  addCustomPremium(p: AppSettings["customPremiums"][number]) {
    setState((s) => ({ ...s, settings: { ...s.settings, customPremiums: [...s.settings.customPremiums, p] } }));
  },
  updateCustomPremium(id: string, patch: Partial<AppSettings["customPremiums"][number]>) {
    setState((s) => ({
      ...s,
      settings: {
        ...s.settings,
        customPremiums: s.settings.customPremiums.map((p) => (p.id === id ? { ...p, ...patch } : p)),
      },
    }));
  },
  removeCustomPremium(id: string) {
    setState((s) => ({
      ...s,
      settings: { ...s.settings, customPremiums: s.settings.customPremiums.filter((p) => p.id !== id) },
      entries: s.entries.map((e) => ({ ...e, extraPremiums: (e.extraPremiums ?? []).filter((x) => x !== id) })),
    }));
  },
  updateDutyCode(id: string, patch: Partial<DutyCode>) {
    setState((s) => ({ ...s, dutyCodes: s.dutyCodes.map((c) => (c.id === id ? { ...c, ...patch } : c)) }));
  },
  addDutyCode(code: DutyCode) {
    setState((s) => ({ ...s, dutyCodes: [...s.dutyCodes, code] }));
  },
  removeDutyCode(id: string) {
    setState((s) => ({
      ...s,
      dutyCodes: s.dutyCodes.filter((c) => c.id !== id),
      entries: s.entries.filter((e) => e.dutyCodeId !== id),
    }));
  },
  resetAll() {
    setState(() => ({ ...initial, hydrated: true }));
  },
  // Used by Backup/Restore — serialize and merge full state
  getSnapshot(): Omit<AppState, "hydrated"> {
    const { hydrated: _h, ...rest } = state;
    return rest;
  },
  applySnapshot(snap: Partial<Omit<AppState, "hydrated">>) {
    setState((s) => ({
      ...s,
      settings: { ...DEFAULT_SETTINGS, ...s.settings, ...(snap.settings ?? {}) },
      dutyCodes: snap.dutyCodes?.length ? snap.dutyCodes : s.dutyCodes,
      holidayTemplates: snap.holidayTemplates?.length ? snap.holidayTemplates : s.holidayTemplates,
      entries: snap.entries ?? s.entries,
      reminders: snap.reminders ?? s.reminders,
      bills: snap.bills ?? s.bills,
    }));
  },
};
