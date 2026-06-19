import React, { useMemo, useState } from "react";
import { View, Text, StyleSheet, FlatList, Pressable, Modal, TextInput, KeyboardAvoidingView, Platform, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import { useTheme, spacing, radius } from "@/src/theme";
import { useAppStore, actions } from "@/src/store/app-store";
import { Bill, RecurrenceType } from "@/src/types";
import { formatCurrency } from "@/src/utils/payroll";
import { NumericInput } from "@/src/components/NumericInput";

const REC: { v: RecurrenceType; l: string }[] = [
  { v: "once", l: "One-time" },
  { v: "weekly", l: "Weekly" },
  { v: "biweekly", l: "Biweekly" },
  { v: "monthly", l: "Monthly" },
  { v: "quarterly", l: "Quarterly" },
  { v: "semiannual", l: "Semi-annual" },
  { v: "annual", l: "Annual" },
];

export default function BillsScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const bills = useAppStore((s) => s.bills);

  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<Bill | null>(null);

  const sorted = useMemo(() => {
    // Unpaid first, then by due day; paid go to the bottom
    return [...bills].sort((a, b) => {
      if (a.paid !== b.paid) return a.paid ? 1 : -1;
      return a.dueDay - b.dueDay;
    });
  }, [bills]);

  const unpaidTotal = bills.filter((b) => !b.paid).reduce((s, b) => s + b.amount, 0);
  const paidTotal = bills.filter((b) => b.paid).reduce((s, b) => s + b.amount, 0);

  function openNew() { setEditing(null); setEditorOpen(true); }
  function openEdit(b: Bill) { setEditing(b); setEditorOpen(true); }

  return (
    <View style={[styles.container, { backgroundColor: theme.bg, paddingTop: insets.top }]}>
      <View style={styles.header}>
        <View>
          <Text style={[styles.title, { color: theme.text }]} testID="bills-title">Bills</Text>
          <Text style={[styles.sub, { color: theme.textTertiary }]}>
            Unpaid {formatCurrency(unpaidTotal)} · Paid {formatCurrency(paidTotal)}
          </Text>
        </View>
        <Pressable onPress={openNew} style={[styles.addBtn, { backgroundColor: theme.bgInverse }]} testID="bill-add">
          <Ionicons name="add" size={20} color={theme.textInverse} />
        </Pressable>
      </View>

      <FlatList
        data={sorted}
        keyExtractor={(b) => b.id}
        contentContainerStyle={{ padding: spacing.lg, paddingBottom: 120 }}
        ItemSeparatorComponent={() => <View style={{ height: spacing.sm }} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="receipt-outline" size={36} color={theme.textTertiary} />
            <Text style={[styles.emptyText, { color: theme.textTertiary }]}>No bills yet</Text>
            <Text style={[styles.emptySub, { color: theme.textTertiary }]}>Bills are list-only — they do not affect Net Pay.</Text>
          </View>
        }
        renderItem={({ item }) => (
          <Pressable
            style={[styles.item, { backgroundColor: theme.bgSecondary, borderColor: theme.border, opacity: item.paid ? 0.6 : 1 }]}
            onPress={() => openEdit(item)}
            testID={`bill-row-${item.id}`}
          >
            <Pressable
              onPress={() => actions.updateBill(item.id, { paid: !item.paid })}
              hitSlop={8}
              style={[styles.payCheck, { borderColor: item.paid ? theme.success : theme.borderStrong, backgroundColor: item.paid ? theme.success : "transparent" }]}
              testID={`bill-paid-${item.id}`}
            >
              {item.paid && <Ionicons name="checkmark" size={14} color="#FFFFFF" />}
            </Pressable>
            <View style={[styles.dueBadge, { backgroundColor: theme.bgTertiary }]}>
              <Text style={[styles.dueDayNum, { color: theme.text }]}>{item.dueDay}</Text>
              <Text style={[styles.dueDayLbl, { color: theme.textTertiary }]}>day</Text>
            </View>
            <View style={styles.itemBody}>
              <Text style={[styles.itemName, { color: theme.text, textDecorationLine: item.paid ? "line-through" : "none" }]}>{item.name}</Text>
              <View style={styles.metaRow}>
                {item.category ? <Text style={[styles.itemCat, { color: theme.textTertiary }]}>{item.category}</Text> : null}
                <Text style={[styles.itemRec, { color: theme.brand }]}>· {item.recurrence === "once" ? "once" : item.recurrence}</Text>
              </View>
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
          else actions.addBill({ ...b, id: `b-${Date.now()}`, createdAt: new Date().toISOString() } as Bill);
          setEditorOpen(false);
        }}
        onClose={() => setEditorOpen(false)}
      />
    </View>
  );
}

