import React from "react";
import { Modal, View, Text, StyleSheet, Pressable, ScrollView } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { useTheme, spacing, radius } from "@/src/theme";
import { DutyCode } from "@/src/types";

interface Props {
  visible: boolean;
  date: string | null;
  dutyCodes: DutyCode[];
  currentDutyId?: string;
  onSelect: (codeId: string) => void;
  onClear: () => void;
  onClose: () => void;
}

export function DutySelector({ visible, date, dutyCodes, currentDutyId, onSelect, onClear, onClose }: Props) {
  const theme = useTheme();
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
                    onPress={() => onSelect(code.id)}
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
  },
  handle: { alignSelf: "center", width: 36, height: 4, borderRadius: 2, backgroundColor: "#666", marginTop: spacing.sm, marginBottom: spacing.sm },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: spacing.lg, paddingBottom: spacing.sm },
  title: { fontSize: 16, fontWeight: "700" },
  gridWrap: { paddingHorizontal: spacing.lg, paddingTop: spacing.sm },
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", gap: spacing.sm, marginBottom: spacing.lg },
  cell: {
    width: CELL,
    height: CELL,
    borderRadius: radius.sm,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
  },
  cellText: { fontSize: 14, fontWeight: "800", letterSpacing: 0.5 },
  clearBtn: {
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radius.pill,
    borderWidth: 1,
    marginTop: spacing.sm,
  },
  clearText: { fontSize: 13, fontWeight: "600" },
});
