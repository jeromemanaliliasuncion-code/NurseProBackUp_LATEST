# NurseDuty Payroll Pro — PRD (v6)

## What changed this iteration
1. **Swipe gestures on Pay screen** — swipe left/right in the period navigator to jump between pay periods (same gesture pattern as the calendar)
2. **More recurrence options for Bills** — added Quarterly, Semi-annual, and Annual to the chip row (RecurrenceType enum updated)
3. **Reorderable deductions** — each deduction row now has ↑/↓ chevrons on the left; `moveDeduction(id, delta)` store action
4. **Compact dark-mode toggle** — replaced the full-width row with a small pill in the top-right of every Settings tab; frees up vertical space for the actual settings

## Still pending (next iteration)
- Edit-Lock / View-Only mode (calendar + settings)
- Multi-employer support
- Multi-day reminders (date range, calendar bar)
- Per-period editable deductions (same model as Pay In Lieu)
- EDUC per-shift custom hours
- Paid Meal Break ↔ Stat Paid Meal Break mutex
- Grid layouts for settings/holidays/duty codes
- Date-picker mini calendar for reminders
- Pay-period schedule (work period vs payday) with payday display
- Hour totals on Pay-period work day vs payday display