function BillEditor({ visible, bill, onSave, onClose }: { visible: boolean; bill: Bill | null; onSave: (b: Omit<Bill, "id" | "createdAt">) => void; onClose: () => void }) {
  const theme = useTheme();
  const [name, setName] = useState("");
  const [amount, setAmount] = useState(0);
  const [dueDay, setDueDay] = useState("1");
  const [category, setCategory] = useState("");
  const [notes, setNotes] = useState("");
  const [paid, setPaid] = useState(false);
  const [recurrence, setRecurrence] = useState<RecurrenceType>("monthly");

  React.useEffect(() => {
    if (visible) {
      setName(bill?.name ?? "");
      setAmount(bill?.amount ?? 0);
      setDueDay(bill ? `${bill.dueDay}` : "1");
      setCategory(bill?.category ?? "");
      setNotes(bill?.notes ?? "");
      setPaid(bill?.paid ?? false);
      setRecurrence(bill?.recurrence ?? "monthly");
    }
  }, [visible, bill]);

  function handleSave() {
    if (!name.trim()) return;
    onSave({
      name: name.trim(),
      amount,
      dueDay: Math.min(31, Math.max(1, parseInt(dueDay, 10) || 1)),
      category: category.trim(),
      notes: notes.trim(),
      paid,
      recurrence,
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

            <ScrollView contentContainerStyle={bsStyles.body} keyboardShouldPersistTaps="handled">
              <Lbl t={theme}>Bill name</Lbl>
              <TextInput value={name} onChangeText={setName} placeholder="e.g. Rent" placeholderTextColor={theme.textTertiary} style={[bsStyles.input, { color: theme.text, backgroundColor: theme.bgTertiary, borderColor: theme.border }]} testID="bill-name-input" autoFocus />

              <View style={bsStyles.row2}>
                <View style={{ flex: 1 }}>
                  <Lbl t={theme}>Amount ($)</Lbl>
                  <NumericInput value={amount} onChangeNumber={setAmount} style={[bsStyles.input, { color: theme.text, backgroundColor: theme.bgTertiary, borderColor: theme.border }]} placeholder="0.00" placeholderTextColor={theme.textTertiary} testID="bill-amount-input" />
                </View>
                <View style={{ width: 110 }}>
                  <Lbl t={theme}>Due day</Lbl>
                  <TextInput value={dueDay} onChangeText={setDueDay} keyboardType="number-pad" style={[bsStyles.input, { color: theme.text, backgroundColor: theme.bgTertiary, borderColor: theme.border }]} testID="bill-day-input" />
                </View>
              </View>

              <Lbl t={theme}>Recurrence</Lbl>
              <View style={bsStyles.chipRow}>
                {REC.map((r) => {
                  const on = r.v === recurrence;
                  return (
                    <Pressable
                      key={r.v}
                      onPress={() => setRecurrence(r.v)}
                      style={[bsStyles.chip, { backgroundColor: on ? theme.text : theme.bgTertiary, borderColor: theme.border }]}
                      testID={`bill-rec-${r.v}`}
                    >
                      <Text style={{ color: on ? theme.bg : theme.text, fontWeight: "600", fontSize: 13 }}>{r.l}</Text>
                    </Pressable>
                  );
                })}
              </View>

              <Pressable onPress={() => setPaid(!paid)} style={[bsStyles.paidBtn, { borderColor: paid ? theme.success : theme.borderStrong, backgroundColor: paid ? theme.success + "20" : "transparent" }]} testID="bill-paid-toggle">
                <Ionicons name={paid ? "checkmark-circle" : "ellipse-outline"} size={18} color={paid ? theme.success : theme.textSecondary} />
                <Text style={[bsStyles.paidText, { color: paid ? theme.success : theme.text }]}>{paid ? "Paid" : "Mark as paid"}</Text>
              </Pressable>

              <Lbl t={theme}>Category (optional)</Lbl>
              <TextInput value={category} onChangeText={setCategory} placeholder="Housing, Utilities…" placeholderTextColor={theme.textTertiary} style={[bsStyles.input, { color: theme.text, backgroundColor: theme.bgTertiary, borderColor: theme.border }]} testID="bill-category-input" />

              <Lbl t={theme}>Notes (optional)</Lbl>
              <TextInput value={notes} onChangeText={setNotes} placeholderTextColor={theme.textTertiary} multiline numberOfLines={3} style={[bsStyles.input, { color: theme.text, backgroundColor: theme.bgTertiary, borderColor: theme.border, minHeight: 70, textAlignVertical: "top" }]} testID="bill-notes-input" />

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
  emptySub: { fontSize: 11, marginTop: 8, textAlign: "center", fontStyle: "italic" },
  item: { flexDirection: "row", alignItems: "center", borderRadius: radius.md, borderWidth: StyleSheet.hairlineWidth, padding: spacing.md, gap: spacing.sm },
  payCheck: { width: 26, height: 26, borderRadius: 13, borderWidth: 2, alignItems: "center", justifyContent: "center" },
  dueBadge: { width: 44, height: 44, borderRadius: 8, alignItems: "center", justifyContent: "center" },
  dueDayNum: { fontSize: 18, fontWeight: "800" },
  dueDayLbl: { fontSize: 9, textTransform: "uppercase", letterSpacing: 0.5 },
  itemBody: { flex: 1 },
  itemName: { fontSize: 15, fontWeight: "600" },
  metaRow: { flexDirection: "row", gap: 4, marginTop: 2 },
  itemCat: { fontSize: 11 },
  itemRec: { fontSize: 11, fontWeight: "600" },
  itemRight: { alignItems: "flex-end", gap: 6 },
  itemAmount: { fontSize: 16, fontWeight: "700" },
});

const bsStyles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: "flex-end" },
  sheet: { borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg, paddingBottom: spacing.xl, maxHeight: "92%" },
  handle: { alignSelf: "center", width: 36, height: 4, borderRadius: 2, backgroundColor: "#666", marginTop: spacing.sm, marginBottom: spacing.sm },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: spacing.lg, paddingBottom: spacing.md },
  title: { fontSize: 18, fontWeight: "700" },
  body: { paddingHorizontal: spacing.lg, paddingBottom: spacing.lg },
  label: { fontSize: 11, fontWeight: "700", letterSpacing: 0.5, marginTop: spacing.md, marginBottom: spacing.xs, textTransform: "uppercase" },
  input: { borderWidth: 1, borderRadius: radius.md, paddingHorizontal: spacing.md, paddingVertical: spacing.md, fontSize: 16 },
  row2: { flexDirection: "row", gap: spacing.md },
  chipRow: { flexDirection: "row", gap: 6, flexWrap: "wrap" },
  chip: { paddingHorizontal: spacing.md, paddingVertical: 8, borderRadius: radius.pill, borderWidth: 1 },
  paidBtn: { flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: spacing.md, paddingVertical: spacing.md, borderRadius: radius.md, borderWidth: 1, marginTop: spacing.md },
  paidText: { fontSize: 14, fontWeight: "700" },
  saveBtn: { marginTop: spacing.xl, paddingVertical: spacing.md, borderRadius: radius.md, alignItems: "center" },
  saveText: { color: "#FFFFFF", fontWeight: "700", fontSize: 15 },
});
