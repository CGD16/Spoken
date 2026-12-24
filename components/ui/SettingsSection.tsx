import { Feather } from "@expo/vector-icons";
import { Children, type ReactNode } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { useTheme } from "@/hooks/useTheme";

type IconName = keyof typeof Feather.glyphMap;

/** Karte mit Überschrift; trennt ihre Zeilen durch Linien */
export function SettingsSection({
  title,
  hint,
  children,
}: {
  title: string;
  hint?: string;
  children: ReactNode;
}) {
  const { theme } = useTheme();
  return (
    <View style={styles.section}>
      <Text style={[styles.title, { color: theme.textSubtle }]}>{title}</Text>
      <View
        style={[
          styles.card,
          { backgroundColor: theme.surface, borderColor: theme.border },
        ]}
      >
        {Children.toArray(children).map((child, index) => (
          <View key={index}>
            {index > 0 && (
              <View
                style={[styles.divider, { backgroundColor: theme.selectionBg }]}
              />
            )}
            {child}
          </View>
        ))}
      </View>
      {hint && (
        <Text style={[styles.hint, { color: theme.textMuted }]}>{hint}</Text>
      )}
    </View>
  );
}

type RowProps = {
  icon: IconName;
  label: string;
  value?: string;
  destructive?: boolean;
  disabled?: boolean;
  /** Ohne onPress ist die Zeile nur eine Anzeige */
  onPress?: () => void;
  /** Ersetzt Wert und Pfeil, z. B. durch einen Schalter */
  right?: ReactNode;
};

export function SettingsRow({
  icon,
  label,
  value,
  destructive = false,
  disabled = false,
  onPress,
  right,
}: RowProps) {
  const { theme } = useTheme();
  const color = destructive ? theme.danger : theme.text;
  // Auf dem Handy ist neben der Seitenleiste kein Platz für beides nebeneinander
  const isNarrow = useWindowDimensions().width < 768;

  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress || disabled}
      accessibilityRole={onPress ? "button" : undefined}
      style={({ pressed, hovered }) => [
        styles.row,
        isNarrow && styles.rowNarrow,
        (pressed || hovered) && { backgroundColor: theme.selectionBg },
        disabled && styles.disabled,
      ]}
    >
      <Feather name={icon} size={20} color={color} />
      <View style={[styles.texts, !isNarrow && styles.textsWide]}>
        <Text style={[styles.label, { color }]}>{label}</Text>
        {value !== undefined && (
          <Text style={[styles.value, { color: theme.textMuted }]}>
            {value}
          </Text>
        )}
      </View>
      {right ??
        (onPress && !destructive && (
          <Feather name="chevron-right" size={18} color={theme.textSubtle} />
        ))}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  section: { marginBottom: 20 },
  title: {
    fontSize: 14,
    fontWeight: "600",
    textTransform: "uppercase",
    marginBottom: 8,
    marginLeft: 4,
  },
  card: { borderRadius: 12, borderWidth: 1, overflow: "hidden" },
  divider: { height: 1 },
  hint: { fontSize: 13, lineHeight: 18, marginTop: 6, marginHorizontal: 4 },
  row: { flexDirection: "row", alignItems: "center", gap: 12, padding: 16 },
  disabled: { opacity: 0.5 },
  rowNarrow: { paddingVertical: 12, paddingHorizontal: 14 },
  texts: { flex: 1, gap: 2 },
  textsWide: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  label: { fontSize: 15, fontWeight: "500", flexShrink: 1 },
  value: { fontSize: 13, flexShrink: 1 },
});
