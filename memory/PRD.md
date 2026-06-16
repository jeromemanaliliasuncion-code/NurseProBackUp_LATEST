# NurseDuty Payroll Pro — PRD (Implementation Memory)

## Product
Mobile-first offline-first nursing scheduling + payroll calculator (Expo Router, React Native).

## Tabs (v2)
1. **Bills** — list-only bills/expense tracker (NOT deducted from net pay). Add/edit/delete with name/amount/due-day/category/notes.
2. **Pay** — auto-calculated pay-period breakdown (Net hero, earnings, premiums incl. separated Friday Day & Sat/Sun rows, deductions)
3. **Calendar** (center, rainbow pill) — month view, dynamic cell height fills full screen, up to 4 reminder bars + duty block per cell
4. **Reminders** — list with EDIT (tap row or pencil) + DELETE
5. **Settings** — Profile, Rates, Premiums, Deductions (editable names, add/remove), Duty Codes (editable + Add Custom Duty modal)

## Calculation Engine (`src/utils/payroll.ts`)
- Regular pay: hours × baseRate × multiplier
- OT (DOT/NOT) & Notice (D94/N94) at multiplier × 2
- Stat: night-shift scenarios A/B (4.41/6.67), super-stat multiplier
- Premiums: meal, evening, night, charge
- **Weekend split**: Sat/Sun full premium (12.25h × $3.25) and Friday Day premium (4.25h × $3.25) tracked separately
- **Custom premiums** (e.g. Preceptor 12.25h × $2): can be `autoApply` (every shift) or manual (per-shift toggle inside Duty Selector). Editable name/hours/rate/color in Settings → Premiums.
- Deductions: fixed $ or % of gross (Bills are NOT included)

## Input fixes
- All numeric inputs (rate, hours, multipliers, deductions, custom premium hours/rate) now use a dedicated `NumericInput` component that preserves partial states like "62." so decimal entry works correctly.

## Defaults
- 13 default duty codes; Add Custom Duty modal supports new codes with full premium toggle control
- Base rate $62.23/hr, base hours 11.08 (editable)
- Alberta stat holidays 2025–2027

## Storage
AsyncStorage via `src/store/app-store.ts` — entries, reminders, bills, settings (including custom duty codes & deduction renames).

## Theme
Dark default, Light toggle in Settings → propagates to all tabs.

## Backend
Untouched; app is fully offline.

## Not in v1/v2
- Multi-employer profiles UI
- Exports (PDF/Excel/CSV)
- Cloud sync / login
- AI MyDuty screenshot import
