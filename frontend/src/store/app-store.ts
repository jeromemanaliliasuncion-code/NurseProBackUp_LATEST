// Lightweight subscribable global store with AsyncStorage persistence.
// No external state library, just React useSyncExternalStore.
import { useSyncExternalStore } from "react";
import { storage } from "@/src/utils/storage";
import {
  AppSettings,
  Bill,
  CalendarEntry,
  DutyCode,
  Holiday,
  Reminder,
} from "@/src/types";
import {
  DEFAULT_DUTY_CODES,
  DEFAULT_HOLIDAYS,
  DEFAULT_SETTINGS,
} from "@/src/data/defaults";

const STORAGE_KEY = "ndp.state.v1";

export interface AppState {
  hydrated: boolean;
  settings: AppSettings;
  dutyCodes: DutyCode[];
  holidays: Holiday[];
  entries: CalendarEntry[];
  reminders: Reminder[];
  bills: Bill[];
}

const initial: AppState = {
  hydrated: false,
  settings: DEFAULT_SETTINGS,
  dutyCodes: DEFAULT_DUTY_CODES,
  holidays: DEFAULT_HOLIDAYS,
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
    holidays: state.holidays,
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
        // make sure we keep default codes/holidays if missing
        dutyCodes: parsed.dutyCodes?.length ? parsed.dutyCodes : DEFAULT_DUTY_CODES,
        holidays: parsed.holidays?.length ? parsed.holidays : DEFAULT_HOLIDAYS,
        // back-compat: hydrate customPremiums if missing in saved state
        settings: {
          ...DEFAULT_SETTINGS,
          ...(parsed.settings ?? {}),
          customPremiums:
            parsed.settings?.customPremiums ?? DEFAULT_SETTINGS.customPremiums,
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
  setEntry(date: string, dutyCodeId: string | null, extraPremiums?: string[]) {
    setState((s) => {
      const others = s.entries.filter((e) => e.date !== date);
      const next = dutyCodeId ? [...others, { date, dutyCodeId, extraPremiums: extraPremiums ?? [] }] : others;
      return { ...s, entries: next };
    });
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
};
