import React, { useState } from "react";
import { View, Text, StyleSheet, FlatList, Pressable, Modal, TextInput, KeyboardAvoidingView, Platform, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import { useTheme, spacing, radius } from "@/src/theme";
import { useAppStore, actions } from "@/src/store/app-store";
import { Bill } from "@/src/types";
import { formatCurrency } from "@/src/utils/payroll";

export default function BillsScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const bills = useAppStore((s) => s.bills);

  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<Bill | null>(null);

  const total = bills.reduce((s, b) => s + b.amount, 0);

  function openNew() {
    setEditing(null);
    setEditorOpen(true);
  }

  function openEdit(b: Bill) {
    setEditing(b);
    setEditorOpen(true);
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.bg, paddingTop: insets.top }]}>
      <View style={styles.header}>
        <View>
          <Text style={[styles.title, { color: theme.text }]} testID="bills-title">Bills</Text>
          <Text style={[styles.sub, { color: theme.textTertiary }]}>
            {bills.length} bills · {formatCurrency(total)}/mo total
          </Text>
        </View>
        <Pressable onPress={openNew} style={[styles.addBtn, { backgroundColor: theme.bgInverse }]} testID="bill-add">
          <Ionicons name="add" size={20} color={theme.textInverse} />
        </Pressable>
      </View>

      <FlatList
        data={bills.slice().sort((a, b) => a.dueDay - b.dueDay)}
        keyExtractor={(b) => b.id}
        contentContainerStyle={{ padding: spacing.lg, paddingBottom: 120 }}
        ItemSeparatorComponent={() => <View style={{ height: spacing.sm }} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="receipt-outline" size={36} color={theme.textTertiary} />
            <Text style={[styles.emptyText, { color: theme.textTertiary }]}>No bills yet</Text>
            <Text style={[styles.emptySub, { color: theme.textTertiary }]}>Tap + to add a bill or recurring expense</Text>
            <Text style={[styles.emptyNote, { color: theme.textTertiary }]}>Bills are tracked here only — they do not affect your Net Pay.</Text>
          </View>
        }
        renderItem={({ item }) => (
          <Pressable
            style={[styles.item, { backgroundColor: theme.bgSecondary, borderColor: theme.border }]}
            onPress={() => openEdit(item)}
            testID={`bill-row-${item.id}`}
          >
            <View style={[styles.dueBadge, { backgroundColor: theme.bgTertiary }]}>
              <Text style={[styles.dueDayNum, { color: theme.text }]}>{item.dueDay}</Text>
              <Text style={[styles.dueDayLbl, { color: theme.textTertiary }]}>day</Text>
            </View>
            <View style={styles.itemBody}>
              <Text style={[styles.itemName, { color: theme.text }]}>{item.name}</Text>
              {item.category ? <Text style={[styles.itemCat, { color: theme.textTertiary }]}>{item.category}</Text> : null}
            </View>
            <View style={styles.itemRight}>
              <Text style={[styles.itemAmount, { color: theme.text }]}>{formatCurrency(item.amount)}</Text>
              <Pressable onPress={() => actions.removeBill(item.id)} hitSlop={10} testID={`bill-delete-${item.id}`}>
                <Ionicons name="trash-outline" size={16} color={theme.error} />
              </Pressable>
            </View>
          </Pressable>
        )}
      />

      <BillEditor
        visible={editorOpen}
        bill={editing}
        onSave={(b) => {
          if (editing) actions.updateBill(editing.id, b);
          else actions.addBill({ ...b, id: `b-${Date.now()}`, createdAt: new Date().toISOString() });
          setEditorOpen(false);
        }}
        onClose={() => setEditorOpen(false)}
      />
    </View>
  );
}

