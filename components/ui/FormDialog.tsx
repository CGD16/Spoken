import { useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useTranslation } from "react-i18next";
import { useTheme } from "@/hooks/useTheme";

type Field = {
  key: string;
  placeholder: string;
  initialValue?: string;
  minLength?: number;
  multiline?: boolean;
  secure?: boolean;
};

type Props = {
  title: string;
  fields: Field[];
  error?: string | null;
  busy?: boolean;
  onSave: (values: Record<string, string>) => void;
  onCancel: () => void;
  onDelete?: () => void;
};

/** Dialog mit mehreren Eingaben. Nur bei Bedarf mounten, dann startet er frisch. */
export default function FormDialog({
  title,
  fields,
  error,
  busy = false,
  onSave,
  onCancel,
  onDelete,
}: Props) {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(fields.map((f) => [f.key, f.initialValue ?? ""])),
  );
  const isValid = fields.every(
    (f) => values[f.key].trim().length >= (f.minLength ?? 1),
  );
  const canSave = isValid && !busy;

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onCancel}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={[styles.backdrop, { backgroundColor: theme.backdrop }]}
      >
        <View style={[styles.dialog, { backgroundColor: theme.surface }]}>
          <Text style={[styles.title, { color: theme.text }]}>{title}</Text>
          {fields.map((field, index) => (
            <TextInput
              key={field.key}
              style={[
                styles.input,
                field.multiline && styles.multiline,
                {
                  borderColor: theme.border,
                  backgroundColor: theme.inputBg,
                  color: theme.text,
                },
              ]}
              value={values[field.key]}
              onChangeText={(text) =>
                setValues((prev) => ({ ...prev, [field.key]: text }))
              }
              placeholder={field.placeholder}
              placeholderTextColor={theme.textPlaceholder}
              autoFocus={index === 0}
              multiline={field.multiline}
              secureTextEntry={field.secure}
              autoCapitalize={field.secure ? "none" : "sentences"}
            />
          ))}
          {error && <Text style={{ color: theme.danger }}>{error}</Text>}
          <View style={styles.buttons}>
            {onDelete && (
              <Pressable style={styles.button} onPress={onDelete}>
                <Text style={[styles.buttonText, { color: theme.danger }]}>
                  {t("common.delete")}
                </Text>
              </Pressable>
            )}
            <View style={styles.spacer} />
            <Pressable style={styles.button} onPress={onCancel}>
              <Text style={[styles.buttonText, { color: theme.textMuted }]}>
                {t("common.cancel")}
              </Text>
            </Pressable>
            <Pressable
              style={[
                styles.button,
                { backgroundColor: theme.primary },
                !canSave && styles.disabled,
              ]}
              disabled={!canSave}
              onPress={() => onSave(values)}
            >
              <Text style={[styles.buttonText, styles.saveText]}>
                {t("common.save")}
              </Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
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
    maxWidth: 420,
    gap: 12,
  },
  title: { fontSize: 17, fontWeight: "700" },
  input: { borderWidth: 1, borderRadius: 10, padding: 12, fontSize: 15 },
  multiline: { minHeight: 100, maxHeight: 220, textAlignVertical: "top" },
  buttons: { flexDirection: "row", gap: 6, marginTop: 8 },
  spacer: { flex: 1 },
  button: { paddingVertical: 10, paddingHorizontal: 14, borderRadius: 8 },
  buttonText: { fontSize: 14, fontWeight: "600" },
  saveText: { color: "#fff" },
  disabled: { opacity: 0.5 },
});
