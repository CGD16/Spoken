import { useState } from "react";
import {
  Modal,
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { useTheme } from "@/hooks/useTheme";

type Props = {
  initialTags: string[];
  onSave: (tags: string[]) => void;
  onCancel: () => void;
};

export default function EditTagsDialog({
  initialTags,
  onSave,
  onCancel,
}: Props) {
  const { theme } = useTheme();
  const { t } = useTranslation();

  const [tags, setTags] = useState<string[]>(initialTags);
  const [newTag, setNewTag] = useState("");

  const withNewTag = () => {
    const trimmed = newTag.trim();
    return trimmed && !tags.includes(trimmed) ? [...tags, trimmed] : tags;
  };

  const addTag = () => {
    setTags(withNewTag());
    setNewTag("");
  };

  const removeTag = (tag: string) => {
    setTags(tags.filter((other) => other !== tag));
  };

  return (
    <Modal
      visible
      transparent
      animationType="fade"
      onRequestClose={onCancel}
    >
      <View style={[styles.backdrop, { backgroundColor: theme.backdrop }]}>
        <View style={[styles.dialog, { backgroundColor: theme.surface }]}>
          <Text style={[styles.title, { color: theme.text }]}>
            {t("edit.tags")}
          </Text>

          <View style={styles.tagRow}>
            {tags.map((tag) => (
              <View
                key={tag}
                style={[styles.tagChip, { backgroundColor: theme.tagBg }]}
              >
                <Text style={[styles.tagChipText, { color: theme.tagText }]}>
                  {tag}
                </Text>
                <Pressable onPress={() => removeTag(tag)} hitSlop={8}>
                  <Feather name="x" size={14} color={theme.textMuted} />
                </Pressable>
              </View>
            ))}
            {tags.length === 0 && (
              <Text style={[styles.emptyText, { color: theme.textSubtle }]}>
                {t("edit.noTags")}
              </Text>
            )}
          </View>

          <View style={styles.addRow}>
            <TextInput
              style={[
                styles.input,
                {
                  borderColor: theme.border,
                  backgroundColor: theme.inputBg,
                  color: theme.text,
                },
              ]}
              value={newTag}
              onChangeText={setNewTag}
              placeholder={t("edit.newTag")}
              placeholderTextColor={theme.textPlaceholder}
              onSubmitEditing={addTag}
            />
            <Pressable
              style={({ hovered }) => [
                styles.addButton,
                { backgroundColor: theme.primary },
                hovered && { backgroundColor: theme.primaryHover },
              ]}
              onPress={addTag}
            >
              <Feather name="plus" size={18} color="#fff" />
            </Pressable>
          </View>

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
              onPress={() => onSave(withNewTag())}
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
    maxWidth: 360,
    gap: 14,
  },
  title: { fontSize: 17, fontWeight: "700" },
  tagRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  tagChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderRadius: 14,
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  tagChipText: { fontSize: 13, fontWeight: "600" },
  emptyText: { fontSize: 13, fontStyle: "italic" },
  addRow: { flexDirection: "row", gap: 8 },
  input: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
    fontSize: 14,
  },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 10,
    marginTop: 4,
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