function BillEditor({ visible, bill, onSave, onClose }: { visible: boolean; bill: Bill | null; onSave: (b: Omit<Bill, "id" | "createdAt"> & { id?: string }) => void; onClose: () => void }) {
  const theme = useTheme();
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [dueDay, setDueDay] = useState("1");
  const [category, setCategory] = useState("");
  const [notes, setNotes] = useState("");

  React.useEffect(() => {
    if (visible) {
      setName(bill?.name ?? "");
      setAmount(bill ? `${bill.amount}` : "");
      setDueDay(bill ? `${bill.dueDay}` : "1");
      setCategory(bill?.category ?? "");
      setNotes(bill?.notes ?? "");
    }
  }, [visible, bill]);

  function handleSave() {
    if (!name.trim()) return;
    onSave({
      name: name.trim(),
      amount: parseFloat(amount) || 0,
      dueDay: Math.min(31, Math.max(1, parseInt(dueDay, 10) || 1)),
      category: category.trim(),
      notes: notes.trim(),
    });
  }

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
        <Pressable style={[bsStyles.backdrop, { backgroundColor: theme.overlay }]} onPress={onClose}>
          <Pressable style={[bsStyles.sheet, { backgroundColor: theme.bgSecondary }]} onPress={(e) => e.stopPropagation()}>
            <View style={bsStyles.handle} />
            <View style={bsStyles.header}>
              <Text style={[bsStyles.title, { color: theme.text }]}>{bill ? "Edit Bill" : "New Bill"}</Text>
              <Pressable onPress={onClose} hitSlop={12} testID="bill-editor-close">
                <Ionicons name="close" size={22} color={theme.textSecondary} />
              </Pressable>
            </View>

            <ScrollView contentContainerStyle={bsStyles.body}>
              <Lbl t={theme}>Bill name</Lbl>
              <TextInput value={name} onChangeText={setName} placeholder="e.g. Rent, Phone, Subscription" placeholderTextColor={theme.textTertiary} style={[bsStyles.input, { color: theme.text, backgroundColor: theme.bgTertiary, borderColor: theme.border }]} testID="bill-name-input" autoFocus />

              <View style={bsStyles.row2}>
                <View style={{ flex: 1 }}>
                  <Lbl t={theme}>Amount ($)</Lbl>
                  <TextInput value={amount} onChangeText={setAmount} keyboardType="decimal-pad" placeholder="0.00" placeholderTextColor={theme.textTertiary} style={[bsStyles.input, { color: theme.text, backgroundColor: theme.bgTertiary, borderColor: theme.border }]} testID="bill-amount-input" />
                </View>
                <View style={{ width: 110 }}>
                  <Lbl t={theme}>Due day</Lbl>
                  <TextInput value={dueDay} onChangeText={setDueDay} keyboardType="number-pad" placeholder="1-31" placeholderTextColor={theme.textTertiary} style={[bsStyles.input, { color: theme.text, backgroundColor: theme.bgTertiary, borderColor: theme.border }]} testID="bill-day-input" />
                </View>
              </View>

              <Lbl t={theme}>Category (optional)</Lbl>
              <TextInput value={category} onChangeText={setCategory} placeholder="Housing, Utilities…" placeholderTextColor={theme.textTertiary} style={[bsStyles.input, { color: theme.text, backgroundColor: theme.bgTertiary, borderColor: theme.border }]} testID="bill-category-input" />

              <Lbl t={theme}>Notes (optional)</Lbl>
              <TextInput value={notes} onChangeText={setNotes} placeholder="" placeholderTextColor={theme.textTertiary} multiline numberOfLines={3} style={[bsStyles.input, { color: theme.text, backgroundColor: theme.bgTertiary, borderColor: theme.border, minHeight: 70, textAlignVertical: "top" }]} testID="bill-notes-input" />

              <Pressable onPress={handleSave} style={[bsStyles.saveBtn, { backgroundColor: theme.brand, opacity: name.trim() ? 1 : 0.5 }]} disabled={!name.trim()} testID="bill-save">
                <Text style={bsStyles.saveText}>{bill ? "Save changes" : "Add bill"}</Text>
              </Pressable>
            </ScrollView>
          </Pressable>
        </Pressable>
      </KeyboardAvoidingView>
    </Modal>
  );
}

function Lbl({ children, t }: { children: React.ReactNode; t: ReturnType<typeof useTheme> }) {
  return <Text style={[bsStyles.label, { color: t.textTertiary }]}>{children}</Text>;
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.sm },
  title: { fontSize: 28, fontWeight: "800", letterSpacing: -0.5 },
  sub: { fontSize: 12, marginTop: 2 },
  addBtn: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  empty: { alignItems: "center", paddingTop: 80, gap: 6, paddingHorizontal: spacing.xl },
  emptyText: { fontSize: 16, fontWeight: "600" },
  emptySub: { fontSize: 13 },
  emptyNote: { fontSize: 11, marginTop: 12, textAlign: "center", fontStyle: "italic" },
  item: { flexDirection: "row", alignItems: "center", borderRadius: radius.md, borderWidth: StyleSheet.hairlineWidth, padding: spacing.md, gap: spacing.md },
  dueBadge: { width: 48, height: 48, borderRadius: 8, alignItems: "center", justifyContent: "center" },
  dueDayNum: { fontSize: 18, fontWeight: "800" },
  dueDayLbl: { fontSize: 9, textTransform: "uppercase", letterSpacing: 0.5 },
  itemBody: { flex: 1 },
  itemName: { fontSize: 15, fontWeight: "600" },
  itemCat: { fontSize: 12, marginTop: 1 },
  itemRight: { alignItems: "flex-end", gap: 6 },
  itemAmount: { fontSize: 16, fontWeight: "700" },
});

const bsStyles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: "flex-end" },
  sheet: { borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg, paddingBottom: spacing.xl, maxHeight: "85%" },
  handle: { alignSelf: "center", width: 36, height: 4, borderRadius: 2, backgroundColor: "#666", marginTop: spacing.sm, marginBottom: spacing.sm },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: spacing.lg, paddingBottom: spacing.md },
  title: { fontSize: 18, fontWeight: "700" },
  body: { paddingHorizontal: spacing.lg, paddingBottom: spacing.lg },
  label: { fontSize: 11, fontWeight: "700", letterSpacing: 0.5, marginTop: spacing.md, marginBottom: spacing.xs, textTransform: "uppercase" },
  input: { borderWidth: 1, borderRadius: radius.md, paddingHorizontal: spacing.md, paddingVertical: spacing.md, fontSize: 16 },
  row2: { flexDirection: "row", gap: spacing.md },
  saveBtn: { marginTop: spacing.xl, paddingVertical: spacing.md, borderRadius: radius.md, alignItems: "center" },
  saveText: { color: "#FFFFFF", fontWeight: "700", fontSize: 15 },
});
