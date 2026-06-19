import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, ScrollView, TextInput, Pressable, Switch, Modal, KeyboardAvoidingView, Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import { useTheme, spacing, radius } from "@/src/theme";
import { useAppStore, actions } from "@/src/store/app-store";
import { DutyCode } from "@/src/types";
import { DUTY_COLORS, COLOR_PALETTE } from "@/src/data/defaults";
import { NumericInput } from "@/src/components/NumericInput";
import { AccountSection } from "@/src/components/AccountSection";
import { resolveTemplate, describeRule } from "@/src/utils/holidays";

export default function SettingsScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const settings = useAppStore((s) => s.settings);
  const dutyCodes = useAppStore((s) => s.dutyCodes);

  const [section, setSection] = useState<"general" | "rates" | "diff" | "deduct" | "duty" | "holidays" | "account">("general");
  const [newDutyOpen, setNewDutyOpen] = useState(false);

  return (
    <View style={[styles.container, { backgroundColor: theme.bg, paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.text }]} testID="settings-title">Settings</Text>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabScroll} contentContainerStyle={styles.tabRow}>
        {[
          { k: "general", l: "Profile" },
          { k: "rates", l: "Rates" },
          { k: "diff", l: "Premiums" },
          { k: "deduct", l: "Deductions" },
          { k: "duty", l: "Duty Codes" },
          { k: "holidays", l: "Holidays" },
          { k: "account", l: "Account" },
        ].map((t) => {
          const active = section === t.k;
          return (
            <Pressable
              key={t.k}
              onPress={() => setSection(t.k as typeof section)}
              style={[styles.tab, { backgroundColor: active ? theme.text : theme.bgSecondary, borderColor: theme.border }]}
              testID={`settings-tab-${t.k}`}
            >
              <Text style={[styles.tabText, { color: active ? theme.bg : theme.textSecondary }]}>{t.l}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: 120 }} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        {/* APPEARANCE — compact one-liner */}
        <View style={[styles.themeBar, { backgroundColor: theme.bgSecondary, borderColor: theme.border }]}>
          <Pressable
            onPress={() => actions.setTheme(settings.theme === "dark" ? "light" : "dark")}
            style={styles.themeBarBtn}
            testID="theme-toggle"
          >
            <Ionicons name={settings.theme === "dark" ? "moon" : "sunny"} size={14} color={theme.text} />
            <Text style={[styles.themeBarText, { color: theme.text }]}>{settings.theme === "dark" ? "Dark" : "Light"}</Text>
          </Pressable>
        </View>

        {section === "general" && (
          <View style={[styles.card, { backgroundColor: theme.bgSecondary, borderColor: theme.border }]}>
            <Field theme={theme} label="Employee Name" value={settings.employer.employeeName} onChange={(v) => actions.updateEmployer({ employeeName: v })} testID="f-name" />
            <Field theme={theme} label="Facility" value={settings.employer.facilityName} onChange={(v) => actions.updateEmployer({ facilityName: v })} testID="f-facility" />
            <Field theme={theme} label="Position (RN/LPN)" value={settings.employer.position} onChange={(v) => actions.updateEmployer({ position: v })} testID="f-position" />
            <Field theme={theme} label="Unit" value={settings.employer.unit} onChange={(v) => actions.updateEmployer({ unit: v })} testID="f-unit" />
            <Field theme={theme} label="Province" value={settings.employer.province} onChange={(v) => actions.updateEmployer({ province: v })} testID="f-province" />
            <Field theme={theme} label="Employer" value={settings.employer.employerName} onChange={(v) => actions.updateEmployer({ employerName: v })} testID="f-employer" />
            <Field theme={theme} label="Pay Period Start (YYYY-MM-DD)" value={settings.employer.payPeriodStart} onChange={(v) => actions.updateEmployer({ payPeriodStart: v })} testID="f-pp-start" />
            <NumField theme={theme} label="Days from period end to payday (e.g. 10 = paid 10 days after)" value={settings.employer.paydayOffsetDays ?? 0} onChange={(n) => actions.updateEmployer({ paydayOffsetDays: Math.max(0, Math.round(n)) })} testID="f-payday-offset" />

            <Text style={[styles.groupLbl, { color: theme.textTertiary, marginTop: spacing.md }]}>PAY SCREEN OPTIONS</Text>
            <View style={[styles.toggleRow2, { borderColor: theme.divider }]}>
              <Text style={[styles.toggleLbl2, { color: theme.text }]}>Show Pay In Lieu row</Text>
              <Switch value={settings.showPayInLieu} onValueChange={(v) => actions.updateUiToggle("showPayInLieu", v)} testID="toggle-pil" />
            </View>
            <View style={[styles.toggleRow2, { borderColor: theme.divider }]}>
              <Text style={[styles.toggleLbl2, { color: theme.text }]}>Show Bank Payout row</Text>
              <Switch value={settings.showBankPayout} onValueChange={(v) => actions.updateUiToggle("showBankPayout", v)} testID="toggle-bp" />
            </View>
          </View>
        )}

        {section === "rates" && (
          <View style={[styles.card, { backgroundColor: theme.bgSecondary, borderColor: theme.border }]}>
            <NumField theme={theme} label="Base Hourly Rate ($)" value={settings.employer.baseRate} onChange={(n) => actions.updateEmployer({ baseRate: n })} testID="f-rate" />
            <NumField theme={theme} label="Base Shift Hours" value={settings.employer.baseHours} onChange={(n) => actions.updateEmployer({ baseHours: n })} testID="f-hours" />
          </View>
        )}

        {section === "diff" && (
          <View style={[styles.card, { backgroundColor: theme.bgSecondary, borderColor: theme.border }]}>
            <Text style={[styles.groupLbl, { color: theme.textTertiary }]}>MEAL · uses base rate</Text>
            <NameField theme={theme} label="Label" value={settings.differentials.meal.label} onChange={(v) => actions.updateDifferentials({ meal: { ...settings.differentials.meal, label: v } })} />
            <NumField theme={theme} label="Hours" value={settings.differentials.meal.hours} onChange={(n) => actions.updateDifferentials({ meal: { ...settings.differentials.meal, hours: n } })} testID="f-meal-h" />

            <Text style={[styles.groupLbl, { color: theme.textTertiary }]}>EVENING</Text>
            <NameField theme={theme} label="Label" value={settings.differentials.evening.label} onChange={(v) => actions.updateDifferentials({ evening: { ...settings.differentials.evening, label: v } })} />
            <NumField theme={theme} label="Hours" value={settings.differentials.evening.hours} onChange={(n) => actions.updateDifferentials({ evening: { ...settings.differentials.evening, hours: n } })} testID="f-ev-h" />
            <NumField theme={theme} label="Rate ($/hr)" value={settings.differentials.evening.rate} onChange={(n) => actions.updateDifferentials({ evening: { ...settings.differentials.evening, rate: n } })} testID="f-ev-r" />

            <Text style={[styles.groupLbl, { color: theme.textTertiary }]}>NIGHT</Text>
            <NameField theme={theme} label="Label" value={settings.differentials.night.label} onChange={(v) => actions.updateDifferentials({ night: { ...settings.differentials.night, label: v } })} />
            <NumField theme={theme} label="Hours" value={settings.differentials.night.hours} onChange={(n) => actions.updateDifferentials({ night: { ...settings.differentials.night, hours: n } })} testID="f-ni-h" />
            <NumField theme={theme} label="Rate ($/hr)" value={settings.differentials.night.rate} onChange={(n) => actions.updateDifferentials({ night: { ...settings.differentials.night, rate: n } })} testID="f-ni-r" />

            <Text style={[styles.groupLbl, { color: theme.textTertiary }]}>CHARGE</Text>
            <NameField theme={theme} label="Label" value={settings.differentials.charge.label} onChange={(v) => actions.updateDifferentials({ charge: { ...settings.differentials.charge, label: v } })} />
            <NumField theme={theme} label="Hours" value={settings.differentials.charge.hours} onChange={(n) => actions.updateDifferentials({ charge: { ...settings.differentials.charge, hours: n } })} testID="f-ch-h" />
            <NumField theme={theme} label="Rate ($/hr)" value={settings.differentials.charge.rate} onChange={(n) => actions.updateDifferentials({ charge: { ...settings.differentials.charge, rate: n } })} testID="f-ch-r" />

            <Text style={[styles.groupLbl, { color: theme.textTertiary }]}>WEEKEND FRIDAY (DAY SHIFT)</Text>
            <NameField theme={theme} label="Label" value={settings.differentials.weekendFridayEvening.label} onChange={(v) => actions.updateDifferentials({ weekendFridayEvening: { ...settings.differentials.weekendFridayEvening, label: v } })} />
            <NumField theme={theme} label="Hours" value={settings.differentials.weekendFridayEvening.hours} onChange={(n) => actions.updateDifferentials({ weekendFridayEvening: { ...settings.differentials.weekendFridayEvening, hours: n } })} testID="f-fri-h" />
            <NumField theme={theme} label="Rate ($/hr)" value={settings.differentials.weekendFridayEvening.rate} onChange={(n) => actions.updateDifferentials({ weekendFridayEvening: { ...settings.differentials.weekendFridayEvening, rate: n } })} testID="f-fri-r" />

            <Text style={[styles.groupLbl, { color: theme.textTertiary }]}>WEEKEND FULL (FRI NIGHT / SAT / SUN)</Text>
            <NameField theme={theme} label="Label" value={settings.differentials.weekendFull.label} onChange={(v) => actions.updateDifferentials({ weekendFull: { ...settings.differentials.weekendFull, label: v } })} />
            <NumField theme={theme} label="Hours" value={settings.differentials.weekendFull.hours} onChange={(n) => actions.updateDifferentials({ weekendFull: { ...settings.differentials.weekendFull, hours: n } })} testID="f-wk-h" />
            <NumField theme={theme} label="Rate ($/hr)" value={settings.differentials.weekendFull.rate} onChange={(n) => actions.updateDifferentials({ weekendFull: { ...settings.differentials.weekendFull, rate: n } })} testID="f-wk-r" />

            <Text style={[styles.groupLbl, { color: theme.textTertiary }]}>STAT MULTIPLIERS</Text>
            <NumField theme={theme} label="Regular Stat ×" value={settings.differentials.statMultiplier} onChange={(n) => actions.updateDifferentials({ statMultiplier: n })} testID="f-stat-m" />
            <NumField theme={theme} label="Super Stat ×" value={settings.differentials.superStatMultiplier} onChange={(n) => actions.updateDifferentials({ superStatMultiplier: n })} testID="f-sstat-m" />

            <Text style={[styles.groupLbl, { color: theme.textTertiary }]}>CUSTOM PREMIUMS · manual toggle per shift</Text>
            {settings.customPremiums.map((p) => (
              <View key={p.id} style={[styles.cpRow, { borderColor: theme.divider }]} testID={`cp-${p.id}`}>
                <View style={[styles.cpDot, { backgroundColor: p.color }]} />
                <View style={{ flex: 1, gap: 4 }}>
                  <TextInput
                    value={p.name}
                    onChangeText={(v) => actions.updateCustomPremium(p.id, { name: v })}
                    style={[styles.dedNameInput, { color: theme.text }]}
                    testID={`cp-name-${p.id}`}
                  />
                  <View style={styles.cpHRow}>
                    <Text style={[styles.cpMeta, { color: theme.textTertiary }]}>Hours</Text>
                    <NumericInput
                      value={p.hours}
                      onChangeNumber={(n) => actions.updateCustomPremium(p.id, { hours: n })}
                      style={[styles.cpInput, { color: theme.text, backgroundColor: theme.bgTertiary, borderColor: theme.border }]}
                      testID={`cp-hours-${p.id}`}
                    />
                    <Text style={[styles.cpMeta, { color: theme.textTertiary }]}>× $</Text>
                    <NumericInput
                      value={p.rate}
                      onChangeNumber={(n) => actions.updateCustomPremium(p.id, { rate: n })}
                      style={[styles.cpInput, { color: theme.text, backgroundColor: theme.bgTertiary, borderColor: theme.border }]}
                      testID={`cp-rate-${p.id}`}
                    />
                  </View>
                  <Pressable onPress={() => actions.updateCustomPremium(p.id, { autoApply: !p.autoApply })} testID={`cp-auto-${p.id}`}>
                    <Text style={[styles.cpAuto, { color: p.autoApply ? theme.success : theme.brand }]}>
                      {p.autoApply ? "✓ Auto-applies to every shift (tap to make manual)" : "Manual — toggle per shift in duty selector (tap to make auto)"}
                    </Text>
                  </Pressable>
                </View>
                <Pressable onPress={() => actions.removeCustomPremium(p.id)} hitSlop={8} testID={`cp-delete-${p.id}`}>
                  <Ionicons name="close-circle" size={20} color={theme.textTertiary} />
                </Pressable>
              </View>
            ))}
            <Pressable
              onPress={() =>
                actions.addCustomPremium({
                  id: `cp-${Date.now()}`,
                  name: "New Premium",
                  hours: 8,
                  rate: 1,
                  autoApply: false,
                  color: "#7C4DFF",
                })
              }
              style={[styles.addRowBtn, { borderColor: theme.borderStrong }]}
              testID="cp-add"
            >
              <Ionicons name="add" size={18} color={theme.text} />
              <Text style={[styles.addRowText, { color: theme.text }]}>Add custom premium</Text>
            </Pressable>
          </View>
        )}

        {section === "deduct" && (
          <View style={[styles.card, { backgroundColor: theme.bgSecondary, borderColor: theme.border }]}>
            {settings.deductions.map((d, idx) => (
              <View key={d.id} style={[styles.dedRow, { borderColor: theme.divider }]} testID={`deduction-${d.id}`}>
                <View style={{ gap: 2 }}>
                  <Pressable onPress={() => actions.moveDeduction(d.id, -1)} disabled={idx === 0} hitSlop={6} testID={`deduction-up-${d.id}`}>
                    <Ionicons name="chevron-up" size={14} color={idx === 0 ? theme.textTertiary : theme.text} />
                  </Pressable>
                  <Pressable onPress={() => actions.moveDeduction(d.id, 1)} disabled={idx === settings.deductions.length - 1} hitSlop={6} testID={`deduction-down-${d.id}`}>
                    <Ionicons name="chevron-down" size={14} color={idx === settings.deductions.length - 1 ? theme.textTertiary : theme.text} />
                  </Pressable>
                </View>
                <View style={{ flex: 1, gap: 4 }}>
                  <TextInput
                    value={d.name}
                    onChangeText={(v) => actions.updateDeduction(d.id, { name: v })}
                    placeholder="Deduction name"
                    placeholderTextColor={theme.textTertiary}
                    style={[styles.dedNameInput, { color: theme.text }]}
                    testID={`deduction-name-${d.id}`}
                  />
                  <Pressable
                    onPress={() => actions.updateDeduction(d.id, { kind: d.kind === "fixed" ? "percent" : "fixed" })}
                    testID={`deduction-kind-${d.id}`}
                  >
                    <Text style={[styles.dedKind, { color: theme.brand }]}>
                      {d.kind === "fixed" ? "Fixed $ (tap to switch to %)" : "% of gross (tap to switch to $)"}
                    </Text>
                  </Pressable>
                </View>
                <NumericInput
                  value={d.value}
                  onChangeNumber={(n) => actions.updateDeduction(d.id, { value: n })}
                  style={[styles.dedInput, { color: theme.text, backgroundColor: theme.bgTertiary, borderColor: theme.border }]}
                />
                <Switch value={d.active} onValueChange={(v) => actions.updateDeduction(d.id, { active: v })} />
                <Pressable onPress={() => actions.removeDeduction(d.id)} hitSlop={8} testID={`deduction-delete-${d.id}`}>
                  <Ionicons name="close-circle" size={20} color={theme.textTertiary} />
                </Pressable>
              </View>
            ))}
            <Pressable
              onPress={() => actions.addDeduction({ id: `d-${Date.now()}`, name: "New Deduction", kind: "fixed", value: 0, active: true })}
              style={[styles.addRowBtn, { borderColor: theme.borderStrong }]}
              testID="deduction-add"
            >
              <Ionicons name="add" size={18} color={theme.text} />
              <Text style={[styles.addRowText, { color: theme.text }]}>Add deduction</Text>
            </Pressable>
          </View>
        )}

        {section === "duty" && (
          <View style={[styles.card, { backgroundColor: theme.bgSecondary, borderColor: theme.border }]}>
            {dutyCodes.map((c) => (
              <View key={c.id} style={[styles.dutyRow, { borderColor: theme.divider }]} testID={`duty-edit-${c.id}`}>
                <View style={{ flex: 1 }}>
                  <View style={styles.dutyTopRow}>
                    <View style={[styles.dutySwatch, { backgroundColor: c.color }]}>
                      <Text style={[styles.dutyChip, { color: c.textColor }]}>{c.code}</Text>
                    </View>
                    <TextInput
                      value={c.label}
                      onChangeText={(v) => actions.updateDutyCode(c.id, { label: v })}
                      style={[styles.dutyLabelInput, { color: theme.text }]}
                      testID={`duty-label-${c.id}`}
                    />
                    <NumericInput
                      value={c.hours}
                      onChangeNumber={(n) => actions.updateDutyCode(c.id, { hours: n })}
                      style={[styles.dedInput, { color: theme.text, backgroundColor: theme.bgTertiary, borderColor: theme.border }]}
                    />
                    <Pressable onPress={() => actions.removeDutyCode(c.id)} hitSlop={8} testID={`duty-delete-${c.id}`}>
                      <Ionicons name="close-circle" size={20} color={theme.textTertiary} />
                    </Pressable>
                  </View>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, paddingTop: 6 }}>
                    {COLOR_PALETTE.map((col) => (
                      <Pressable
                        key={col}
                        onPress={() => actions.updateDutyCode(c.id, { color: col })}
                        style={[styles.colorDot, { backgroundColor: col, borderColor: col === c.color ? "#FFFFFF" : "transparent" }]}
                        testID={`duty-color-${c.id}-${col}`}
                      />
                    ))}
                  </ScrollView>
                </View>
              </View>
            ))}
            <Pressable
              onPress={() => setNewDutyOpen(true)}
              style={[styles.addRowBtn, { borderColor: theme.borderStrong }]}
              testID="duty-add"
            >
              <Ionicons name="add" size={18} color={theme.text} />
              <Text style={[styles.addRowText, { color: theme.text }]}>Add custom duty code</Text>
            </Pressable>
          </View>
        )}

        {section === "holidays" && (
          <HolidaysSection theme={theme} />
        )}

        {section === "account" && (
          <AccountSection />
        )}
      </ScrollView>

      <NewDutyModal visible={newDutyOpen} onClose={() => setNewDutyOpen(false)} />
    </View>
  );
}

