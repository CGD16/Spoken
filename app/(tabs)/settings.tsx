import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Switch,
  TouchableOpacity,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { useSettings } from "@/context/SettingsContext";
import { useTheme } from "@/hooks/useTheme";

type Option<T extends string> = { label: string; value: T; color?: string };

function OptionGroup<T extends string>({
  title,
  options,
  selected,
  onSelect,
}: {
  title: string;
  options: Option<T>[];
  selected: T;
  onSelect: (value: T) => void;
}) {
  const { theme } = useTheme();

  return (
    <>
      <Text style={[styles.sectionTitle, { color: theme.textSubtle }]}>
        {title}
      </Text>
      <View
        style={[
          styles.card,
          { backgroundColor: theme.surface, borderColor: theme.border },
        ]}
      >
        {options.map((item, index) => (
          <View key={item.value}>
            {index > 0 && (
              <View
                style={[styles.divider, { backgroundColor: theme.selectionBg }]}
              />
            )}
            <TouchableOpacity
              style={[
                styles.row,
                selected === item.value && {
                  backgroundColor: theme.selectionBg,
                },
              ]}
              onPress={() => onSelect(item.value)}
            >
              <View style={styles.rowLeft}>
                {item.color && (
                  <View
                    style={[
                      styles.colorIndicator,
                      { backgroundColor: item.color },
                    ]}
                  />
                )}
                <Text style={[styles.rowLabel, { color: theme.text }]}>
                  {item.label}
                </Text>
              </View>
              {selected === item.value && (
                <Feather name="check" size={18} color={theme.primary} />
              )}
            </TouchableOpacity>
          </View>
        ))}
      </View>
    </>
  );
}

export default function SettingsScreen() {
  const { t } = useTranslation();
  const { theme, isDark } = useTheme();
  const { themeName, language, dateFormat, timeFormat, updateSetting } =
    useSettings();

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.background }]}
      contentContainerStyle={styles.content}
    >
      <Text style={[styles.header, { color: theme.text }]}>
        {t("settings.title")}
      </Text>

      <Text style={[styles.sectionTitle, { color: theme.textSubtle }]}>
        {t("settings.appearance")}
      </Text>
      <View
        style={[
          styles.card,
          { backgroundColor: theme.surface, borderColor: theme.border },
        ]}
      >
        <View style={styles.row}>
          <View style={styles.rowLeft}>
            <Feather name="moon" size={20} color={theme.text} />
            <Text style={[styles.rowLabel, { color: theme.text }]}>
              {t("settings.darkMode")}
            </Text>
          </View>
          <Switch
            value={isDark}
            onValueChange={(value) => updateSetting("darkMode", value)}
            trackColor={{ false: "#CBD5E1", true: theme.primary }}
            thumbColor="#FFFFFF"
          />
        </View>
      </View>

      <OptionGroup
        title={t("settings.colorTheme")}
        selected={themeName}
        onSelect={(value) => updateSetting("themeName", value)}
        options={[
          { label: t("settings.themes.blue"), value: "blue", color: "#2f95dc" },
          { label: t("settings.themes.pink"), value: "pink", color: "#e64980" },
          { label: t("settings.themes.green"), value: "green", color: "#2b8a3e" },
          { label: t("settings.themes.red"), value: "red", color: "#e03131" },
          { label: t("settings.themes.yellow"), value: "yellow", color: "#f59f00" },
          { label: t("settings.themes.violet"), value: "violet", color: "#9c36b5" },
        ]}
      />

      <OptionGroup
        title={t("settings.language")}
        selected={language}
        onSelect={(value) => updateSetting("language", value)}
        options={[
          { label: t("settings.languages.de"), value: "de" },
          { label: t("settings.languages.en"), value: "en" },
        ]}
      />

      <OptionGroup
        title={t("settings.dateFormat")}
        selected={dateFormat}
        onSelect={(value) => updateSetting("dateFormat", value)}
        options={[
          { label: t("settings.dateFormats.ddmmyyyy"), value: "DD.MM.YYYY" },
          { label: t("settings.dateFormats.yyyymmdd"), value: "YYYY-MM-DD" },
          { label: t("settings.dateFormats.mmddyyyy"), value: "MM/DD/YYYY" },
        ]}
      />

      <OptionGroup
        title={t("settings.timeFormat")}
        selected={timeFormat}
        onSelect={(value) => updateSetting("timeFormat", value)}
        options={[
          { label: t("settings.timeFormats.24h"), value: "24h" },
          { label: t("settings.timeFormats.12h"), value: "12h" },
        ]}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, paddingBottom: 40 },
  header: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "600",
    textTransform: "uppercase",
    marginBottom: 8,
    marginTop: 12,
    marginLeft: 4,
  },
  card: {
    borderRadius: 12,
    borderWidth: 1,
    overflow: "hidden",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
  },
  rowLeft: { flexDirection: "row", alignItems: "center", gap: 12 },
  rowLabel: { fontSize: 15, fontWeight: "500" },
  colorIndicator: {
    width: 20,
    height: 20,
    borderRadius: 10,
  },
  divider: { height: 1 },
});
