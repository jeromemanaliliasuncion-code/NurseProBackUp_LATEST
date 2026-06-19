import React, { useEffect, useMemo, useState } from "react";
import { Modal, View, Text, StyleSheet, Pressable, ScrollView } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { useTheme, spacing, radius } from "@/src/theme";
import { AutoPremiumKey, CalendarEntry, CustomPremium, Differential, DutyCode, HolidayTemplate } from "@/src/types";
import { fromISO, isFriday } from "@/src/utils/dates";
import { findHolidayInTemplates } from "@/src/utils/holidays";
import { NumericInput } from "@/src/components/NumericInput";

interface Props {
  visible: boolean;
  date: string | null;
  dutyCodes: DutyCode[];
  customPremiums: CustomPremium[];
  differentials: Differential;
  holidayTemplates: HolidayTemplate[];
  currentEntry?: CalendarEntry;
  onSelect: (codeId: string, extras: string[], disabledAutos: AutoPremiumKey[], customHours?: number) => void;
  onClear: () => void;
  onClose: () => void;
}

const AUTO_DEFS: { key: AutoPremiumKey; flag: keyof DutyCode; label: (d: Differential) => string }[] = [
  { key: "meal", flag: "applyMeal", label: (d) => d.meal.label },
  { key: "evening", flag: "applyEvening", label: (d) => d.evening.label },
  { key: "night", flag: "applyNight", label: (d) => d.night.label },
  { key: "charge", flag: "applyCharge", label: (d) => d.charge.label },
  { key: "weekend", flag: "applyWeekend", label: (d) => `${d.weekendFull.label} / ${d.weekendFridayEvening.label}` },
  { key: "stat", flag: "applyStat", label: () => "Stat Holiday Pay" },
];

