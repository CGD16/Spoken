import { useEffect, useState } from "react";
import {
  BackHandler,
  View,
  Text,
  Pressable,
  ScrollView,
  StyleSheet,
} from "react-native";
import { BlurView } from "expo-blur";
import { Feather } from "@expo/vector-icons";
import Animated, {
  useAnimatedStyle,
  withTiming,
  useSharedValue,
} from "react-native-reanimated";
import { useTranslation } from "react-i18next";
import TemplateDialog from "@/components/templates/TemplateDialog";
import { useSettings } from "@/context/SettingsContext";
import { useTheme } from "@/hooks/useTheme";
import type { TabKey } from "@/types/navigation";

type NavItem = {
  key: TabKey;
  icon: keyof typeof Feather.glyphMap;
};

// Schlanke Array-Definition ohne doppelte oder unschöne Strings
const MAIN_ITEMS: NavItem[] = [
  { key: "notes", icon: "file-text" },
  { key: "categories", icon: "grid" },
  { key: "tags", icon: "tag" },
  { key: "favorites", icon: "star" },
  { key: "templates", icon: "bookmark" },
  { key: "trash", icon: "trash-2" },
];

const FOOTER_ITEM: NavItem = {
  key: "settings",
  icon: "settings",
};

type Props = {
  activeTab: TabKey;
  /** Auf der Vorlagen-Seite gewählte Vorlage */
  activeTemplateId?: string;
  onTabChange: (tab: TabKey) => void;
  onOpenTemplate: (id: string) => void;
  /** Schmaler Bildschirm: startet eingeklappt und legt sich über den Inhalt */
  isNarrow: boolean;
  /** Handy-App: ganz ausgeblendet, ein Menüknopf über dem Inhalt öffnet sie */
  isDrawer: boolean;
};

const EXPANDED_WIDTH = 240;
const COLLAPSED_WIDTH = 70;