function Field({ theme, label, value, onChange, keyboardType, testID }: { theme: ReturnType<typeof useTheme>; label: string; value: string; onChange: (v: string) => void; keyboardType?: "decimal-pad" | "default"; testID?: string }) {
  return (
    <View style={styles.field}>
      <Text style={[styles.fieldLbl, { color: theme.textTertiary }]}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChange}
        keyboardType={keyboardType ?? "default"}
        placeholderTextColor={theme.textTertiary}
        style={[styles.fieldInput, { color: theme.text, backgroundColor: theme.bgTertiary, borderColor: theme.border }]}
        testID={testID}
      />
    </View>
  );
}

function NumField({ theme, label, value, onChange, testID }: { theme: ReturnType<typeof useTheme>; label: string; value: number; onChange: (n: number) => void; testID?: string }) {
  return (
    <View style={styles.field}>
      <Text style={[styles.fieldLbl, { color: theme.textTertiary }]}>{label}</Text>
      <NumericInput
        value={value}
        onChangeNumber={onChange}
        placeholderTextColor={theme.textTertiary}
        style={[styles.fieldInput, { color: theme.text, backgroundColor: theme.bgTertiary, borderColor: theme.border }]}
        testID={testID}
      />
    </View>
  );
}

function NameField({ theme, label, value, onChange }: { theme: ReturnType<typeof useTheme>; label: string; value: string; onChange: (v: string) => void }) {
  return (
    <View style={styles.field}>
      <Text style={[styles.fieldLbl, { color: theme.textTertiary }]}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholderTextColor={theme.textTertiary}
        style={[styles.fieldInput, { color: theme.text, backgroundColor: theme.bgTertiary, borderColor: theme.border }]}
      />
    </View>
  );
}

