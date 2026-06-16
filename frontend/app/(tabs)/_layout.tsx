import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { View, StyleSheet, Platform } from "react-native";
import { LinearGradient } from "expo-linear-gradient";

import { useTheme } from "@/src/theme";

function CenterIcon({ focused, color }: { focused: boolean; color: string }) {
  if (focused) {
    return (
      <LinearGradient
        colors={["#E5342B", "#F9A826", "#1E8E3E", "#2962FF", "#7C4DFF"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.rainbowPill}
      >
        <View style={styles.rainbowInner}>
          <Ionicons name="calendar" size={22} color="#FFFFFF" />
        </View>
      </LinearGradient>
    );
  }
  return <Ionicons name="calendar-outline" size={24} color={color} />;
}

export default function TabsLayout() {
  const theme = useTheme();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarActiveTintColor: theme.text,
        tabBarInactiveTintColor: theme.textTertiary,
        tabBarStyle: {
          backgroundColor: theme.bgSecondary,
          borderTopColor: theme.border,
          borderTopWidth: StyleSheet.hairlineWidth,
          height: Platform.OS === "ios" ? 84 : 64,
          paddingTop: 8,
          paddingBottom: Platform.OS === "ios" ? 24 : 8,
        },
      }}
    >
      <Tabs.Screen
        name="bills"
        options={{
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? "receipt" : "receipt-outline"} size={22} color={color} />
          ),
          tabBarButtonTestID: "tab-bills",
        }}
      />
      <Tabs.Screen
        name="pay"
        options={{
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? "wallet" : "wallet-outline"} size={22} color={color} />
          ),
          tabBarButtonTestID: "tab-pay",
        }}
      />
      <Tabs.Screen
        name="calendar"
        options={{
          tabBarIcon: ({ color, focused }) => <CenterIcon focused={focused} color={color} />,
          tabBarButtonTestID: "tab-calendar",
        }}
      />
      <Tabs.Screen
        name="reminders"
        options={{
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? "notifications" : "notifications-outline"} size={22} color={color} />
          ),
          tabBarButtonTestID: "tab-reminders",
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? "settings" : "settings-outline"} size={22} color={color} />
          ),
          tabBarButtonTestID: "tab-settings",
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  rainbowPill: {
    width: 56,
    height: 36,
    borderRadius: 18,
    padding: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  rainbowInner: {
    flex: 1,
    width: "100%",
    borderRadius: 16,
    backgroundColor: "#000",
    alignItems: "center",
    justifyContent: "center",
  },
});
