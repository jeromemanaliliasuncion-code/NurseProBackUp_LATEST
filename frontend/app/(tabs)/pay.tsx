import React, { useMemo, useState } from "react";
import { View, Text, StyleSheet, ScrollView, Pressable, TextInput } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { GestureDetector, Gesture } from "react-native-gesture-handler";
import { runOnJS } from "react-native-reanimated";

import { useTheme, spacing, radius } from "@/src/theme";
import { useAppStore, actions } from "@/src/store/app-store";
import { calculatePay, formatCurrency, formatHours } from "@/src/utils/payroll";
import { getPayPeriod, periodLabel, toISODate, addDays } from "@/src/utils/dates";
import { ProfileHeader } from "@/src/components/ProfileHeader";
import { NumericInput } from "@/src/components/NumericInput";

export default function PayScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const settings = useAppStore((s) => s.settings);
  const dutyCodes = useAppStore((s) => s.dutyCodes);
  const entries = useAppStore((s) => s.entries);
  const holidays = useAppStore((s) => s.holidayTemplates);

  const [offset, setOffset] = useState(0);

  const period = useMemo(() => {
    const baseDate = addDays(new Date(), offset * 14);
    return getPayPeriod(baseDate, settings.employer.payPeriodStart, settings.employer.payFrequency);
  }, [offset, settings.employer.payPeriodStart, settings.employer.payFrequency]);

  const startKey = toISODate(period.start);
  const endKey = toISODate(period.end);

  const breakdown = useMemo(
    () => calculatePay(startKey, endKey, entries, dutyCodes, holidays, settings),
    [startKey, endKey, entries, dutyCodes, holidays, settings],
  );

  const diffs = settings.differentials;

  function changeOffset(delta: number) {
    setOffset((o) => o + delta);
  }
  const swipe = Gesture.Pan()
    .activeOffsetX([-30, 30])
    .failOffsetY([-25, 25])
    .onEnd((e) => {
      "worklet";
      if (e.translationX > 50) runOnJS(changeOffset)(-1);
      else if (e.translationX < -50) runOnJS(changeOffset)(1);
    });

  return (
    <View style={[styles.container, { backgroundColor: theme.bg, paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.text }]} testID="pay-title">Pay</Text>
      </View>

      <ProfileHeader />

      <GestureDetector gesture={swipe}>
        <View style={styles.periodNav}>
        <Pressable onPress={() => setOffset(offset - 1)} style={[styles.navBtn, { backgroundColor: theme.bgSecondary }]} testID="pay-prev">
          <Ionicons name="chevron-back" size={18} color={theme.text} />
        </Pressable>
        <View style={styles.periodMid}>
          <Text style={[styles.periodLabel, { color: theme.textTertiary }]}>Pay Period</Text>
          <Text style={[styles.periodText, { color: theme.text }]} testID="pay-period-label">{periodLabel(period)}</Text>
          <Text style={[styles.payday, { color: theme.brand }]} testID="pay-payday">
            Paid on {addDays(period.end, settings.employer.paydayOffsetDays ?? 0).toLocaleDateString("en-CA", { month: "short", day: "numeric", year: "numeric" })}
          </Text>
        </View>
        <Pressable
          onPress={() => setOffset(0)}
          style={[styles.todayBtn, { backgroundColor: offset === 0 ? theme.brand : theme.bgSecondary }]}
          testID="pay-today"
        >
          <Text style={[styles.todayText, { color: offset === 0 ? "#FFFFFF" : theme.text }]}>Today</Text>
        </Pressable>
        <Pressable onPress={() => setOffset(offset + 1)} style={[styles.navBtn, { backgroundColor: theme.bgSecondary }]} testID="pay-next">
          <Ionicons name="chevron-forward" size={18} color={theme.text} />
        </Pressable>
      </View>
      </GestureDetector>

      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: 100 }} showsVerticalScrollIndicator={false}>
        <View style={[styles.heroCard, { backgroundColor: theme.bgSecondary, borderColor: theme.border }]}>
          <Text style={[styles.heroLabel, { color: theme.textTertiary }]}>Estimated Net Pay</Text>
          <Text style={[styles.heroNet, { color: theme.text }]} testID="pay-net">{formatCurrency(breakdown.net)}</Text>
          <View style={styles.heroRow}>
            <View style={styles.heroItem}>
              <Text style={[styles.heroSmallLbl, { color: theme.textTertiary }]}>Gross</Text>
              <Text style={[styles.heroSmallVal, { color: theme.text }]} testID="pay-gross">{formatCurrency(breakdown.gross)}</Text>
            </View>
            <View style={[styles.heroDivider, { backgroundColor: theme.border }]} />
            <View style={styles.heroItem}>
              <Text style={[styles.heroSmallLbl, { color: theme.textTertiary }]}>Hours</Text>
              <Text style={[styles.heroSmallVal, { color: theme.text }]}>{formatHours(breakdown.hours.total)}</Text>
            </View>
          </View>
        </View>

        <Section title="Earnings" theme={theme}>
          <Row theme={theme} label="Regular Pay" right={formatCurrency(breakdown.earnings.regular)} sub={formatHours(breakdown.hours.regular)} />
          {breakdown.earnings.overtime > 0 && <Row theme={theme} label="Overtime (OT)" right={formatCurrency(breakdown.earnings.overtime)} sub={formatHours(breakdown.hours.overtime)} />}
          {breakdown.earnings.notice > 0 && <Row theme={theme} label="Notice of Change (D94/N94)" right={formatCurrency(breakdown.earnings.notice)} sub={formatHours(breakdown.hours.notice)} />}
          {breakdown.earnings.stat > 0 && <Row theme={theme} label="Stat Holiday Pay" right={formatCurrency(breakdown.earnings.stat)} sub={formatHours(breakdown.hours.stat)} />}
          {breakdown.earnings.superStat > 0 && <Row theme={theme} label="Super Stat Pay" right={formatCurrency(breakdown.earnings.superStat)} sub={formatHours(breakdown.hours.superStat)} />}
        </Section>

        {/* Pay In Lieu — editable, above premiums */}
        {settings.showPayInLieu && (
          <View style={[styles.pilCard, { backgroundColor: theme.bgSecondary, borderColor: theme.border }]}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.pilLbl, { color: theme.textTertiary }]}>PAY IN LIEU · this period</Text>
              <Text style={[styles.pilSub, { color: theme.textTertiary }]}>Variable extra salary</Text>
            </View>
            <Text style={[styles.pilDollar, { color: theme.text }]}>$</Text>
            <NumericInput
              value={breakdown.payInLieu}
              onChangeNumber={(n) => actions.setPayInLieu(startKey, n)}
              style={[styles.pilInput, { color: theme.text, backgroundColor: theme.bgTertiary, borderColor: theme.border }]}
              placeholder="0.00"
              placeholderTextColor={theme.textTertiary}
              testID="pay-in-lieu-input"
            />
          </View>
        )}

        {settings.showBankPayout && (
          <View style={[styles.pilCard, { backgroundColor: theme.bgSecondary, borderColor: theme.border }]}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.pilLbl, { color: theme.textTertiary }]}>BANK PAYOUT · this period</Text>
              <Text style={[styles.pilSub, { color: theme.textTertiary }]}>
                Hours × base rate = {formatCurrency(breakdown.bankPayout)}
              </Text>
            </View>
            <NumericInput
              value={breakdown.bankPayoutHours}
              onChangeNumber={(n) => actions.setBankPayout(startKey, n)}
              style={[styles.pilInput, { color: theme.text, backgroundColor: theme.bgTertiary, borderColor: theme.border }]}
              placeholder="0.00"
              placeholderTextColor={theme.textTertiary}
              testID="bank-payout-input"
            />
            <Text style={[styles.pilDollar, { color: theme.text }]}>h</Text>
          </View>
        )}

        <Section title="Premiums" theme={theme}>
          <Row theme={theme} label={diffs.weekendFull.label} right={formatCurrency(breakdown.earnings.weekend)} sub={breakdown.earnings.weekend > 0 ? formatHours(breakdown.hours.weekendShifts * diffs.weekendFull.hours) : undefined} />
          <Row theme={theme} label={diffs.weekendFridayEvening.label} right={formatCurrency(breakdown.earnings.weekendFriday)} sub={breakdown.earnings.weekendFriday > 0 ? formatHours(breakdown.earnings.weekendFriday / diffs.weekendFridayEvening.rate) : undefined} />
          <Row theme={theme} label={diffs.meal.label} right={formatCurrency(breakdown.earnings.meal)} sub={breakdown.earnings.meal > 0 ? formatHours(breakdown.earnings.meal / settings.employer.baseRate) : undefined} />
          <Row theme={theme} label={diffs.evening.label} right={formatCurrency(breakdown.earnings.evening)} sub={breakdown.earnings.evening > 0 ? formatHours(breakdown.earnings.evening / diffs.evening.rate) : undefined} />
          <Row theme={theme} label={diffs.night.label} right={formatCurrency(breakdown.earnings.night)} sub={breakdown.earnings.night > 0 ? formatHours(breakdown.earnings.night / diffs.night.rate) : undefined} />
          <Row theme={theme} label={diffs.charge.label} right={formatCurrency(breakdown.earnings.charge)} sub={breakdown.earnings.charge > 0 ? formatHours(breakdown.earnings.charge / diffs.charge.rate) : undefined} />
          {breakdown.customPremiums.map((cp) => (
            <Row key={cp.id} theme={theme} label={cp.name} right={formatCurrency(cp.amount)} highlight={cp.color} />
          ))}
        </Section>

        <Section title="Deductions" theme={theme}>
          {breakdown.deductions.map((d) => (
            <Row key={d.id} theme={theme} label={d.name} right={`- ${formatCurrency(d.amount)}`} highlight={theme.error} />
          ))}
          <Row theme={theme} label="Total Deductions" right={`- ${formatCurrency(breakdown.totalDeductions)}`} bold highlight={theme.error} />
          <Pressable
            onPress={() => actions.addExtraDeduction(startKey, "One-time deduction", 0)}
            style={{ paddingVertical: 10, alignItems: "center" }}
            testID="pay-add-extra-deduction"
          >
            <Text style={{ color: theme.brand, fontWeight: "700", fontSize: 13 }}>+ Add one-off deduction for this period</Text>
          </Pressable>
          {(settings.extraDeductions?.[startKey] ?? []).map((e) => (
            <View key={e.id} style={[styles.row, { borderColor: theme.divider }]} testID={`extra-ded-${e.id}`}>
              <TextInput
                value={e.name}
                onChangeText={(v) => actions.updateExtraDeduction(startKey, e.id, { name: v })}
                style={{ flex: 1, color: theme.text, fontSize: 13, padding: 0 }}
                placeholderTextColor={theme.textTertiary}
              />
              <NumericInput
                value={e.amount}
                onChangeNumber={(n) => actions.updateExtraDeduction(startKey, e.id, { amount: n })}
                style={[styles.pilInput, { color: theme.error, backgroundColor: theme.bgTertiary, borderColor: theme.border, width: 90 }]}
              />
              <Pressable onPress={() => actions.removeExtraDeduction(startKey, e.id)} hitSlop={8} testID={`extra-ded-delete-${e.id}`}>
                <Ionicons name="close-circle" size={18} color={theme.textTertiary} />
              </Pressable>
            </View>
          ))}
        </Section>

        <View style={[styles.totalCard, { backgroundColor: theme.text }]}>
          <Text style={[styles.totalLbl, { color: theme.bg }]}>Net Pay</Text>
          <Text style={[styles.totalVal, { color: theme.bg }]} testID="pay-net-total">{formatCurrency(breakdown.net)}</Text>
        </View>
      </ScrollView>
    </View>
  );
}

