import { Feather } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text } from "react-native";
import { useTheme } from "@/hooks/useTheme";

type IconName = keyof typeof Feather.glyphMap;

type Props = {
  label: string;
  onPress: () => void;
  icon?: IconName;
  trailingIcon?: IconName;
  count?: number;
  selected?: boolean;
};

export default function Chip({
  label,
  onPress,
  icon,
  trailingIcon,
  count,
  selected = false,
}: Props) {
  const { theme } = useTheme();
  const color = selected ? "#fff" : theme.text;
  const iconColor = selected ? "#fff" : theme.primary;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={[
        styles.chip,
        {
          backgroundColor: selected ? theme.primary : theme.surface,
          borderColor: selected ? theme.primary : theme.border,
        },
      ]}
    >
      {icon && <Feather name={icon} size={16} color={iconColor} />}
      <Text style={[styles.label, { color }]}>{label}</Text>
      {count !== undefined && (
        <Text style={[styles.count, { color }]}>{count}</Text>
      )}
      {trailingIcon && (
        <Feather name={trailingIcon} size={14} color={iconColor} />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderWidth: 1,
    borderRadius: 18,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  label: { fontSize: 13, fontWeight: "600" },
  count: { fontSize: 12, opacity: 0.8 },
});
