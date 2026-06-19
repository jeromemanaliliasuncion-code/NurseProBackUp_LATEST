# NurseDuty Payroll Pro — PRD (v8)

## What changed this iteration
1. **Edit Lock mode** 🔒/🔓
   - New `editLocked` flag in store, defaults to `true` (read-only on launch)
   - Lock toggle button in calendar header (white-on-dark lock when locked, green-on-white unlock when editable)
   - When locked, tapping a day cell does nothing (no accidental edits)
   - Reminders +, month nav, swipe gestures still work in both modes (those are non-destructive)
2. **EDUC per-shift custom hours**
   - `customHours?: number` added to CalendarEntry
   - DutySelector shows an "Hours (default N)" input for any paid duty after a duty code is picked
   - `0` = use the duty's default; any positive value overrides for that specific day
   - Payroll engine uses `customHours || duty.hours` everywhere (regular pay, stat split, total hours)

## Deferred (not in this round, listed transparently)
- **Paid Meal Break ↔ Stat Paid Meal Break mutex** — requires a new auto-key + UI; deferred to keep this iteration shippable
- **Grid layouts** for settings/holidays/duty codes (5×5, 6×5) — significant refactor, deferred
- Multi-employer support, multi-day reminders, date-picker mini calendar — still pending
