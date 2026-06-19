import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, TextInput, Pressable, ActivityIndicator } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { useTheme, spacing, radius } from "@/src/theme";
import { actions } from "@/src/store/app-store";
import { getEmail, login, register, signOut, pushSnapshot, pullSnapshot } from "@/src/utils/auth";

export function AccountSection() {
  const theme = useTheme();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"login" | "register">("login");
  const [signedInEmail, setSignedInEmail] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  useEffect(() => {
    void getEmail().then(setSignedInEmail);
  }, []);

  async function handleAuth() {
    if (!email.trim() || !password) {
      setMessage({ kind: "err", text: "Email and password required" });
      return;
    }
    setBusy(true); setMessage(null);
    try {
      const out = mode === "login"
        ? await login(email.trim(), password)
        : await register(email.trim(), password);
      setSignedInEmail(out.email);
      setEmail(""); setPassword("");
      setMessage({ kind: "ok", text: mode === "login" ? "Signed in." : "Account created and signed in." });
    } catch (e: any) {
      setMessage({ kind: "err", text: e?.message ?? "Failed" });
    } finally {
      setBusy(false);
    }
  }

  async function handleSignOut() {
    await signOut();
    setSignedInEmail(null);
    setMessage({ kind: "ok", text: "Signed out." });
  }

  async function handleBackup() {
    setBusy(true); setMessage(null);
    try {
      const snap = actions.getSnapshot();
      await pushSnapshot(snap);
      setMessage({ kind: "ok", text: "Backup uploaded successfully." });
    } catch (e: any) {
      setMessage({ kind: "err", text: e?.message ?? "Backup failed" });
    } finally {
      setBusy(false);
    }
  }

  async function handleRestore() {
    setBusy(true); setMessage(null);
    try {
      const out = await pullSnapshot();
      if (!out.data || Object.keys(out.data).length === 0) {
        setMessage({ kind: "err", text: "No backup found on this account yet." });
      } else {
        actions.applySnapshot(out.data);
        setMessage({ kind: "ok", text: `Restored from ${out.updated_at ? new Date(out.updated_at).toLocaleString() : "cloud"}.` });
      }
    } catch (e: any) {
      setMessage({ kind: "err", text: e?.message ?? "Restore failed" });
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={[styles.card, { backgroundColor: theme.bgSecondary, borderColor: theme.border }]}>
      <Text style={[styles.help, { color: theme.textTertiary }]}>
        Optional account for cross-device backup. The app works fully offline without one. Backups are manual — your local data is never auto-synced.
      </Text>

      {signedInEmail ? (
        <>
          <View style={[styles.signedInRow, { borderColor: theme.divider }]}>
            <Ionicons name="checkmark-circle" size={20} color={theme.success} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.signedInLbl, { color: theme.textTertiary }]}>SIGNED IN AS</Text>
              <Text style={[styles.signedInEmail, { color: theme.text }]} testID="acc-email">{signedInEmail}</Text>
            </View>
            <Pressable onPress={handleSignOut} hitSlop={8} testID="acc-signout">
              <Text style={[styles.linkText, { color: theme.error }]}>Sign out</Text>
            </Pressable>
          </View>

          <Pressable onPress={handleBackup} disabled={busy} style={[styles.actionBtn, { backgroundColor: theme.brand, opacity: busy ? 0.6 : 1 }]} testID="acc-backup">
            <Ionicons name="cloud-upload-outline" size={18} color="#FFFFFF" />
            <Text style={styles.actionText}>Backup now</Text>
          </Pressable>

          <Pressable onPress={handleRestore} disabled={busy} style={[styles.actionBtnOutline, { borderColor: theme.borderStrong, opacity: busy ? 0.6 : 1 }]} testID="acc-restore">
            <Ionicons name="cloud-download-outline" size={18} color={theme.text} />
            <Text style={[styles.actionText, { color: theme.text }]}>Restore from cloud</Text>
          </Pressable>
          <Text style={[styles.warn, { color: theme.warning }]}>
            ⚠️ Restore replaces your local entries, reminders, bills and settings with the cloud snapshot.
          </Text>
        </>
      ) : (
        <>
          <View style={styles.modeRow}>
            <Pressable onPress={() => setMode("login")} style={[styles.modeChip, { backgroundColor: mode === "login" ? theme.text : theme.bgTertiary }]} testID="acc-mode-login">
              <Text style={{ color: mode === "login" ? theme.bg : theme.text, fontWeight: "700", fontSize: 13 }}>Login</Text>
            </Pressable>
            <Pressable onPress={() => setMode("register")} style={[styles.modeChip, { backgroundColor: mode === "register" ? theme.text : theme.bgTertiary }]} testID="acc-mode-register">
              <Text style={{ color: mode === "register" ? theme.bg : theme.text, fontWeight: "700", fontSize: 13 }}>Create account</Text>
            </Pressable>
          </View>

          <Text style={[styles.lbl, { color: theme.textTertiary }]}>Email</Text>
          <TextInput
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            placeholder="you@example.com"
            placeholderTextColor={theme.textTertiary}
            style={[styles.input, { color: theme.text, backgroundColor: theme.bgTertiary, borderColor: theme.border }]}
            testID="acc-email-input"
          />

          <Text style={[styles.lbl, { color: theme.textTertiary }]}>Password</Text>
          <TextInput
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            placeholder="At least 6 characters"
            placeholderTextColor={theme.textTertiary}
            style={[styles.input, { color: theme.text, backgroundColor: theme.bgTertiary, borderColor: theme.border }]}
            testID="acc-password-input"
          />

          <Pressable onPress={handleAuth} disabled={busy} style={[styles.actionBtn, { backgroundColor: theme.brand, opacity: busy ? 0.6 : 1 }]} testID="acc-submit">
            {busy ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.actionText}>{mode === "login" ? "Sign in" : "Create account"}</Text>}
          </Pressable>
        </>
      )}

      {message && (
        <Text style={[styles.msg, { color: message.kind === "err" ? theme.error : theme.success }]} testID="acc-message">
          {message.text}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: radius.md, borderWidth: StyleSheet.hairlineWidth, padding: spacing.md, marginBottom: spacing.md },
  help: { fontSize: 11, marginBottom: spacing.md, fontStyle: "italic", lineHeight: 16 },
  modeRow: { flexDirection: "row", gap: spacing.sm, marginBottom: spacing.md },
  modeChip: { flex: 1, paddingVertical: 10, alignItems: "center", borderRadius: 10 },
  lbl: { fontSize: 11, fontWeight: "700", letterSpacing: 0.5, marginTop: spacing.sm, marginBottom: 4, textTransform: "uppercase" },
  input: { borderWidth: 1, borderRadius: radius.sm, paddingHorizontal: spacing.md, paddingVertical: 10, fontSize: 15 },
  actionBtn: { flexDirection: "row", gap: 8, alignItems: "center", justifyContent: "center", paddingVertical: 12, borderRadius: radius.md, marginTop: spacing.md },
  actionBtnOutline: { flexDirection: "row", gap: 8, alignItems: "center", justifyContent: "center", paddingVertical: 12, borderRadius: radius.md, marginTop: spacing.sm, borderWidth: 1 },
  actionText: { color: "#FFFFFF", fontWeight: "700", fontSize: 14 },
  signedInRow: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: spacing.md, borderBottomWidth: StyleSheet.hairlineWidth, marginBottom: spacing.md },
  signedInLbl: { fontSize: 10, fontWeight: "700", letterSpacing: 0.5 },
  signedInEmail: { fontSize: 14, fontWeight: "700", marginTop: 1 },
  linkText: { fontSize: 13, fontWeight: "700" },
  warn: { fontSize: 11, marginTop: spacing.sm, fontStyle: "italic" },
  msg: { fontSize: 12, marginTop: spacing.md, fontWeight: "600" },
});
