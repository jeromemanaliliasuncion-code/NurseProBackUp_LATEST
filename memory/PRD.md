# NurseDuty Payroll Pro — PRD (v4)

## What changed this iteration
**Holiday template engine (the big one)**
- Replaced the static year-by-year list with 10 **rule-based templates** that resolve for any year:
  - Fixed dates: New Year, Canada Day, Truth & Reconciliation, Remembrance, Christmas, Boxing Day
  - Nth weekday: Labour Day (1st Mon Sep), Thanksgiving (2nd Mon Oct)
  - Monday-on-or-before: Victoria Day (Mon ≤ May 24)
  - Easter offset: Good Friday (Easter − 2 days, using Meeus/Jones/Butcher algorithm)
- Each template editable: rename, toggle Stat ↔ Super Stat, delete; "Add recurring holiday" creates fixed month/day templates
- The Holidays settings tab now shows ONE row per holiday with rule description + resolved current-year date (no more 2025/2026/2027 duplicates)
- Payroll engine uses `findHoliday(date, templates)` which resolves on-the-fly per year → super-stat detection now works correctly for user-added holidays

**Bug fixes**
- Modal first-tap issue (color picker / recurrence / paid toggle): added `keyboardShouldPersistTaps="handled"` to ScrollViews in ReminderAddModal, BillEditor, NewDutyModal — single tap now registers immediately
- Bill save twice: same root cause, fixed
- Lenient date parsing in reminders: "2026-07-5" now auto-normalizes to "2026-07-05"
- Decimal rounding: new `round2(n)` uses `Number.EPSILON` correction; all currency/hours formatting goes through it
- Premium label simplification: "Weekend Fri Night/Sat/Sun" and "Weekend Fri Day" (no more long redundant phrasing)

## Pending (next iteration)
- Edit Lock / View-Only mode for calendar + settings
- Multi-employer support (parallel schedules + payroll)
- Multi-day reminders (date range, continuous bar on calendar)
- Per-pay-period editable deductions (similar to Pay In Lieu)
- Bank Payout Hours editable row
- Settings toggles to show/hide Pay In Lieu and Bank Payout
- Pay-period schedule (work period vs. payday)
- EDUC per-shift custom hours
- DutySelector: only show qualifying premium toggles (hide weekend on weekday, hide stat on non-holiday) + Super Stat dedicated toggle
- Paid Meal Break ↔ Stat Paid Meal Break mutex
- Hour totals under each premium row
- Grid layouts for settings categories + holidays + duty codes
- Reorderable deductions
- Custom recurring frequencies (Quarterly, Semi-Annual, Annual, Custom Interval)
- Swipe gestures on Pay and Settings
- Smaller dark mode toggle
- Date-picker mini calendar for reminders
- Account UI + cloud Backup/Restore (backend already done)
