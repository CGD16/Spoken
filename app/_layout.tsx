import "react-native-reanimated";

import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from "@react-navigation/native";
import { Stack, usePathname, useRouter, type Href } from "expo-router";
import { StatusBar } from "expo-status-bar";
import {
  ActivityIndicator,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import SidebarNavigation from "@/components/navigation/SidebarNavigation";
import { LOGIN_ENABLED } from "@/constants/config";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import { SettingsProvider, useSettings } from "@/context/SettingsContext";
import { useTheme } from "@/hooks/useTheme";
import type { TabKey } from "@/types/navigation";

export const unstable_settings = {
  anchor: "(tabs)",
};

const TAB_TO_PATH = {
  notes: "/",
  categories: "/categories",
  tags: "/tags",
  favorites: "/favorites",
  settings: "/settings",
  trash: "/trash",
} as const satisfies Record<TabKey, Href>;

function getActiveTab(pathname: string): TabKey {
  const match = (Object.keys(TAB_TO_PATH) as TabKey[]).find(
    (tab) => TAB_TO_PATH[tab] === pathname,
  );
  return match ?? "notes";
}

function MainLayout() {
  const router = useRouter();
  const pathname = usePathname();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { theme, isDark } = useTheme();
  const { isLoading: settingsLoading } = useSettings();
  const { session, isLoading: authLoading } = useAuth();

  if (authLoading || settingsLoading) {
    return (
      <View style={[styles.center, { backgroundColor: theme.background }]}>
        <ActivityIndicator size="large" color={theme.primary} />
      </View>
    );
  }

  const canUseApp = !LOGIN_ENABLED || !!session;

  const openTab = (tab: TabKey) => {
    // Offene Detailseiten schließen, damit sich der Stack nicht aufbläht
    if (router.canDismiss()) router.dismissAll();
    router.navigate(TAB_TO_PATH[tab]);
  };

  const navigationTheme = isDark ? DarkTheme : DefaultTheme;

  return (
    <ThemeProvider
      value={{
        ...navigationTheme,
        colors: { ...navigationTheme.colors, background: theme.background },
      }}
    >
      <View
        style={[
          styles.container,
          {
            backgroundColor: theme.background,
            paddingTop: insets.top,
            paddingBottom: insets.bottom,
            paddingLeft: insets.left,
            paddingRight: insets.right,
          },
        ]}
      >
        <View style={styles.row}>
          {canUseApp && (
            <SidebarNavigation
              activeTab={getActiveTab(pathname)}
              onTabChange={openTab}
              isNarrow={width < 768}
            />
          )}
          <View style={styles.content}>
            <Stack screenOptions={{ headerShown: false }}>
              <Stack.Protected guard={canUseApp}>
                <Stack.Screen name="(tabs)" />
                <Stack.Screen name="note/[id]" />
              </Stack.Protected>
              <Stack.Protected guard={!canUseApp}>
                <Stack.Screen name="login" />
              </Stack.Protected>
            </Stack>
          </View>
        </View>
      </View>
      <StatusBar style={isDark ? "light" : "dark"} />
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <SettingsProvider>
      <AuthProvider>
        <MainLayout />
      </AuthProvider>
    </SettingsProvider>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  container: { flex: 1 },
  row: { flex: 1, flexDirection: "row" },
  content: { flex: 1 },
});