function HolidaysSection({ theme }: { theme: ReturnType<typeof useTheme> }) {
  const templates = useAppStore((s) => s.holidayTemplates);
  const [newName, setNewName] = useState("");
  const [newMonth, setNewMonth] = useState("1");
  const [newDay, setNewDay] = useState("1");
  const year = new Date().getFullYear();

  function addNew() {
    const m = Math.min(12, Math.max(1, parseInt(newMonth, 10) || 1));
    const d = Math.min(31, Math.max(1, parseInt(newDay, 10) || 1));
    if (!newName.trim()) return;
    actions.addHolidayTemplate({
      id: `ht-${Date.now()}`,
      name: newName.trim(),
      type: "regular",
      rule: { kind: "fixed", month: m, day: d },
    });
    setNewName(""); setNewMonth("1"); setNewDay("1");
  }

  return (
    <View style={[styles.card, { backgroundColor: theme.bgSecondary, borderColor: theme.border }]}>
      <Text style={[styles.helpText, { color: theme.textTertiary, marginBottom: 8 }]}>
        Canadian Federal holidays preloaded as recurring templates — they auto-apply to every year. Mark each as Stat or Super Stat per your collective agreement.
      </Text>
      {templates
        .slice()
        .sort((a, b) => {
          const da = resolveTemplate(a, year);
          const db = resolveTemplate(b, year);
          if (!da && !db) return 0;
          if (!da) return 1;
          if (!db) return -1;
          return da.getTime() - db.getTime();
        })
        .map((t) => {
        const resolved = resolveTemplate(t, year);
        return (
          <View key={t.id} style={[styles.holRow, { borderColor: theme.divider }]} testID={`hol-${t.id}`}>
            <View style={{ flex: 1 }}>
              <TextInput value={t.name} onChangeText={(v) => actions.updateHolidayTemplate(t.id, { name: v })} style={[styles.dedNameInput, { color: theme.text }]} testID={`hol-name-${t.id}`} />
              {t.rule.kind === "fixed" ? (
                <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginTop: 4 }}>
                  <Text style={[styles.holDate, { color: theme.textTertiary, marginTop: 0 }]}>M</Text>
                  <NumericInput
                    value={t.rule.month}
                    onChangeNumber={(n) => {
                      const m = Math.min(12, Math.max(1, Math.round(n) || 1));
                      if (t.rule.kind === "fixed") actions.updateHolidayTemplate(t.id, { rule: { ...t.rule, month: m } });
                    }}
                    integer
                    style={[styles.fieldInput, { color: theme.text, backgroundColor: theme.bgTertiary, borderColor: theme.border, width: 50, textAlign: "center", paddingVertical: 4 }]}
                    testID={`hol-month-${t.id}`}
                  />
                  <Text style={[styles.holDate, { color: theme.textTertiary, marginTop: 0 }]}>D</Text>
                  <NumericInput
                    value={t.rule.day}
                    onChangeNumber={(n) => {
                      const d = Math.min(31, Math.max(1, Math.round(n) || 1));
                      if (t.rule.kind === "fixed") actions.updateHolidayTemplate(t.id, { rule: { ...t.rule, day: d } });
                    }}
                    integer
                    style={[styles.fieldInput, { color: theme.text, backgroundColor: theme.bgTertiary, borderColor: theme.border, width: 50, textAlign: "center", paddingVertical: 4 }]}
                    testID={`hol-day-${t.id}`}
                  />
                  {resolved && (
                    <Text style={[styles.holDate, { color: theme.textTertiary, marginTop: 0 }]}>· {resolved.toLocaleDateString("en-CA", { month: "short", day: "numeric" })}</Text>
                  )}
                </View>
              ) : (
                <Text style={[styles.holDate, { color: theme.textTertiary }]}>
                  {describeRule(t.rule)}{resolved ? ` · ${resolved.toLocaleDateString("en-CA", { month: "short", day: "numeric", year: "numeric" })}` : ""}
                </Text>
              )}
            </View>
            <Pressable
              onPress={() => actions.updateHolidayTemplate(t.id, { type: t.type === "super" ? "regular" : "super" })}
              style={[styles.holTypeChip, { backgroundColor: t.type === "super" ? theme.error : theme.warning }]}
              testID={`hol-type-${t.id}`}
            >
              <Text style={styles.holTypeText}>{t.type === "super" ? "SUPER" : "STAT"}</Text>
            </Pressable>
            <Pressable onPress={() => actions.removeHolidayTemplate(t.id)} hitSlop={8} testID={`hol-delete-${t.id}`}>
              <Ionicons name="close-circle" size={20} color={theme.textTertiary} />
            </Pressable>
          </View>
        );
      })}
      <View style={[styles.holRow, { borderColor: theme.divider }]}>
        <TextInput value={newName} onChangeText={setNewName} placeholder="New holiday name" placeholderTextColor={theme.textTertiary} style={[styles.fieldInput, { color: theme.text, backgroundColor: theme.bgTertiary, borderColor: theme.border, flex: 1 }]} testID="hol-new-name" />
        <TextInput value={newMonth} onChangeText={setNewMonth} placeholder="MM" placeholderTextColor={theme.textTertiary} keyboardType="number-pad" style={[styles.fieldInput, { color: theme.text, backgroundColor: theme.bgTertiary, borderColor: theme.border, width: 56, textAlign: "center" }]} testID="hol-new-month" />
        <TextInput value={newDay} onChangeText={setNewDay} placeholder="DD" placeholderTextColor={theme.textTertiary} keyboardType="number-pad" style={[styles.fieldInput, { color: theme.text, backgroundColor: theme.bgTertiary, borderColor: theme.border, width: 56, textAlign: "center" }]} testID="hol-new-day" />
      </View>
      <Pressable onPress={addNew} style={[styles.addRowBtn, { borderColor: theme.borderStrong }]} testID="hol-add">
        <Ionicons name="add" size={18} color={theme.text} />
        <Text style={[styles.addRowText, { color: theme.text }]}>Add recurring holiday (annual)</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.sm },
  title: { fontSize: 28, fontWeight: "800", letterSpacing: -0.5 },

  tabScroll: { maxHeight: 56, marginBottom: spacing.xs },
  tabRow: { paddingHorizontal: spacing.lg, gap: spacing.sm, alignItems: "center", paddingVertical: 8 },
  tab: { height: 36, minWidth: 80, paddingHorizontal: 14, borderRadius: 10, borderWidth: StyleSheet.hairlineWidth, flexShrink: 0, alignItems: "center", justifyContent: "center" },
  tabText: { fontSize: 13, fontWeight: "600", textAlign: "center" },

  card: { borderRadius: radius.md, borderWidth: StyleSheet.hairlineWidth, padding: spacing.md, marginBottom: spacing.md },
  row: { flexDirection: "row", alignItems: "center", gap: spacing.md, paddingVertical: spacing.xs },
  rowLbl: { flex: 1, fontSize: 15, fontWeight: "600" },

  field: { marginBottom: spacing.sm },
  fieldLbl: { fontSize: 11, fontWeight: "700", letterSpacing: 0.5, marginBottom: 4, textTransform: "uppercase" },
  fieldInput: { borderWidth: 1, borderRadius: radius.sm, paddingHorizontal: spacing.md, paddingVertical: 10, fontSize: 15 },

  groupLbl: { fontSize: 11, fontWeight: "700", letterSpacing: 0.7, marginTop: spacing.md, marginBottom: spacing.xs },

  dedRow: { flexDirection: "row", alignItems: "center", paddingVertical: spacing.sm, gap: spacing.sm, borderTopWidth: StyleSheet.hairlineWidth },
  dedName: { fontSize: 14, fontWeight: "600" },
  dedKind: { fontSize: 11, marginTop: 1 },
  dedInput: { width: 76, borderWidth: 1, borderRadius: radius.sm, paddingHorizontal: 8, paddingVertical: 6, textAlign: "center", fontSize: 13 },

  dutyRow: { flexDirection: "row", alignItems: "center", paddingVertical: spacing.sm, borderTopWidth: StyleSheet.hairlineWidth },
  dutySwatch: { width: 56, height: 36, borderRadius: 6, alignItems: "center", justifyContent: "center" },
  dutyChip: { fontSize: 12, fontWeight: "800" },
  dutyLabel: { fontSize: 14, fontWeight: "600" },
  dutyLabelInput: { fontSize: 14, fontWeight: "600", paddingVertical: 0, paddingHorizontal: 0 },
  dutyMeta: { fontSize: 11, marginTop: 1 },
  dedNameInput: { fontSize: 14, fontWeight: "600", paddingVertical: 0, paddingHorizontal: 0 },
  addRowBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, paddingVertical: 12, borderWidth: 1, borderRadius: radius.sm, borderStyle: "dashed", marginTop: spacing.sm },
  addRowText: { fontSize: 13, fontWeight: "600" },
  helpText: { fontSize: 11, marginTop: spacing.sm, fontStyle: "italic" },
  cpRow: { flexDirection: "row", alignItems: "flex-start", paddingVertical: spacing.sm, gap: spacing.sm, borderTopWidth: StyleSheet.hairlineWidth },
  cpDot: { width: 12, height: 12, borderRadius: 6, marginTop: 6 },
  cpHRow: { flexDirection: "row", alignItems: "center", gap: spacing.sm, flexWrap: "wrap" },
  cpInput: { width: 70, borderWidth: 1, borderRadius: radius.sm, paddingHorizontal: 8, paddingVertical: 6, textAlign: "center", fontSize: 13 },
  cpMeta: { fontSize: 11 },
  cpAuto: { fontSize: 11, marginTop: 2, fontWeight: "600" },
  dutyTopRow: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  colorDot: { width: 22, height: 22, borderRadius: 11, borderWidth: 2 },
  holRow: { flexDirection: "row", alignItems: "center", paddingVertical: spacing.sm, gap: spacing.sm, borderTopWidth: StyleSheet.hairlineWidth },
  holDate: { fontSize: 12, paddingVertical: 0, marginTop: 2 },
  holTypeChip: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 6 },
  holTypeText: { color: "#FFFFFF", fontSize: 11, fontWeight: "800", letterSpacing: 0.5 },
  toggleRow2: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: spacing.sm, borderTopWidth: StyleSheet.hairlineWidth },
  toggleLbl2: { fontSize: 14, color: "#fff" },
  themeBar: { flexDirection: "row", justifyContent: "flex-end", paddingHorizontal: spacing.md, paddingVertical: 6, borderRadius: 999, borderWidth: StyleSheet.hairlineWidth, marginBottom: spacing.sm, alignSelf: "flex-end" },
  themeBarBtn: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 8, paddingVertical: 2 },
  themeBarText: { fontSize: 12, fontWeight: "700" },
});

