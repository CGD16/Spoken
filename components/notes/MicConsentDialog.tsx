import { Feather } from "@expo/vector-icons";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import GlassModal from "@/components/ui/GlassModal";
import { useTheme } from "@/hooks/useTheme";
import type { MicPermission } from "@/types/settings";

type Props = {
  visible: boolean;
  /** null: nicht erlaubt */
  onAnswer: (choice: MicPermission | null) => void;
};

const CHOICES = [
  { value: "always", icon: "check-circle", label: "mic.allowAlways" },
  { value: "session", icon: "clock", label: "mic.allowSession" },
  { value: "ask", icon: "mic", label: "mic.allowOnce" },
  { value: null, icon: "mic-off", label: "mic.deny" },
] as const;

export default function MicConsentDialog({ visible, onAnswer }: Props) {
  const { t } = useTranslation();
  const { theme } = useTheme();

  return (
    <GlassModal visible={visible} onClose={() => onAnswer(null)}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.title, { color: theme.text }]}>
          {t("mic.title")}
        </Text>
        <Text style={[styles.hint, { color: theme.textMuted }]}>
          {t("mic.hint")}
        </Text>
        {CHOICES.map(({ value, icon, label }) => (
          <Pressable
            key={label}
            accessibilityRole="button"
            onPress={() => onAnswer(value)}
          >
            {({ hovered }) => (
              <View
                style={[
                  styles.option,
                  hovered && { backgroundColor: theme.hoverBg },
                ]}
              >
                <Feather
                  name={icon}
                  size={20}
                  color={value ? theme.primary : theme.textMuted}
                />
                <Text
                  style={[
                    styles.optionText,
                    { color: value ? theme.text : theme.textMuted },
                  ]}
                >
                  {t(label)}
                </Text>
              </View>
            )}
          </Pressable>
        ))}
      </ScrollView>
    </GlassModal>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 4 },
  // Rechts bleibt Platz für das x
  title: {
    fontSize: 17,
    fontWeight: "700",
    paddingLeft: 12,
    paddingRight: 36,
    paddingTop: 4,
  },
  hint: {
    fontSize: 13,
    lineHeight: 18,
    paddingHorizontal: 12,
    paddingBottom: 8,
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 12,
    borderRadius: 12,
  },
  optionText: { flexShrink: 1, fontSize: 14, fontWeight: "500" },
});
