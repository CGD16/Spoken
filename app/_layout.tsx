import "react-native-reanimated";

import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from "@react-navigation/native";
import {
  Stack,
  useGlobalSearchParams,
  usePathname,
  useRouter,
  type Href,
} from "expo-router";
import { BlurTargetView } from "expo-blur";
import { StatusBar } from "expo-status-bar";
import { useEffect, useRef, type ComponentRef } from "react";
import {
  ActivityIndicator,
  Platform,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import SidebarNavigation from "@/components/navigation/SidebarNavigation";
import { LOGIN_ENABLED } from "@/constants/config";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import { BlurTargetContext } from "@/context/BlurTargetContext";
import { SettingsProvider, useSettings } from "@/context/SettingsContext";
import { useTheme } from "@/hooks/useTheme";
import { purgeTrash } from "@/lib/notes";
import { loadPending, loadSettings, prepareSync } from "@/lib/settings";
import type { TabKey } from "@/types/navigation";

export const unstable_settings = {
  anchor: "(tabs)",
};

const TAB_TO_PATH = {
  notes: "/",
  categories: "/categories",
  tags: "/tags",
  favorites: "/favorites",
  templates: "/templates",
  settings: "/settings",
  trash: "/trash",
} as const satisfies Record<TabKey, Href>;

function getActiveTab(pathname: string): TabKey {
  if (pathname === "/privacy") return "settings";
  const match = (Object.keys(TAB_TO_PATH) as TabKey[]).find(
    (tab) => TAB_TO_PATH[tab] === pathname,
  );
  return match ?? "notes";
}

function MainLayout() {
  const router = useRouter();
  const pathname = usePathname();
  const { template } = useGlobalSearchParams<{ template?: string }>();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const blurTarget = useRef<ComponentRef<typeof View>>(null);
  const { theme, isDark } = useTheme();
  const { isLoading: settingsLoading } = useSettings();
  const { session, isLoading: authLoading } = useAuth();

  // Nur beim Start und nach dem Anmelden, nicht beim Ändern der Frist: Sonst
  // würde ein versehentlicher Tipp auf "7 Tage" sofort Notizen löschen.
  const userId = session?.user.id;
  useEffect(() => {
    if (!userId) return;
    // Die Frist aus dem Konto zählt: Eine veraltete auf diesem Gerät könnte zu
    // früh löschen. Ohne Verbindung bleibt alles liegen.
    Promise.all([prepareSync(userId), loadSettings(), loadPending()])
      .then(([merge, local, pending]) => merge(local, pending))
      .then(({ settings }) => purgeTrash(settings.trashRetention))
      .catch((err) => console.error("Fehler beim Leeren des Papierkorbs:", err));
  }, [userId]);

  if (authLoading || settingsLoading) {
    return (
      <View style={[styles.center, { backgroundColor: theme.background }]}>
        <ActivityIndicator size="large" color={theme.primary} />
      </View>
    );
  }

  const canUseApp = !LOGIN_ENABLED || !!session;

  const isNarrow = width < 768;
  const isDrawer = isNarrow && Platform.OS !== "web";

  const open = (href: Href) => {
    // Offene Detailseiten schließen, damit sich der Stack nicht aufbläht
    if (router.canDismiss()) router.dismissAll();
    router.navigate(href);
  };

  const navigationTheme = isDark ? DarkTheme : DefaultTheme;

  return (
    <ThemeProvider
      value={{
        ...navigationTheme,
        colors: { ...navigationTheme.colors, background: theme.background },
      }}
    >
      <BlurTargetContext.Provider value={blurTarget}>
        {/* Ohne diese Farbe würden beim Weichzeichnen im Browser die Ränder
            weiß durchscheinen */}
        <View
          style={[styles.container, { backgroundColor: theme.background }]}
        >
          <BlurTargetView ref={blurTarget} style={styles.container}>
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
              <View style={isDrawer ? styles.column : styles.row}>
                {canUseApp && (
                  <SidebarNavigation
                    activeTab={getActiveTab(pathname)}
                    activeTemplateId={template}
                    onTabChange={(tab) => open(TAB_TO_PATH[tab])}
                    onOpenTemplate={(id) =>
                      open({ pathname: "/templates", params: { template: id } })
                    }
                    isNarrow={isNarrow}
                    isDrawer={isDrawer}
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
                    <Stack.Screen name="privacy" />
                    <Stack.Screen name="reset-password" />
                  </Stack>
                </View>
              </View>
            </View>
          </BlurTargetView>
        </View>
      </BlurTargetContext.Provider>
      <StatusBar style={isDark ? "light" : "dark"} />
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <SettingsProvider>
        <MainLayout />
      </SettingsProvider>
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  container: { flex: 1 },
  row: { flex: 1, flexDirection: "row" },
  column: { flex: 1 },
  content: { flex: 1 },
});
