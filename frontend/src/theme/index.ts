// Theme tokens for NurseDuty Payroll Pro
import { useColorScheme } from "react-native";
import { useAppStore } from "@/src/store/app-store";

export interface ThemeTokens {
  // surfaces
  bg: string;
  bgSecondary: string;
  bgTertiary: string;
  bgInverse: string;
  // text
  text: string;
  textSecondary: string;
  textTertiary: string;
  textInverse: string;
  // accents
  brand: string;
  success: string;
  warning: string;
  error: string;
  info: string;
  // borders
  border: string;
  borderStrong: string;
  divider: string;
  // utility
  overlay: string;
  ripple: string;
}

export const darkTheme: ThemeTokens = {
  bg: "#000000",
  bgSecondary: "#141414",
  bgTertiary: "#262626",
  bgInverse: "#FFFFFF",
  text: "#FFFFFF",
  textSecondary: "#E0E0E0",
  textTertiary: "#9E9E9E",
  textInverse: "#000000",
  brand: "#2962FF",
  success: "#1E8E3E",
  warning: "#F9A826",
  error: "#E5342B",
  info: "#4A90E2",
  border: "#262626",
  borderStrong: "#404040",
  divider: "#1A1A1A",
  overlay: "rgba(0,0,0,0.7)",
  ripple: "rgba(255,255,255,0.08)",
};

export const lightTheme: ThemeTokens = {
  bg: "#F5F5F5",
  bgSecondary: "#FFFFFF",
  bgTertiary: "#EBEBEB",
  bgInverse: "#000000",
  text: "#0A0A0A",
  textSecondary: "#1A1A1A",
  textTertiary: "#666666",
  textInverse: "#FFFFFF",
  brand: "#2962FF",
  success: "#1E8E3E",
  warning: "#F9A826",
  error: "#E5342B",
  info: "#4A90E2",
  border: "#E0E0E0",
  borderStrong: "#BDBDBD",
  divider: "#EBEBEB",
  overlay: "rgba(0,0,0,0.5)",
  ripple: "rgba(0,0,0,0.08)",
};

export function useTheme(): ThemeTokens {
  const system = useColorScheme();
  const themePref = useAppStore((s) => s.settings.theme);
  const effective = themePref === "light" ? "light" : themePref === "dark" ? "dark" : system;
  return effective === "light" ? lightTheme : darkTheme;
}

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

export const radius = {
  sm: 6,
  md: 12,
  lg: 20,
  pill: 999,
};
