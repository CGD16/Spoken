import { useState } from "react";
import {
  Modal,
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
} from "react-native";
import { useTranslation } from "react-i18next";
import { useTheme } from "@/hooks/useTheme";

type Props = {
  title: string;
  placeholder: string;
  initialValue: string;
  multiline?: boolean;
  onSave: (value: string) => void;
  onCancel: () => void;
};

export default function EditTextDialog({
  title,
  placeholder,
  initialValue,
  multiline = false,
  onSave,
  onCancel,
}: Props) {
  const { theme } = useTheme();
  const { t } = useTranslation();

  const [value, setValue] = useState(initialValue);

  return (
    <Modal
      visible
      transparent
      animationType="fade"
      onRequestClose={onCancel}
    >
      <View style={[styles.backdrop, { backgroundColor: theme.backdrop }]}>
        <View
          style={[
            styles.dialog,
            multiline && styles.wideDialog,
            { backgroundColor: theme.surface },
          ]}
        >
          <Text style={[styles.title, { color: theme.text }]}>{title}</Text>
          <TextInput
            style={[
              styles.input,
              multiline && styles.multilineInput,
              {
                borderColor: theme.border,
                backgroundColor: theme.inputBg,
                color: theme.text,
              },
            ]}
            value={value}
            onChangeText={setValue}
            autoFocus
            placeholder={placeholder}
            multiline={multiline}
            placeholderTextColor={theme.textPlaceholder}
          />
          <View style={styles.buttonRow}>
            <Pressable
              style={({ hovered }) => [
                styles.cancelButton,
                hovered && { backgroundColor: theme.selectionBg },
              ]}
              onPress={onCancel}
            >
              <Text style={[styles.cancelText, { color: theme.textMuted }]}>
                {t("common.cancel")}
              </Text>
            </Pressable>
            <Pressable
              style={({ hovered }) => [
                styles.confirmButton,
                { backgroundColor: theme.primary },
                hovered && { backgroundColor: theme.primaryHover },
              ]}
              onPress={() => value.trim() && onSave(value.trim())}
            >
              <Text style={styles.confirmText}>{t("common.save")}</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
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
    padding: 20,
    width: "100%",
    maxWidth: 340,
    gap: 12,
  },
  wideDialog: { maxWidth: 480 },
  title: { fontSize: 17, fontWeight: "700" },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    fontSize: 15,
  },
  multilineInput: {
    minHeight: 140,
    maxHeight: 300,
    textAlignVertical: "top",
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 10,
    marginTop: 8,
  },
  cancelButton: { paddingVertical: 10, paddingHorizontal: 16, borderRadius: 8 },
  cancelText: { fontSize: 14, fontWeight: "600" },
  confirmButton: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  confirmText: { fontSize: 14, fontWeight: "700", color: "#fff" },
});
