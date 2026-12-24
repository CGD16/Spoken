import { Feather } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, StyleSheet, TextInput, View } from "react-native";
import { useTranslation } from "react-i18next";
import { useTheme } from "@/hooks/useTheme";

type Props = {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
};

export default function SearchField({ value, onChange, placeholder }: Props) {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const [focused, setFocused] = useState(false);

  return (
    <View
      style={[
        styles.container,
        {
          borderColor: focused ? theme.primary : theme.border,
          backgroundColor: theme.inputBg,
        },
      ]}
    >
      <Feather name="search" size={18} color={theme.textMuted} />
      <TextInput
        style={[styles.input, { color: theme.text }]}
        value={value}
        onChangeText={onChange}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholder={placeholder}
        placeholderTextColor={theme.textPlaceholder}
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
      />
      {value !== "" && (
        <Pressable
          onPress={() => onChange("")}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={t("search.clear")}
        >
          <Feather name="x" size={18} color={theme.textMuted} />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
  },
  input: {
    flex: 1,
    minWidth: 0, // sonst schrumpft das Feld im Web nicht mit
    // Fokus zeigt der Rahmen des ganzen Feldes. Ohne outlineStyle ignoriert
    // Chrome die Breite.
    outlineStyle: "solid",
    outlineWidth: 0,
    paddingVertical: 12,
    fontSize: 15,
  },
});
