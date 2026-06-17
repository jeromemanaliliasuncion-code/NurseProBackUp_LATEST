# NurseDuty Payroll Pro — PRD (v3 Memory)

## Tabs
Bills | Pay | Calendar (center) | Reminders | Settings

## Iteration 3 Changes
**Navigation & Calendar**
- Swipe left/right to change months (react-native-gesture-handler PanGesture)
- Today marker: current date cell has blue border + tinted background + blue number
- Holiday name (truncated to 8 chars) shown as small colored text beside the date number — red for Super Stat, orange for regular Stat
- Profile strip ("Nurse · RN · Hospital · Unit 1") shown under header on Calendar AND Pay
- Today button in Pay screen jumps to current pay period (offset=0)

**Duty Plotting**
- DutySelector: empty filler slots removed — only real duty codes shown
- Below the grid, all auto-applied premiums for the picked duty are listed as toggle rows
- User can tap any auto premium to disable it for THAT specific shift (`disabledAutos` stored per CalendarEntry)
- Custom manual premiums (e.g. Preceptor) shown below as chips, tap to enable
- Save button confirms the selection (was implicit before)

**Pay**
- Today button between prev/next nav
- "Pay In Lieu" editable row above premiums — saves per-period to `settings.payInLieu[periodStart]`, included in Gross
- "Sat/Sun + Fri Night" included in main Weekend Premium label; Friday Day shown separately
- All premium row labels come from editable Differential.label fields

**Settings tabs**
- Tab pill bug fixed: chips now `height: 36, minWidth: 80, borderRadius: 10` (rounded rect, not pill) with `flexShrink: 0` — all rows now uniform
- Tabs row: Profile, Rates, Premiums, Deductions, Duty Codes, **Holidays** (new)
- Premiums tab: each premium has editable Label (for other professions), Hours, Rate; Custom Premiums section unchanged
- Duty Codes: horizontal color palette beneath each duty row — color editable any time (was only at creation)
- Holidays section: list all holidays with editable name/date, tap chip to toggle Stat ↔ Super Stat; Add new holiday inline

**Bills**
- Paid/unpaid toggle (circle checkbox + line-through name when paid)
- Recurrence chips (One-time / Weekly / Biweekly / Monthly)
- Auto-sort: unpaid first by due day, then paid items at bottom

**Holidays defaults**
- Switched preload from Alberta-only to **Canadian Federal** holidays (2025-2027 incl. Truth & Reconciliation, Canada Day, Christmas as Super Stat, New Year as Super Stat). All editable per collective agreement.

**Decimal input fix (kept from previous)**
- All numeric fields use NumericInput component (e.g. base rate 62.23 works correctly)

## Pending (next session)
- Notes tab (multi-note, search, pin, 10k char body)
- Email+Password login + manual Backup/Restore (playbook ready)
