import React, { useState } from "react";
import { View, Text, StyleSheet, FlatList, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import { useTheme, spacing, radius } from "@/src/theme";
import { useAppStore, actions } from "@/src/store/app-store";
import { ReminderAddModal } from "@/src/components/ReminderAddModal";
import { Reminder } from "@/src/types";

function todayISO(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export default function RemindersScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const reminders = useAppStore((s) => s.reminders);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<Reminder | null>(null);

  function openNew() {
    setEditing(null);
    setEditorOpen(true);
  }

  function openEdit(r: Reminder) {
    setEditing(r);
    setEditorOpen(true);
  }

  function handleSave(r: Reminder) {
    if (editing) actions.updateReminder(editing.id, r);
    else actions.addReminder(r);
    setEditorOpen(false);
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.bg, paddingTop: insets.top }]}>
      <View style={styles.header}>
        <View>
          <Text style={[styles.title, { color: theme.text }]} testID="reminders-title">Reminders</Text>
          <Text style={[styles.sub, { color: theme.textTertiary }]}>{reminders.length} active</Text>
        </View>
        <Pressable onPress={openNew} style={[styles.addBtn, { backgroundColor: theme.bgInverse }]} testID="add-reminder">
          <Ionicons name="add" size={20} color={theme.textInverse} />
        </Pressable>
      </View>

      <FlatList
        data={reminders}
        keyExtractor={(r) => r.id}
        contentContainerStyle={{ padding: spacing.lg, paddingBottom: 120 }}
        ItemSeparatorComponent={() => <View style={{ height: spacing.sm }} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="notifications-outline" size={36} color={theme.textTertiary} />
            <Text style={[styles.emptyText, { color: theme.textTertiary }]}>No reminders yet</Text>
            <Text style={[styles.emptySub, { color: theme.textTertiary }]}>Tap + to create one</Text>
          </View>
        }
        renderItem={({ item }) => (
          <Pressable
            style={[styles.item, { backgroundColor: theme.bgSecondary, borderColor: theme.border }]}
            onPress={() => openEdit(item)}
            testID={`reminder-row-${item.id}`}
          >
            <View style={[styles.tab, { backgroundColor: item.color }]} />
            <View style={styles.itemBody}>
              <Text style={[styles.itemTitle, { color: theme.text }]}>{item.title}</Text>
              <Text style={[styles.itemMeta, { color: theme.textTertiary }]}>
                {item.date} · {item.recurrence === "once" ? "One time" : item.recurrence}
              </Text>
            </View>
            <Pressable onPress={() => openEdit(item)} hitSlop={10} style={styles.actionBtn} testID={`reminder-edit-${item.id}`}>
              <Ionicons name="pencil-outline" size={16} color={theme.textSecondary} />
            </Pressable>
            <Pressable onPress={() => actions.removeReminder(item.id)} hitSlop={10} style={styles.actionBtn} testID={`reminder-delete-${item.id}`}>
              <Ionicons name="trash-outline" size={16} color={theme.error} />
            </Pressable>
          </Pressable>
        )}
      />

      <ReminderAddModal
        visible={editorOpen}
        defaultDate={todayISO()}
        existing={editing}
        onSave={handleSave}
        onClose={() => setEditorOpen(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.sm },
  title: { fontSize: 28, fontWeight: "800", letterSpacing: -0.5 },
  sub: { fontSize: 12, marginTop: 2 },
  addBtn: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  empty: { alignItems: "center", paddingTop: 80, gap: 6 },
  emptyText: { fontSize: 16, fontWeight: "600" },
  emptySub: { fontSize: 13 },
  item: { flexDirection: "row", alignItems: "center", borderRadius: radius.md, borderWidth: StyleSheet.hairlineWidth, overflow: "hidden" },
  tab: { width: 5, alignSelf: "stretch" },
  itemBody: { flex: 1, padding: spacing.md },
  itemTitle: { fontSize: 15, fontWeight: "600" },
  itemMeta: { fontSize: 12, marginTop: 2 },
  actionBtn: { padding: spacing.md },
});