// ---------- New Duty Modal ----------
function NewDutyModal({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const theme = useTheme();
  const [code, setCode] = useState("");
  const [label, setLabel] = useState("");
  const [hours, setHours] = useState("11.08");
  const [multiplier, setMultiplier] = useState("1");
  const [shiftType, setShiftType] = useState<"day" | "night" | "off">("day");
  const [color, setColor] = useState(DUTY_COLORS.day);
  const [applyMeal, setApplyMeal] = useState(true);
  const [applyEvening, setApplyEvening] = useState(true);
  const [applyNight, setApplyNight] = useState(false);
  const [applyCharge, setApplyCharge] = useState(true);
  const [applyWeekend, setApplyWeekend] = useState(true);
  const [applyStat, setApplyStat] = useState(true);
  const [isPaid, setIsPaid] = useState(true);

  useEffect(() => {
    if (visible) {
      setCode(""); setLabel(""); setHours("11.08"); setMultiplier("1"); setShiftType("day");
      setColor(DUTY_COLORS.day);
      setApplyMeal(true); setApplyEvening(true); setApplyNight(false); setApplyCharge(true); setApplyWeekend(true); setApplyStat(true); setIsPaid(true);
    }
  }, [visible]);

  function save() {
    const id = code.trim().toUpperCase();
    if (!id || !label.trim()) return;
    const duty: DutyCode = {
      id,
      code: id,
      label: label.trim(),
      color,
      textColor: "#FFFFFF",
      hours: parseFloat(hours) || 0,
      isPaid,
      multiplier: parseFloat(multiplier) || 1,
      shiftType,
      isLPN: false,
      applyMeal, applyEvening, applyNight, applyCharge, applyWeekend, applyStat,
    };
    actions.addDutyCode(duty);
    onClose();
  }

  const palette = Object.values(DUTY_COLORS);

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
        <Pressable style={[ndStyles.backdrop, { backgroundColor: theme.overlay }]} onPress={onClose}>
          <Pressable style={[ndStyles.sheet, { backgroundColor: theme.bgSecondary }]} onPress={(e) => e.stopPropagation()}>
            <View style={ndStyles.handle} />
            <View style={ndStyles.header}>
              <Text style={[ndStyles.title, { color: theme.text }]}>New Duty Code</Text>
              <Pressable onPress={onClose} hitSlop={12} testID="new-duty-close">
                <Ionicons name="close" size={22} color={theme.textSecondary} />
              </Pressable>
            </View>
            <ScrollView contentContainerStyle={ndStyles.body} keyboardShouldPersistTaps="handled">
              <NLbl t={theme}>Code (short, e.g. ORI)</NLbl>
              <TextInput value={code} onChangeText={setCode} autoCapitalize="characters" maxLength={5} style={[ndStyles.input, { color: theme.text, backgroundColor: theme.bgTertiary, borderColor: theme.border }]} testID="new-duty-code" />

              <NLbl t={theme}>Description</NLbl>
              <TextInput value={label} onChangeText={setLabel} placeholder="e.g. Orientation" placeholderTextColor={theme.textTertiary} style={[ndStyles.input, { color: theme.text, backgroundColor: theme.bgTertiary, borderColor: theme.border }]} testID="new-duty-label" />

              <View style={ndStyles.row2}>
                <View style={{ flex: 1 }}>
                  <NLbl t={theme}>Hours</NLbl>
                  <TextInput value={hours} onChangeText={setHours} keyboardType="decimal-pad" style={[ndStyles.input, { color: theme.text, backgroundColor: theme.bgTertiary, borderColor: theme.border }]} testID="new-duty-hours" />
                </View>
                <View style={{ flex: 1 }}>
                  <NLbl t={theme}>Multiplier (×)</NLbl>
                  <TextInput value={multiplier} onChangeText={setMultiplier} keyboardType="decimal-pad" style={[ndStyles.input, { color: theme.text, backgroundColor: theme.bgTertiary, borderColor: theme.border }]} testID="new-duty-mult" />
                </View>
              </View>

              <NLbl t={theme}>Shift Type</NLbl>
              <View style={ndStyles.chipRow}>
                {(["day", "night", "off"] as const).map((s) => (
                  <Pressable key={s} onPress={() => setShiftType(s)} style={[ndStyles.chip, { backgroundColor: shiftType === s ? theme.text : theme.bgTertiary, borderColor: theme.border }]} testID={`new-duty-shift-${s}`}>
                    <Text style={{ color: shiftType === s ? theme.bg : theme.text, fontWeight: "600", fontSize: 13 }}>{s.toUpperCase()}</Text>
                  </Pressable>
                ))}
              </View>

              <NLbl t={theme}>Color</NLbl>
              <View style={ndStyles.colorRow}>
                {palette.map((c) => (
                  <Pressable key={c} onPress={() => setColor(c)} style={[ndStyles.swatch, { backgroundColor: c, borderColor: c === color ? "#FFFFFF" : "transparent" }]} testID={`new-duty-color-${c}`} />
                ))}
              </View>

              <NLbl t={theme}>Premiums to apply</NLbl>
              <ToggleRow label="Paid shift (counts toward gross)" value={isPaid} onChange={setIsPaid} theme={theme} />
              <ToggleRow label="Meal premium" value={applyMeal} onChange={setApplyMeal} theme={theme} />
              <ToggleRow label="Evening premium" value={applyEvening} onChange={setApplyEvening} theme={theme} />
              <ToggleRow label="Night premium" value={applyNight} onChange={setApplyNight} theme={theme} />
              <ToggleRow label="Charge premium" value={applyCharge} onChange={setApplyCharge} theme={theme} />
              <ToggleRow label="Weekend premium" value={applyWeekend} onChange={setApplyWeekend} theme={theme} />
              <ToggleRow label="Stat holiday pay" value={applyStat} onChange={setApplyStat} theme={theme} />

              <Pressable onPress={save} style={[ndStyles.saveBtn, { backgroundColor: theme.brand, opacity: code.trim() && label.trim() ? 1 : 0.5 }]} disabled={!code.trim() || !label.trim()} testID="new-duty-save">
                <Text style={ndStyles.saveText}>Add duty code</Text>
              </Pressable>
            </ScrollView>
          </Pressable>
        </Pressable>
      </KeyboardAvoidingView>
    </Modal>
  );
}

