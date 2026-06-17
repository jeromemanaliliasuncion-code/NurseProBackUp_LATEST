import React from "react";
import { View, Text, StyleSheet } from "react-native";

import { useTheme, spacing } from "@/src/theme";
import { useAppStore } from "@/src/store/app-store";

export function ProfileHeader() {
  const theme = useTheme();
  const emp = useAppStore((s) => s.settings.employer);
  const bits = [emp.employeeName, emp.position, emp.facilityName, emp.unit]
    .map((s) => s?.trim())
    .filter(Boolean);
  if (bits.length === 0) return null;
  return (
    <View style={[styles.wrap, { backgroundColor: theme.bgSecondary, borderColor: theme.border }]} testID="profile-header">
      <Text style={[styles.text, { color: theme.text }]} numberOfLines={1}>
        {bits.join(" · ")}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginHorizontal: spacing.lg,
    marginBottom: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
  },
  text: { fontSize: 11, fontWeight: "600", letterSpacing: 0.3 },
});