export default function SidebarNavigation({
  activeTab,
  activeTemplateId,
  onTabChange,
  onOpenTemplate,
  isNarrow,
  isDrawer,
}: Props) {
  const { t } = useTranslation();
  const { theme, isDark } = useTheme();
  const { templates } = useSettings();
  const [templatesOpen, setTemplatesOpen] = useState(false);
  const [addingTemplate, setAddingTemplate] = useState(false);

  const [collapsed, setCollapsed] = useState(isNarrow);
  const width = useSharedValue(isNarrow ? COLLAPSED_WIDTH : EXPANDED_WIDTH);

  // Beim Drehen oder Ändern der Fenstergröße passend ein- oder ausklappen
  const [wasNarrow, setWasNarrow] = useState(isNarrow);
  if (isNarrow !== wasNarrow) {
    setWasNarrow(isNarrow);
    setCollapsed(isNarrow);
  }

  useEffect(() => {
    width.value = withTiming(collapsed ? COLLAPSED_WIDTH : EXPANDED_WIDTH, {
      duration: 250,
    });
  }, [collapsed, width]);

  const isOverlayOpen = isNarrow && !collapsed;
  // Die ausgeblendete Leiste schiebt sich fertig beschriftet herein
  const showLabels = isDrawer || !collapsed;

  // Android: Die Zurück-Taste schließt zuerst das Menü
  const isDrawerOpen = isDrawer && isOverlayOpen;
  useEffect(() => {
    if (!isDrawerOpen) return;
    const subscription = BackHandler.addEventListener(
      "hardwareBackPress",
      () => {
        setCollapsed(true);
        return true;
      },
    );
    return () => subscription.remove();
  }, [isDrawerOpen]);

  const selectTab = (tab: TabKey) => {
    if (isNarrow) setCollapsed(true);
    onTabChange(tab);
  };

  const openTemplate = (id: string) => {
    if (isNarrow) setCollapsed(true);
    onOpenTemplate(id);
  };

  // Eingeklappt ist kein Platz für die Liste; dann öffnet das Symbol die Seite
  const pressItem = (tab: TabKey) => {
    if (tab === "templates" && showLabels) setTemplatesOpen(!templatesOpen);
    else selectTab(tab);
  };

  const containerStyle = useAnimatedStyle(() => ({
    width: isDrawer ? EXPANDED_WIDTH : width.value,
    transform: [
      {
        // Dieselbe Animation wie beim Ausklappen, nur als Verschiebung
        translateX: isDrawer
          ? ((width.value - EXPANDED_WIDTH) * EXPANDED_WIDTH) /
            (EXPANDED_WIDTH - COLLAPSED_WIDTH)
          : 0,
      },
    ],
  }));

  const renderItem = (item: NavItem) => {
    const isActive = activeTab === item.key;
    const isNotesActive = isActive && item.key === "notes";

    return (
      <Pressable
        key={item.key}
        onPress={() => pressItem(item.key)}
        accessibilityRole="button"
        accessibilityLabel={t(`sidebar.${item.key}`)}
        accessibilityState={
          item.key === "templates" && showLabels
            ? { expanded: templatesOpen }
            : { selected: isActive }
        }
      >
        {({ hovered }) => {
          const iconColor = isDark
            ? isActive
              ? theme.primaryActive
              : hovered
                ? theme.primaryHover
                : theme.textMuted
            : isNotesActive
              ? theme.primaryActive
              : isActive || hovered
                ? theme.primaryHover
                : theme.textMuted;

          return (
            <View
              style={[
                styles.item,
                hovered &&
                  !isActive && {
                    backgroundColor: theme.hoverBg,
                    borderColor: theme.hoverBorder,
                  },
                isActive && {
                  backgroundColor: theme.activeBg,
                  borderColor: theme.activeBorder,
                },
                isNotesActive && {
                  backgroundColor: theme.notesActiveBg,
                  borderColor: theme.notesActiveBorder,
                },
              ]}
            >
              <Feather name={item.icon} size={20} color={iconColor} />
              {showLabels && (
                <Text
                  style={[
                    styles.itemLabel,
                    { color: theme.textMuted },
                    hovered && { color: theme.primaryHover, fontWeight: "600" },
                    isActive && {
                      color: theme.primaryActive,
                      fontWeight: "600",
                    },
                    isNotesActive && {
                      color: theme.primaryActive,
                      fontSize: 15,
                      fontWeight: "700",
                    },
                  ]}
                >
                  {t(`sidebar.${item.key}`)}
                </Text>
              )}
              {showLabels && item.key === "templates" && (
                <Feather
                  name={templatesOpen ? "chevron-down" : "chevron-right"}
                  size={18}
                  color={iconColor}
                  style={styles.chevron}
                />
              )}
            </View>
          );
        }}
      </Pressable>
    );
  };

  const renderSubItem = (
    key: string,
    icon: NavItem["icon"],
    label: string,
    onPress: () => void,
    isActive = false,
  ) => (
    <Pressable
      key={key}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: isActive }}
      style={({ hovered }) => [
        styles.subItem,
        hovered && { backgroundColor: theme.hoverBg },
        isActive && { backgroundColor: theme.activeBg },
      ]}
    >
      <Feather
        name={icon}
        size={16}
        color={isActive ? theme.primaryActive : theme.textMuted}
      />
      <Text
        numberOfLines={1}
        style={[
          styles.subItemLabel,
          { color: isActive ? theme.primaryActive : theme.textMuted },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );

  const templateItems = showLabels && templatesOpen && (
    <View key="template-items" style={styles.subItems}>
      {templates.map(({ id, name }) =>
        renderSubItem(
          id,
          "file-text",
          name,
          () => openTemplate(id),
          activeTab === "templates" && activeTemplateId === id,
        ),
      )}
      {renderSubItem("add", "plus", t("templates.add"), () =>
        setAddingTemplate(true),
      )}
    </View>
  );

  const menuButton = (
    <Pressable
      onPress={() => setCollapsed(!collapsed)}
      accessibilityRole="button"
      accessibilityLabel={t("sidebar.menu")}
      style={[styles.menuButton, { backgroundColor: theme.menuButtonBg }]}
    >
      <Feather name="menu" size={20} color={theme.primary} />
    </Pressable>
  );

  const sidebar = (
    <Animated.View
      style={[
        styles.container,
        {
          borderColor: theme.border,
          // Über dem Inhalt deckend, sonst scheint er durch
          backgroundColor: isNarrow ? theme.background : theme.sidebarBg,
        },
        containerStyle,
      ]}
    >
      <BlurView
        intensity={45}
        tint={isDark ? "dark" : "light"}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.inner}>
        <View style={styles.menuInSidebar}>{menuButton}</View>

        <ScrollView
          style={styles.navScroll}
          contentContainerStyle={styles.nav}
          showsVerticalScrollIndicator={false}
        >
          {MAIN_ITEMS.map((item) =>
            item.key === "templates"
              ? [renderItem(item), templateItems]
              : renderItem(item),
          )}
        </ScrollView>

        <View style={styles.footer}>{renderItem(FOOTER_ITEM)}</View>
      </View>
      {addingTemplate && (
        <TemplateDialog
          onClose={() => setAddingTemplate(false)}
          onSaved={({ id }) => openTemplate(id)}
        />
      )}
    </Animated.View>
  );

  if (!isNarrow) return sidebar;

  return (
    <>
      {isDrawer ? (
        <View style={styles.topBar}>{menuButton}</View>
      ) : (
        // Hält den Platz der eingeklappten Leiste frei
        <View style={{ width: COLLAPSED_WIDTH }} />
      )}
      <View
        style={[styles.overlay, isOverlayOpen && styles.overlayOpen]}
        // Geschlossen darf das Menü keine Tipps auf den Inhalt abfangen
        pointerEvents={isDrawer ? "box-none" : "auto"}
        accessibilityElementsHidden={isDrawer && collapsed}
        importantForAccessibility={
          isDrawer && collapsed ? "no-hide-descendants" : "auto"
        }
      >
        {isOverlayOpen && (
          <Pressable
            style={[
              StyleSheet.absoluteFill,
              { backgroundColor: theme.backdrop },
            ]}
            onPress={() => setCollapsed(true)}
          />
        )}
        {sidebar}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    height: "100%",
    borderRightWidth: 1,
    overflow: "hidden",
  },
  overlay: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    zIndex: 1,
  },
  overlayOpen: { right: 0 },
  inner: {
    flex: 1,
    paddingTop: 16,
    paddingHorizontal: 12,
  },
  menuButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  menuInSidebar: { marginBottom: 24 },
  topBar: { paddingHorizontal: 12, paddingTop: 8 },
  navScroll: { flex: 1 },
  nav: {
    gap: 4,
  },
  item: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "transparent",
  },
  itemLabel: {
    fontSize: 14,
    fontWeight: "500",
  },
  chevron: { marginLeft: "auto" },
  subItems: { gap: 2, paddingLeft: 20 },
  subItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
  },
  subItemLabel: { flexShrink: 1, fontSize: 14 },
  footer: {
    marginTop: 8,
    marginBottom: 16,
  },
});