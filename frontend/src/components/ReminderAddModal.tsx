import React, { useState, useEffect } from "react";
import { Modal, View, Text, StyleSheet, Pressable, TextInput, ScrollView, KeyboardAvoidingView, Platform } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { useTheme, spacing, radius } from "@/src/theme";
import { Reminder, RecurrenceType } from "@/src/types";
import { REMINDER_COLORS } from "@/src/data/defaults";

interface Props {
  visible: boolean;
  defaultDate: string;
  existing?: Reminder | null;
  onSave: (r: Reminder) => void;
  onClose: () => void;
}

const RECUR: { value: RecurrenceType; label: string }[] = [
  { value: "once", label: "One time" },
  { value: "daily", label: "Daily" },
  { value: "weekly", label: "Weekly" },
  { value: "biweekly", label: "Biweekly" },
  { value: "monthly", label: "Monthly" },
];

export function ReminderAddModal({ visible, defaultDate, existing, onSave, onClose }: Props) {
  const theme = useTheme();
  const [title, setTitle] = useState("");
  const [color, setColor] = useState(REMINDER_COLORS[0]);
  const [recurrence, setRecurrence] = useState<RecurrenceType>("once");
  const [date, setDate] = useState(defaultDate);

  useEffect(() => {
    if (visible) {
      if (existing) {
        setTitle(existing.title);
        setColor(existing.color);
        setRecurrence(existing.recurrence);
        setDate(existing.date);
      } else {
        setTitle("");
        setColor(REMINDER_COLORS[0]);
        setRecurrence("once");
        setDate(defaultDate);
      }
    }
  }, [visible, defaultDate, existing]);

  function handleSave() {
    if (!title.trim()) return;
    // Lenient date parse — accept YYYY-M-D or YYYY-MM-D etc.
    const m = date.trim().match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
    let normalizedDate = date.trim();
    if (m) {
      const yyyy = m[1];
      const mm = m[2].padStart(2, "0");
      const dd = m[3].padStart(2, "0");
      normalizedDate = `${yyyy}-${mm}-${dd}`;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(normalizedDate)) return;
    onSave({
      id: existing?.id ?? `r-${Date.now()}`,
      title: title.trim(),
      color,
      recurrence,
      date: normalizedDate,
      pinned: existing?.pinned ?? false,
      createdAt: existing?.createdAt ?? new Date().toISOString(),
    });
  }

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
        <Pressable style={[styles.backdrop, { backgroundColor: theme.overlay }]} onPress={onClose}>
          <Pressable style={[styles.sheet, { backgroundColor: theme.bgSecondary, borderColor: theme.border }]} onPress={(e) => e.stopPropagation()}>
            <View style={styles.handle} />
            <View style={styles.header}>
              <Text style={[styles.title, { color: theme.text }]}>{existing ? "Edit Reminder" : "Add Reminder"}</Text>
              <Pressable onPress={onClose} hitSlop={12} testID="reminder-close">
                <Ionicons name="close" size={22} color={theme.textSecondary} />
              </Pressable>
            </View>

            <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              <Text style={[styles.label, { color: theme.textTertiary }]}>Title</Text>
              <TextInput
                value={title}
                onChangeText={setTitle}
                placeholder="e.g. TIMESHEET due"
                placeholderTextColor={theme.textTertiary}
                style={[styles.input, { color: theme.text, backgroundColor: theme.bgTertiary, borderColor: theme.border }]}
                testID="reminder-title-input"
                autoFocus
              />

              <Text style={[styles.label, { color: theme.textTertiary }]}>Date</Text>
              <TextInput
                value={date}
                onChangeText={setDate}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={theme.textTertiary}
                style={[styles.input, { color: theme.text, backgroundColor: theme.bgTertiary, borderColor: theme.border }]}
                testID="reminder-date-input"
              />

              <Text style={[styles.label, { color: theme.textTertiary }]}>Color</Text>
              <View style={styles.colorRow}>
                {REMINDER_COLORS.map((c) => (
                  <Pressable
                    key={c}
                    onPress={() => setColor(c)}
                    style={[styles.swatch, { backgroundColor: c, borderColor: c === color ? "#FFFFFF" : "transparent" }]}
                    testID={`reminder-color-${c}`}
                  />
                ))}
              </View>

              <Text style={[styles.label, { color: theme.textTertiary }]}>Recurrence</Text>
              <View style={styles.recurRow}>
                {RECUR.map((r) => {
                  const active = r.value === recurrence;
                  return (
                    <Pressable
                      key={r.value}
                      onPress={() => setRecurrence(r.value)}
                      style={[
                        styles.chip,
                        {
                          backgroundColor: active ? theme.text : theme.bgTertiary,
                          borderColor: theme.border,
                        },
                      ]}
                      testID={`reminder-recur-${r.value}`}
                    >
                      <Text style={[styles.chipText, { color: active ? theme.bg : theme.textSecondary }]}>{r.label}</Text>
                    </Pressable>
                  );
                })}
              </View>

              <Pressable
                onPress={handleSave}
                style={[styles.saveBtn, { backgroundColor: theme.brand, opacity: title.trim() ? 1 : 0.5 }]}
                disabled={!title.trim()}
                testID="reminder-save"
              >
                <Text style={styles.saveText}>{existing ? "Save changes" : "Save reminder"}</Text>
              </Pressable>
            </ScrollView>
          </Pressable>
        </Pressable>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: "flex-end" },
  sheet: { borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg, paddingBottom: spacing.xl, maxHeight: "85%" },
  handle: { alignSelf: "center", width: 36, height: 4, borderRadius: 2, backgroundColor: "#666", marginTop: spacing.sm, marginBottom: spacing.sm },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: spacing.lg, paddingBottom: spacing.md },
  title: { fontSize: 18, fontWeight: "700" },
  body: { paddingHorizontal: spacing.lg, paddingBottom: spacing.lg },
  label: { fontSize: 11, fontWeight: "700", textTransform: "uppercase", letterSpacing: 0.5, marginTop: spacing.md, marginBottom: spacing.xs },
  input: { borderWidth: 1, borderRadius: radius.md, paddingHorizontal: spacing.md, paddingVertical: spacing.md, fontSize: 16 },
  colorRow: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  swatch: { width: 34, height: 34, borderRadius: 17, borderWidth: 2 },
  recurRow: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  chip: { paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: radius.pill, borderWidth: 1 },
  chipText: { fontSize: 13, fontWeight: "600" },
  saveBtn: { marginTop: spacing.xl, paddingVertical: spacing.md, borderRadius: radius.md, alignItems: "center" },
  saveText: { color: "#FFFFFF", fontWeight: "700", fontSize: 15 },
});