function NLbl({ children, t }: { children: React.ReactNode; t: ReturnType<typeof useTheme> }) {
  return <Text style={[ndStyles.label, { color: t.textTertiary }]}>{children}</Text>;
}

function ToggleRow({ label, value, onChange, theme }: { label: string; value: boolean; onChange: (v: boolean) => void; theme: ReturnType<typeof useTheme> }) {
  return (
    <View style={[ndStyles.toggleRow, { borderColor: theme.divider }]}>
      <Text style={[ndStyles.toggleLbl, { color: theme.text }]}>{label}</Text>
      <Switch value={value} onValueChange={onChange} />
    </View>
  );
}

const ndStyles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: "flex-end" },
  sheet: { borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg, paddingBottom: spacing.xl, maxHeight: "92%" },
  handle: { alignSelf: "center", width: 36, height: 4, borderRadius: 2, backgroundColor: "#666", marginTop: spacing.sm, marginBottom: spacing.sm },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: spacing.lg, paddingBottom: spacing.md },
  title: { fontSize: 18, fontWeight: "700" },
  body: { paddingHorizontal: spacing.lg, paddingBottom: spacing.lg },
  label: { fontSize: 11, fontWeight: "700", letterSpacing: 0.5, marginTop: spacing.md, marginBottom: spacing.xs, textTransform: "uppercase" },
  input: { borderWidth: 1, borderRadius: radius.md, paddingHorizontal: spacing.md, paddingVertical: spacing.md, fontSize: 16 },
  row2: { flexDirection: "row", gap: spacing.md },
  chipRow: { flexDirection: "row", gap: spacing.sm },
  chip: { paddingHorizontal: spacing.md, paddingVertical: 8, borderRadius: radius.pill, borderWidth: 1 },
  colorRow: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  swatch: { width: 34, height: 34, borderRadius: 17, borderWidth: 2 },
  toggleRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: spacing.sm, borderTopWidth: StyleSheet.hairlineWidth },
  toggleLbl: { fontSize: 14, flex: 1 },
  saveBtn: { marginTop: spacing.xl, paddingVertical: spacing.md, borderRadius: radius.md, alignItems: "center" },
  saveText: { color: "#FFFFFF", fontWeight: "700", fontSize: 15 },
});