export function DutySelector({
  visible, date, dutyCodes, customPremiums, differentials, holidayTemplates, currentEntry, onSelect, onClear, onClose,
}: Props) {
  const theme = useTheme();
  const [pickedId, setPickedId] = useState<string | undefined>(currentEntry?.dutyCodeId);
  const [extras, setExtras] = useState<string[]>(currentEntry?.extraPremiums ?? []);
  const [disabled, setDisabled] = useState<AutoPremiumKey[]>(currentEntry?.disabledAutos ?? []);
  const [customHours, setCustomHours] = useState<number>(currentEntry?.customHours ?? 0);

  useEffect(() => {
    if (visible) {
      setPickedId(currentEntry?.dutyCodeId);
      setExtras(currentEntry?.extraPremiums ?? []);
      setDisabled(currentEntry?.disabledAutos ?? []);
      setCustomHours(currentEntry?.customHours ?? 0);
    }
  }, [visible, currentEntry]);

  const pickedDuty = useMemo(() => dutyCodes.find((c) => c.id === pickedId), [dutyCodes, pickedId]);
  const manualPremiums = customPremiums.filter((p) => !p.autoApply);

  // Determine what actually applies on THIS date
  const dateObj = date ? fromISO(date) : null;
  const holiday = dateObj ? findHolidayInTemplates(dateObj, holidayTemplates) : undefined;
  const isWeekendish = dateObj ? (dateObj.getDay() === 0 || dateObj.getDay() === 6 || (isFriday(dateObj))) : false;

  function toggleExtra(id: string) {
    setExtras((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  }
  function toggleAuto(k: AutoPremiumKey) {
    setDisabled((p) => (p.includes(k) ? p.filter((x) => x !== k) : [...p, k]));
  }

  function handleConfirm() {
    if (!pickedId) return;
    onSelect(pickedId, extras, disabled, customHours > 0 ? customHours : undefined);
  }

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={[styles.backdrop, { backgroundColor: theme.overlay }]} onPress={onClose} testID="duty-selector-backdrop">
        <Pressable style={[styles.sheet, { backgroundColor: theme.bgSecondary, borderColor: theme.border }]} onPress={(e) => e.stopPropagation()}>
          <View style={styles.handle} />
          <View style={styles.header}>
            <Text style={[styles.title, { color: theme.text }]} testID="duty-selector-title">
              {date ? `Plot duty · ${date}` : "Plot duty"}
            </Text>
            <Pressable onPress={onClose} hitSlop={12} testID="duty-selector-close">
              <Ionicons name="close" size={22} color={theme.textSecondary} />
            </Pressable>
          </View>

          <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
            {/* Duty grid — only real duty codes, no fillers */}
            <Text style={[styles.section, { color: theme.textTertiary }]}>Choose duty</Text>
            <View style={styles.grid}>
              {dutyCodes.map((code) => {
                const active = code.id === pickedId;
                return (
                  <Pressable
                    key={code.id}
                    onPress={() => setPickedId(code.id)}
                    style={[
                      styles.cell,
                      {
                        backgroundColor: code.color,
                        borderColor: active ? "#FFFFFF" : "transparent",
                      },
                    ]}
                    testID={`duty-cell-${code.id}`}
                  >
                    <Text style={[styles.cellText, { color: code.textColor }]} numberOfLines={1}>
                      {code.code}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {pickedDuty && pickedDuty.isPaid && (
              <View style={styles.hoursRow}>
                <Text style={[styles.hoursLbl, { color: theme.textTertiary }]}>
                  Hours (default {pickedDuty.hours})
                </Text>
                <NumericInput
                  value={customHours}
                  onChangeNumber={setCustomHours}
                  style={[styles.hoursInput, { color: theme.text, backgroundColor: theme.bgTertiary, borderColor: theme.border }]}
                  placeholder={`${pickedDuty.hours}`}
                  placeholderTextColor={theme.textTertiary}
                  testID="duty-custom-hours"
                />
                <Text style={[styles.hoursHint, { color: theme.textTertiary }]}>0 = use default</Text>
              </View>
            )}

            {pickedDuty && (
              <>
                <Text style={[styles.section, { color: theme.textTertiary }]}>
                  Auto-applied premiums · tap to disable for this shift
                </Text>
                <View style={styles.autoCol}>
                  {AUTO_DEFS.map((def) => {
                    const enabledOnDuty = !!pickedDuty[def.flag];
                    if (!enabledOnDuty) return null;
                    // Hide if not actually applicable to THIS date
                    if (def.key === "weekend" && !isWeekendish) return null;
                    if (def.key === "stat" && (!holiday || holiday.type !== "regular")) return null;
                    const off = disabled.includes(def.key);
                    return (
                      <Pressable
                        key={def.key}
                        onPress={() => toggleAuto(def.key)}
                        style={[styles.autoRow, { borderColor: theme.border, backgroundColor: theme.bgTertiary, opacity: off ? 0.5 : 1 }]}
                        testID={`auto-toggle-${def.key}`}
                      >
                        <Ionicons name={off ? "close-circle" : "checkmark-circle"} size={18} color={off ? theme.error : theme.success} />
                        <Text style={[styles.autoLbl, { color: theme.text, textDecorationLine: off ? "line-through" : "none" }]}>
                          {def.label(differentials)}
                        </Text>
                      </Pressable>
                    );
                  })}
                  {/* Dedicated Super Stat row — only show if today is super stat */}
                  {holiday && holiday.type === "super" && pickedDuty.applyStat && (
                    <Pressable
                      onPress={() => toggleAuto("stat")}
                      style={[styles.autoRow, { borderColor: theme.error, backgroundColor: theme.error + "20", opacity: disabled.includes("stat") ? 0.5 : 1 }]}
                      testID="auto-toggle-superstat"
                    >
                      <Ionicons name={disabled.includes("stat") ? "close-circle" : "star"} size={18} color={theme.error} />
                      <Text style={[styles.autoLbl, { color: theme.error, fontWeight: "800", textDecorationLine: disabled.includes("stat") ? "line-through" : "none" }]}>
                        Super Stat Pay · {holiday.name}
                      </Text>
                    </Pressable>
                  )}
                  {/* If no auto rows visible, give context */}
                  {!AUTO_DEFS.some((d) => {
                    if (!pickedDuty[d.flag]) return false;
                    if (d.key === "weekend" && !isWeekendish) return false;
                    if (d.key === "stat" && (!holiday || holiday.type !== "regular")) return false;
                    return true;
                  }) && !(holiday && holiday.type === "super" && pickedDuty.applyStat) && (
                    <Text style={[styles.muted, { color: theme.textTertiary }]}>
                      No auto premiums apply on this date for this duty.
                    </Text>
                  )}
                </View>
              </>
            )}

            {manualPremiums.length > 0 && (
              <>
                <Text style={[styles.section, { color: theme.textTertiary }]}>Extra premiums (manual)</Text>
                <View style={styles.premRow}>
                  {manualPremiums.map((cp) => {
                    const on = extras.includes(cp.id);
                    return (
                      <Pressable
                        key={cp.id}
                        onPress={() => toggleExtra(cp.id)}
                        style={[
                          styles.premChip,
                          { backgroundColor: on ? cp.color : theme.bgTertiary, borderColor: on ? cp.color : theme.border },
                        ]}
                        testID={`prem-chip-${cp.id}`}
                      >
                        <Ionicons name={on ? "checkmark-circle" : "ellipse-outline"} size={14} color={on ? "#FFFFFF" : theme.textSecondary} />
                        <Text style={[styles.premText, { color: on ? "#FFFFFF" : theme.text }]}>{cp.name}</Text>
                        <Text style={[styles.premMeta, { color: on ? "rgba(255,255,255,0.85)" : theme.textTertiary }]}>
                          {cp.hours}h × ${cp.rate}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </>
            )}

            <View style={styles.actions}>
              <Pressable onPress={onClear} style={[styles.clearBtn, { borderColor: theme.borderStrong }]} testID="duty-selector-clear">
                <Ionicons name="trash-outline" size={16} color={theme.error} />
                <Text style={[styles.clearText, { color: theme.error }]}>Clear day</Text>
              </Pressable>
              <Pressable
                onPress={handleConfirm}
                disabled={!pickedId}
                style={[styles.saveBtn, { backgroundColor: theme.brand, opacity: pickedId ? 1 : 0.4 }]}
                testID="duty-selector-save"
              >
                <Text style={styles.saveText}>Save shift</Text>
              </Pressable>
            </View>
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const CELL = 60;
const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: "flex-end" },
  sheet: { borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg, borderTopWidth: StyleSheet.hairlineWidth, paddingBottom: spacing.xl, maxHeight: "92%" },
  handle: { alignSelf: "center", width: 36, height: 4, borderRadius: 2, backgroundColor: "#666", marginTop: spacing.sm, marginBottom: spacing.sm },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: spacing.lg, paddingBottom: spacing.sm },
  title: { fontSize: 16, fontWeight: "700" },
  body: { paddingHorizontal: spacing.lg, paddingTop: spacing.sm, paddingBottom: spacing.lg },
  section: { fontSize: 11, fontWeight: "700", letterSpacing: 0.7, textTransform: "uppercase", marginTop: spacing.md, marginBottom: spacing.sm },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  cell: { width: CELL, height: CELL, borderRadius: radius.sm, alignItems: "center", justifyContent: "center", borderWidth: 2 },
  cellText: { fontSize: 14, fontWeight: "800", letterSpacing: 0.5 },
  autoCol: { gap: 6 },
  autoRow: { flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: spacing.md, paddingVertical: 10, borderRadius: radius.sm, borderWidth: 1 },
  autoLbl: { fontSize: 13, fontWeight: "600", flex: 1 },
  premRow: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  premChip: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: spacing.md, paddingVertical: 8, borderRadius: radius.pill, borderWidth: 1 },
  premText: { fontSize: 13, fontWeight: "700" },
  premMeta: { fontSize: 11, fontWeight: "500" },
  muted: { fontSize: 12, fontStyle: "italic" },
  actions: { flexDirection: "row", gap: spacing.sm, marginTop: spacing.xl },
  clearBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, paddingHorizontal: spacing.lg, paddingVertical: spacing.md, borderRadius: radius.md, borderWidth: 1, flex: 1 },
  clearText: { fontSize: 13, fontWeight: "600" },
  saveBtn: { flex: 1.5, paddingVertical: spacing.md, borderRadius: radius.md, alignItems: "center", justifyContent: "center" },
  saveText: { color: "#FFFFFF", fontWeight: "700", fontSize: 14 },
  hoursRow: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: spacing.md, padding: 10, borderRadius: radius.sm, backgroundColor: "transparent" },
  hoursLbl: { fontSize: 12, fontWeight: "700", flex: 1 },
  hoursInput: { width: 80, borderWidth: 1, borderRadius: radius.sm, paddingHorizontal: 8, paddingVertical: 6, textAlign: "center", fontSize: 14 },
  hoursHint: { fontSize: 10, fontStyle: "italic" },
});
