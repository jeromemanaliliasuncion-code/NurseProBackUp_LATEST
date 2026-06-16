# NurseDuty Payroll Pro — PRD (Implementation Memory)

## v2 Iteration (current)
- **Bills tab replaces Dashboard** — `app/(tabs)/bills.tsx`. List of bills (name, amount, due day, category, notes). Bills are tracked separately and do NOT affect Net Pay.
- **Calendar maximized** — legend chip row removed. Cells now dynamically resize per month (5 or 6 weeks) using `onLayout` measurement.
- **Reminders editable** — tap a reminder row in Reminders tab → opens ReminderAddModal in edit mode with all fields pre-filled. Saving updates the existing reminder (no duplicate).
- **Deductions** — name is an inline TextInput; kind label is tappable to toggle Fixed $ ↔ %; "Add deduction" button; per-row delete button.
- **Custom Duty Codes** — Settings → Duty Codes → "Add custom duty code" opens NewDutyModal (code, label, hours, multiplier ×, shift type chips, color palette, premium toggles, paid toggle). New codes immediately appear in the Calendar 5×5 DutySelector and Settings list. Existing duty labels are editable inline; per-row delete.
- **Weekend Premium logic** (verified):
  - **Saturday or Sunday (any shift)** → full weekend `12.25h × $3.25 = $39.81`
  - **Friday DAY shift** → Friday Day weekend `4.25h × $3.25 = $13.81`
  - **Friday NIGHT shift** → FULL weekend `12.25h × $3.25 = $39.81` (night extends into Sat)
  - Pay screen now shows two separate rows: `Weekend Premium (Sat/Sun + Fri Night)` and `Friday Day Weekend Premium`.

## v1 Foundation (unchanged)
- 5 tabs: Bills, Pay, Calendar (rainbow center), Reminders, Settings
- Calendar full-screen month grid with tall cells (small date, large colored duty block, up to 4 reminder bars)
- Duty Selector 5×5 grid modal
- Pay screen with period nav, hero card (Net), earnings + premiums + deductions
- Settings: Profile, Rates, Premiums, Deductions, Duty Codes + Light/Dark toggle
- Auto stat holiday detection with night-shift scenarios A/B (4.41 / 6.67 split)
- Super stat multiplier (Christmas, New Year)
- AsyncStorage persistence via `src/store/app-store.ts`
- Defaults: $62.23/hr base, 11.08h shifts, 13 duty codes, AB stats 2025-2027, 8 deductions

## Architecture
- State: `useSyncExternalStore` + AsyncStorage (`src/store/app-store.ts`), all actions persist on mutation
- Theme: `src/theme/index.ts` — Dark default with Light variant, reactive via store
- Payroll: `src/utils/payroll.ts` — pure function `calculatePay(range, entries, codes, holidays, settings)`
- Dates: `src/utils/dates.ts` — pay period engine, month grid, holiday detection

## Backend
Untouched. App is fully offline; backend reserved for v3 optional cloud sync.

## Not in v2
- Multi-employer profiles UI (model supports it)
- Exports (PDF/Excel/CSV)
- Cloud sync / cross-device login
- AI MyDuty screenshot import
