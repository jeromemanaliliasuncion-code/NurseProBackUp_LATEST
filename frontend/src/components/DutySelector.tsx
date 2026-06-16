import React, { useEffect, useState } from "react";
import { Modal, View, Text, StyleSheet, Pressable, ScrollView } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { useTheme, spacing, radius } from "@/src/theme";
import { CustomPremium, DutyCode } from "@/src/types";

interface Props {
  visible: boolean;
  date: string | null;
  dutyCodes: DutyCode[];
  currentDutyId?: string;
  // Custom premiums available
  customPremiums: CustomPremium[];
  // Currently enabled custom premium IDs for this date
  enabledExtras: string[];
  onSelect: (codeId: string, extras: string[]) => void;
  onClear: () => void;
  onClose: () => void;
}

export function DutySelector({
  visible,
  date,
  dutyCodes,
  currentDutyId,
  customPremiums,
  enabledExtras,
  onSelect,
  onClear,
  onClose,
}: Props) {
  const theme = useTheme();
  const [extras, setExtras] = useState<string[]>([]);

  useEffect(() => {
    if (visible) setExtras(enabledExtras);
  }, [visible, enabledExtras]);

  function toggleExtra(id: string) {
    setExtras((prev) => (prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]));
  }

  // Manual (non-auto) custom premiums to show as toggles
  const manualPremiums = customPremiums.filter((p) => !p.autoApply);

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

          <ScrollView contentContainerStyle={styles.gridWrap} showsVerticalScrollIndicator={false}>
            <View style={styles.grid}>
              {dutyCodes.slice(0, 25).map((code) => {
                const active = code.id === currentDutyId;
                return (
                  <Pressable
                    key={code.id}
                    onPress={() => onSelect(code.id, extras)}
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
              {/* Filler cells to keep 5x5 grid */}
              {Array.from({ length: Math.max(0, 25 - dutyCodes.length) }).map((_, i) => (
                <View key={`f-${i}`} style={[styles.cell, { backgroundColor: theme.bgTertiary, opacity: 0.35 }]} />
              ))}
            </View>

            {manualPremiums.length > 0 && (
              <>
                <Text style={[styles.section, { color: theme.textTertiary }]}>
                  Extra premiums for this shift
                </Text>
                <View style={styles.premRow}>
                  {manualPremiums.map((cp) => {
                    const on = extras.includes(cp.id);
                    return (
                      <Pressable
                        key={cp.id}
                        onPress={() => toggleExtra(cp.id)}
                        style={[
                          styles.premChip,
                          {
                            backgroundColor: on ? cp.color : theme.bgTertiary,
                            borderColor: on ? cp.color : theme.border,
                          },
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
                <Text style={[styles.hint, { color: theme.textTertiary }]}>
                  Tap a duty above to plot it with the selected premiums.
                </Text>
              </>
            )}

            <Pressable onPress={onClear} style={[styles.clearBtn, { borderColor: theme.borderStrong }]} testID="duty-selector-clear">
              <Ionicons name="trash-outline" size={16} color={theme.error} />
              <Text style={[styles.clearText, { color: theme.error }]}>Clear day</Text>
            </Pressable>
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const CELL = 60;
const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: "flex-end" },
  sheet: {
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingBottom: spacing.xl,
    maxHeight: "90%",
  },
  handle: { alignSelf: "center", width: 36, height: 4, borderRadius: 2, backgroundColor: "#666", marginTop: spacing.sm, marginBottom: spacing.sm },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: spacing.lg, paddingBottom: spacing.sm },
  title: { fontSize: 16, fontWeight: "700" },
  gridWrap: { paddingHorizontal: spacing.lg, paddingTop: spacing.sm },
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", gap: spacing.sm, marginBottom: spacing.md },
  cell: {
    width: CELL,
    height: CELL,
    borderRadius: radius.sm,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
  },
  cellText: { fontSize: 14, fontWeight: "800", letterSpacing: 0.5 },
  section: { fontSize: 11, fontWeight: "700", letterSpacing: 0.7, textTransform: "uppercase", marginTop: spacing.md, marginBottom: spacing.sm },
  premRow: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  premChip: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: spacing.md, paddingVertical: 8, borderRadius: radius.pill, borderWidth: 1 },
  premText: { fontSize: 13, fontWeight: "700" },
  premMeta: { fontSize: 11, fontWeight: "500" },
  hint: { fontSize: 11, marginTop: spacing.sm, fontStyle: "italic" },
  clearBtn: {
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radius.pill,
    borderWidth: 1,
    marginTop: spacing.lg,
  },
  clearText: { fontSize: 13, fontWeight: "600" },
});
