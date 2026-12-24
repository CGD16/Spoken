import { Feather } from "@expo/vector-icons";
import { useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SettingsRow } from "@/components/ui/SettingsSection";
import { useTheme } from "@/hooks/useTheme";

export type SelectOption<T extends string> = {
  label: string;
  value: T;
  color?: string;
};

type Props<T extends string> = {
  icon: keyof typeof Feather.glyphMap;
  label: string;
  options: SelectOption<T>[];
  selected: T;
  onSelect: (value: T) => void;
};

/** Zeigt den gewählten Wert und öffnet beim Antippen die Auswahl. */
export default function SelectRow<T extends string>({
  icon,
  label,
  options,
  selected,
  onSelect,
}: Props<T>) {
  const { theme } = useTheme();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <>
      <SettingsRow
        icon={icon}
        label={label}
        value={options.find((option) => option.value === selected)?.label}
        onPress={() => setOpen(true)}
      />
      <Modal
        visible={open}
        transparent
        animationType="fade"
        onRequestClose={close}
      >
        <Pressable
          style={[styles.backdrop, { backgroundColor: theme.backdrop }]}
          onPress={close}
        >
          <Pressable
            style={[styles.dialog, { backgroundColor: theme.surface }]}
            onPress={(e) => e.stopPropagation()}
          >
            <Text style={[styles.title, { color: theme.text }]}>{label}</Text>
            <ScrollView>
              {options.map((option) => {
                const isSelected = option.value === selected;
                return (
                  <Pressable
                    key={option.value}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: isSelected }}
                    style={({ hovered }) => [
                      styles.option,
                      (isSelected || hovered) && {
                        backgroundColor: theme.selectionBg,
                      },
                    ]}
                    onPress={() => {
                      close();
                      onSelect(option.value);
                    }}
                  >
                    {option.color && (
                      <View
                        style={[styles.dot, { backgroundColor: option.color }]}
                      />
                    )}
                    <Text style={[styles.label, { color: theme.text }]}>
                      {option.label}
                    </Text>
                    {isSelected && (
                      <Feather name="check" size={18} color={theme.primary} />
                    )}
                  </Pressable>
                );
              })}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  dialog: {
    borderRadius: 16,
    padding: 12,
    width: "100%",
    maxWidth: 380,
    maxHeight: "80%",
  },
  title: { fontSize: 17, fontWeight: "700", padding: 8, paddingBottom: 12 },
  option: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 12,
    borderRadius: 10,
  },
  dot: { width: 20, height: 20, borderRadius: 10 },
  label: { flex: 1, fontSize: 15, fontWeight: "500" },
});
