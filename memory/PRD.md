# NurseDuty Payroll Pro — PRD (v7)

## What changed this iteration
1. **Payday display in Pay screen** — added `paydayOffsetDays` to EmployerProfile (default 10). Pay screen now shows `Paid on <date>` in blue under the work-period label.
2. **Per-period editable deductions** — new `extraDeductions: Record<periodStart, {id, name, amount}[]>` map. Pay screen's Deductions section has a "+ Add one-off deduction for this period" link; each appended row has editable name + amount + delete. Affects ONLY the active period; settings-level recurring deductions still apply to every period.
3. **Settings → Profile** has a new editable "Payday Offset (days after period end)" field.
4. **Holiday fixes from last iteration applied**:
   - `keyboardShouldPersistTaps="handled"` on the main Settings ScrollView fixes the first-tap bug for editing names/chips
   - Holidays now sort chronologically by resolved current-year date (not by insertion order)
   - Fixed-rule holidays now show editable Month/Day NumericInputs inline; movable holidays (Easter-based, nth-weekday) still show as read-only formula

## Still pending (next iteration)
- Edit-Lock / View-Only mode
- Multi-employer support
- Multi-day reminders (date range, calendar bar)
- EDUC per-shift custom hours
- Paid Meal Break ↔ Stat Paid Meal Break mutex
- Grid layouts for settings/holidays/duty codes
- Date-picker mini calendar for reminders
