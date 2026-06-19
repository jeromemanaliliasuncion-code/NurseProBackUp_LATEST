import React, { useMemo, useState } from "react";
import { View, Text, StyleSheet, Pressable, FlatList } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { GestureDetector, Gesture } from "react-native-gesture-handler";
import { runOnJS } from "react-native-reanimated";

import { useTheme, spacing, radius } from "@/src/theme";
import { useAppStore, actions } from "@/src/store/app-store";
import { getMonthGrid, MONTH_NAMES, WEEKDAY_NAMES, fromISO, findHoliday } from "@/src/utils/dates";
import { DutyCode, Reminder } from "@/src/types";
import { DutySelector } from "@/src/components/DutySelector";
import { ReminderAddModal } from "@/src/components/ReminderAddModal";
import { ProfileHeader } from "@/src/components/ProfileHeader";

function todayISO(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function expandRemindersForMonth(reminders: Reminder[], year: number, month: number): Map<string, Reminder[]> {
  const map = new Map<string, Reminder[]>();
  const monthStart = new Date(year, month, 1);
  const monthEnd = new Date(year, month + 1, 0);
  for (const r of reminders) {
    const anchor = fromISO(r.date);
    if (r.recurrence === "once") {
      if (anchor >= monthStart && anchor <= monthEnd) push(map, r.date, r);
      continue;
    }
    let cur = new Date(anchor);
    while (cur < monthStart) cur = stepDate(cur, r.recurrence);
    while (cur <= monthEnd) {
      const iso = `${cur.getFullYear()}-${String(cur.getMonth() + 1).padStart(2, "0")}-${String(cur.getDate()).padStart(2, "0")}`;
      push(map, iso, r);
      cur = stepDate(cur, r.recurrence);
    }
  }
  return map;
}

function push(map: Map<string, Reminder[]>, key: string, r: Reminder) {
  const arr = map.get(key) ?? [];
  arr.push(r);
  map.set(key, arr);
}

function stepDate(d: Date, rec: Reminder["recurrence"]): Date {
  const c = new Date(d);
  if (rec === "daily") c.setDate(c.getDate() + 1);
  else if (rec === "weekly") c.setDate(c.getDate() + 7);
  else if (rec === "biweekly") c.setDate(c.getDate() + 14);
  else if (rec === "monthly") c.setMonth(c.getMonth() + 1);
  return c;
}

export default function CalendarScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const dutyCodes = useAppStore((s) => s.dutyCodes);
  const entries = useAppStore((s) => s.entries);
  const reminders = useAppStore((s) => s.reminders);
  const holidays = useAppStore((s) => s.holidayTemplates);
  const customPremiums = useAppStore((s) => s.settings.customPremiums);
  const differentials = useAppStore((s) => s.settings.differentials);
  const editLocked = useAppStore((s) => s.editLocked);

  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [pickerOpen, setPickerOpen] = useState(false);
  const [dutyOpen, setDutyOpen] = useState(false);
  const [reminderOpen, setReminderOpen] = useState(false);
  const [activeDate, setActiveDate] = useState<string | null>(null);

  const cells = useMemo(() => getMonthGrid(year, month), [year, month]);
  const entryMap = useMemo(() => {
    const m: Record<string, string> = {};
    for (const e of entries) m[e.date] = e.dutyCodeId;
    return m;
  }, [entries]);
  const codeMap = useMemo(() => {
    const m: Record<string, DutyCode> = {};
    for (const c of dutyCodes) m[c.id] = c;
    return m;
  }, [dutyCodes]);
  const remindersByDate = useMemo(() => expandRemindersForMonth(reminders, year, month), [reminders, year, month]);

  const [gridH, setGridH] = useState(0);
  const weeksCount = Math.ceil(cells.length / 7);
  const cellHeight = gridH > 0 ? Math.floor(gridH / weeksCount) : 110;

  function shiftMonth(delta: number) {
    let nm = month + delta;
    let ny = year;
    if (nm < 0) { nm = 11; ny -= 1; }
    if (nm > 11) { nm = 0; ny += 1; }
    setMonth(nm);
    setYear(ny);
  }

  function onCellPress(iso: string) {
    if (editLocked) return; // view-only mode
    setActiveDate(iso);
    setDutyOpen(true);
  }

  function openReminderForActive() {
    if (!activeDate) setActiveDate(todayISO());
    setReminderOpen(true);
  }

  const swipe = Gesture.Pan()
    .activeOffsetX([-30, 30])
    .failOffsetY([-20, 20])
    .onEnd((e) => {
      "worklet";
      if (e.translationX > 50) runOnJS(shiftMonth)(-1);
      else if (e.translationX < -50) runOnJS(shiftMonth)(1);
    });

  const years = useMemo(() => {
    const cy = new Date().getFullYear();
    return Array.from({ length: 10 }, (_, i) => cy - 2 + i);
  }, []);

  const TODAY = todayISO();

  return (
    <View style={[styles.container, { backgroundColor: theme.bg, paddingTop: insets.top }]}>
      <View style={styles.header} testID="calendar-header">
        <Pressable onPress={() => setPickerOpen(true)} style={styles.monthBtn} testID="month-picker-btn">
          <Text style={[styles.monthText, { color: theme.text }]}>{MONTH_NAMES[month].slice(0, 3)}, {year}</Text>
          <Ionicons name="chevron-down" size={18} color={theme.text} />
        </Pressable>
        <View style={styles.headerRight}>
          <Pressable
            onPress={() => actions.setEditLocked(!editLocked)}
            style={[styles.iconBtn, { backgroundColor: editLocked ? theme.bgInverse : theme.success }]}
            testID="edit-lock-btn"
          >
            <Ionicons name={editLocked ? "lock-closed" : "lock-open"} size={18} color={editLocked ? theme.textInverse : "#FFFFFF"} />
          </Pressable>
          <Pressable
            onPress={() => { setActiveDate(todayISO()); openReminderForActive(); }}
            style={[styles.iconBtn, { backgroundColor: theme.bgInverse }]}
            testID="add-reminder-btn"
          >
            <Ionicons name="add" size={20} color={theme.textInverse} />
          </Pressable>
          <Pressable onPress={() => shiftMonth(-1)} style={[styles.iconBtn, { backgroundColor: theme.bgInverse }]} testID="prev-month-btn">
            <Ionicons name="chevron-back" size={18} color={theme.textInverse} />
          </Pressable>
          <Pressable onPress={() => shiftMonth(1)} style={[styles.iconBtn, { backgroundColor: theme.bgInverse }]} testID="next-month-btn">
            <Ionicons name="chevron-forward" size={18} color={theme.textInverse} />
          </Pressable>
        </View>
      </View>

      <ProfileHeader />

      <View style={[styles.weekRow, { borderColor: theme.divider }]}>
        {WEEKDAY_NAMES.map((w, i) => (
          <Text key={w} style={[styles.weekText, { color: i === 0 ? theme.error : theme.textTertiary }]}>{w}</Text>
        ))}
      </View>

      <GestureDetector gesture={swipe}>
        <View style={styles.gridWrap} onLayout={(e) => setGridH(e.nativeEvent.layout.height)}>
          <View style={styles.grid}>
            {cells.map((c) => {
              const codeId = entryMap[c.iso];
              const code = codeId ? codeMap[codeId] : undefined;
              const dayNum = c.date.getDate();
              const isSun = c.date.getDay() === 0;
              const isToday = c.iso === TODAY;
              const dayReminders = remindersByDate.get(c.iso) ?? [];
              const holiday = findHoliday(c.date, holidays);

              return (
                <Pressable
                  key={c.iso}
                  onPress={() => onCellPress(c.iso)}
                  style={[
                    styles.cell,
                    {
                      borderColor: isToday ? theme.brand : theme.divider,
                      borderWidth: isToday ? 2 : StyleSheet.hairlineWidth,
                      backgroundColor: isToday ? theme.brand + "1A" : "transparent",
                      opacity: c.inMonth ? 1 : 0.32,
                      height: cellHeight,
                    },
                  ]}
                  testID={`day-cell-${c.iso}`}
                >
                  <View style={styles.cellHeader}>
                    <Text
                      style={[
                        styles.dayNum,
                        {
                          color: isToday ? theme.brand : isSun ? theme.error : theme.textSecondary,
                          fontWeight: isToday ? "800" : "500",
                        },
                      ]}
                    >
                      {dayNum}
                    </Text>
                    {holiday && (
                      <Text
                        style={[
                          styles.holidayText,
                          { color: holiday.type === "super" ? theme.error : theme.warning },
                        ]}
                        numberOfLines={1}
                      >
                        {holiday.name.length > 8 ? holiday.name.slice(0, 8) : holiday.name}
                      </Text>
                    )}
                  </View>
                  {code ? (
                    <View style={[styles.dutyBlock, { backgroundColor: code.color }]}>
                      <Text style={[styles.dutyText, { color: code.textColor }]} numberOfLines={1}>
                        {code.code}
                      </Text>
                    </View>
                  ) : null}
                  <View style={styles.remindersStack}>
                    {dayReminders.slice(0, 4).map((r, i) => (
                      <View key={`${r.id}-${i}`} style={[styles.reminderBar, { backgroundColor: theme.bgTertiary }]}>
                        <View style={[styles.reminderTab, { backgroundColor: r.color }]} />
                        <Text style={[styles.reminderText, { color: theme.textSecondary }]} numberOfLines={1}>
                          {r.title}
                        </Text>
                      </View>
                    ))}
                  </View>
                </Pressable>
              );
            })}
          </View>
        </View>
      </GestureDetector>

      <DutySelector
        visible={dutyOpen}
        date={activeDate}
        dutyCodes={dutyCodes}
        customPremiums={customPremiums}
        differentials={differentials}
        holidayTemplates={holidays}
        currentEntry={activeDate ? entries.find((e) => e.date === activeDate) : undefined}
        onSelect={(id, extras, disabled, customHours) => {
          if (activeDate) actions.setEntry(activeDate, id, extras, disabled, customHours);
          setDutyOpen(false);
        }}
        onClear={() => {
          if (activeDate) actions.clearEntry(activeDate);
          setDutyOpen(false);
        }}
        onClose={() => setDutyOpen(false)}
      />

      <ReminderAddModal
        visible={reminderOpen}
        defaultDate={activeDate ?? todayISO()}
        onSave={(r) => {
          actions.addReminder(r);
          setReminderOpen(false);
        }}
        onClose={() => setReminderOpen(false)}
      />

      {pickerOpen && (
        <Pressable style={[styles.pickerBackdrop, { backgroundColor: theme.overlay }]} onPress={() => setPickerOpen(false)}>
          <Pressable style={[styles.pickerSheet, { backgroundColor: theme.bgSecondary }]} onPress={(e) => e.stopPropagation()}>
            <Text style={[styles.pickerTitle, { color: theme.text }]}>Jump to</Text>
            <View style={styles.pickerCols}>
              <FlatList data={MONTH_NAMES} keyExtractor={(i) => i} style={styles.pickerCol} renderItem={({ item, index }) => (
                <Pressable onPress={() => setMonth(index)} style={styles.pickerRow} testID={`pick-month-${index}`}>
                  <Text style={{ color: index === month ? theme.brand : theme.text, fontWeight: index === month ? "800" : "500" }}>{item}</Text>
                </Pressable>
              )} />
              <FlatList data={years} keyExtractor={(i) => `${i}`} style={styles.pickerCol} renderItem={({ item }) => (
                <Pressable onPress={() => setYear(item)} style={styles.pickerRow} testID={`pick-year-${item}`}>
                  <Text style={{ color: item === year ? theme.brand : theme.text, fontWeight: item === year ? "800" : "500" }}>{item}</Text>
                </Pressable>
              )} />
            </View>
            <View style={{ flexDirection: "row", gap: spacing.sm, marginTop: spacing.md }}>
              <Pressable onPress={() => { setMonth(today.getMonth()); setYear(today.getFullYear()); }} style={[styles.pickerToday, { borderColor: theme.borderStrong }]} testID="picker-today">
                <Text style={{ color: theme.text, fontWeight: "600" }}>Today</Text>
              </Pressable>
              <Pressable onPress={() => setPickerOpen(false)} style={[styles.pickerDone, { backgroundColor: theme.brand }]} testID="picker-done">
                <Text style={styles.pickerDoneText}>Done</Text>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: 6 },
  monthBtn: { flexDirection: "row", alignItems: "center", gap: 4 },
  monthText: { fontSize: 22, fontWeight: "700", letterSpacing: -0.5 },
  headerRight: { flexDirection: "row", gap: 8 },
  iconBtn: { width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center" },

  weekRow: { flexDirection: "row", paddingHorizontal: 2, paddingVertical: 4, borderBottomWidth: StyleSheet.hairlineWidth },
  weekText: { flex: 1, textAlign: "center", fontSize: 11, fontWeight: "600", letterSpacing: 0.5 },

  gridWrap: { flex: 1, paddingHorizontal: 2, paddingBottom: 2 },
  grid: { flexDirection: "row", flexWrap: "wrap" },
  cell: { width: `${100 / 7}%`, padding: 2 },
  cellHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 2, gap: 2 },
  dayNum: { fontSize: 11 },
  holidayText: { fontSize: 8, fontWeight: "700", letterSpacing: 0.2, flexShrink: 1 },
  dutyBlock: { borderRadius: 4, paddingVertical: 5, marginTop: 2, alignItems: "center", justifyContent: "center" },
  dutyText: { fontSize: 13, fontWeight: "800", letterSpacing: 0.3 },

  remindersStack: { marginTop: 2, gap: 2 },
  reminderBar: { flexDirection: "row", alignItems: "center", height: 13, borderRadius: 2, overflow: "hidden" },
  reminderTab: { width: 3, height: "100%", marginRight: 3 },
  reminderText: { fontSize: 9, flex: 1, paddingRight: 2 },

  pickerBackdrop: { position: "absolute", top: 0, bottom: 0, left: 0, right: 0, alignItems: "center", justifyContent: "center", padding: spacing.lg },
  pickerSheet: { width: "100%", maxWidth: 360, borderRadius: radius.lg, padding: spacing.lg },
  pickerTitle: { fontSize: 18, fontWeight: "700", marginBottom: spacing.md },
  pickerCols: { flexDirection: "row", height: 280, gap: spacing.md },
  pickerCol: { flex: 1 },
  pickerRow: { paddingVertical: 8, paddingHorizontal: 12 },
  pickerToday: { flex: 1, paddingVertical: spacing.md, borderRadius: radius.md, alignItems: "center", borderWidth: 1 },
  pickerDone: { flex: 1, paddingVertical: spacing.md, borderRadius: radius.md, alignItems: "center" },
  pickerDoneText: { color: "#FFFFFF", fontWeight: "700" },
});