function Section({ title, theme, children }: { title: string; theme: ReturnType<typeof useTheme>; children: React.ReactNode }) {
  return (
    <View style={[styles.section, { backgroundColor: theme.bgSecondary, borderColor: theme.border }]}>
      <Text style={[styles.sectionTitle, { color: theme.textTertiary }]}>{title.toUpperCase()}</Text>
      {children}
    </View>
  );
}

function Row({ theme, label, right, sub, bold, highlight }: { theme: ReturnType<typeof useTheme>; label: string; right: string; sub?: string; bold?: boolean; highlight?: string }) {
  return (
    <View style={[styles.row, { borderColor: theme.divider }]}>
      <View style={{ flex: 1 }}>
        <Text style={[styles.rowLabel, { color: theme.text, fontWeight: bold ? "700" : "500" }]}>{label}</Text>
        {sub && <Text style={[styles.rowSub, { color: theme.textTertiary }]}>{sub}</Text>}
      </View>
      <Text style={[styles.rowVal, { color: highlight ?? theme.text, fontWeight: bold ? "700" : "600" }]}>{right}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.sm },
  title: { fontSize: 28, fontWeight: "800", letterSpacing: -0.5 },
  periodNav: { flexDirection: "row", alignItems: "center", paddingHorizontal: spacing.lg, paddingBottom: spacing.sm, gap: spacing.sm },
  navBtn: { width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  periodMid: { flex: 1, alignItems: "center" },
  periodLabel: { fontSize: 10, fontWeight: "600", letterSpacing: 0.5, textTransform: "uppercase" },
  periodText: { fontSize: 14, fontWeight: "700" },
  payday: { fontSize: 11, fontWeight: "700", marginTop: 2 },
  todayBtn: { paddingHorizontal: 12, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  todayText: { fontSize: 12, fontWeight: "700" },

  heroCard: { borderRadius: radius.lg, padding: spacing.lg, borderWidth: StyleSheet.hairlineWidth, marginBottom: spacing.md },
  heroLabel: { fontSize: 11, fontWeight: "600", textTransform: "uppercase", letterSpacing: 0.6 },
  heroNet: { fontSize: 42, fontWeight: "800", letterSpacing: -1, marginTop: 4 },
  heroRow: { flexDirection: "row", marginTop: spacing.md, alignItems: "center" },
  heroItem: { flex: 1 },
  heroDivider: { width: 1, height: 28, marginHorizontal: spacing.lg },
  heroSmallLbl: { fontSize: 10, textTransform: "uppercase", letterSpacing: 0.5 },
  heroSmallVal: { fontSize: 16, fontWeight: "700", marginTop: 2 },

  pilCard: { flexDirection: "row", alignItems: "center", gap: 8, borderRadius: radius.md, borderWidth: StyleSheet.hairlineWidth, padding: spacing.md, marginBottom: spacing.md },
  pilLbl: { fontSize: 10, fontWeight: "700", letterSpacing: 0.7 },
  pilSub: { fontSize: 10, marginTop: 1 },
  pilDollar: { fontSize: 16, fontWeight: "700" },
  pilInput: { width: 110, borderWidth: 1, borderRadius: radius.sm, paddingHorizontal: 10, paddingVertical: 8, fontSize: 15, textAlign: "right" },

  section: { borderRadius: radius.md, borderWidth: StyleSheet.hairlineWidth, marginBottom: spacing.md, paddingHorizontal: spacing.md, paddingTop: spacing.sm, paddingBottom: spacing.xs },
  sectionTitle: { fontSize: 10, fontWeight: "700", letterSpacing: 0.7, paddingVertical: spacing.xs },
  row: { flexDirection: "row", alignItems: "center", paddingVertical: spacing.sm, borderTopWidth: StyleSheet.hairlineWidth },
  rowLabel: { fontSize: 14 },
  rowSub: { fontSize: 11, marginTop: 1 },
  rowVal: { fontSize: 14 },

  totalCard: { borderRadius: radius.md, padding: spacing.lg, flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: spacing.sm },
  totalLbl: { fontSize: 14, fontWeight: "700", textTransform: "uppercase", letterSpacing: 0.5 },
  totalVal: { fontSize: 24, fontWeight: "800" },
});
