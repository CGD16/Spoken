import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import {
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useTranslation } from "react-i18next";
import { PRIVACY_POLICY_URL } from "@/constants/config";
import { useTheme } from "@/hooks/useTheme";

const SECTIONS = ["storage", "transcription", "ai", "device", "deletion"] as const;

export default function PrivacyScreen() {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const router = useRouter();

  return (
    <ScrollView
      style={{ backgroundColor: theme.background }}
      contentContainerStyle={styles.container}
    >
      <Pressable
        onPress={() =>
          router.canGoBack() ? router.back() : router.replace("/settings")
        }
        style={styles.back}
        hitSlop={8}
        accessibilityRole="button"
      >
        <Feather name="arrow-left" size={20} color={theme.primary} />
        <Text style={{ color: theme.primary }}>{t("common.back")}</Text>
      </Pressable>
      <Text style={[styles.title, { color: theme.text }]}>
        {t("privacy.title")}
      </Text>
      {SECTIONS.map((key) => (
        <View key={key} style={styles.section}>
          <Text style={[styles.heading, { color: theme.text }]}>
            {t(`privacy.${key}.title`)}
          </Text>
          <Text style={[styles.body, { color: theme.textMuted }]}>
            {t(`privacy.${key}.text`)}
          </Text>
        </View>
      ))}
      {PRIVACY_POLICY_URL !== "" && (
        <Pressable
          accessibilityRole="link"
          onPress={() => Linking.openURL(PRIVACY_POLICY_URL)}
        >
          <Text style={{ color: theme.primary }}>{t("privacy.link")}</Text>
        </Pressable>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, gap: 16 },
  back: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 6,
  },
  title: { fontSize: 24, fontWeight: "bold" },
  section: { gap: 4 },
  heading: { fontSize: 16, fontWeight: "600" },
  body: { fontSize: 15, lineHeight: 21 },
});
