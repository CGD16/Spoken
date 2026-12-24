import { Feather } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import { useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useTranslation } from "react-i18next";
import { MODE_ICONS, NOTE_MODES } from "@/constants/categories";
import { useSettings } from "@/context/SettingsContext";
import { useTheme } from "@/hooks/useTheme";
import type { NoteMode } from "@/types/note";

type Props = {
  visible: boolean;
  /** Neue Aufnahme: Schließen speichert sie ohne Umwandlung */
  isNewRecording: boolean;
  onDismiss: () => void;
  onSelect: (
    mode: NoteMode,
    customInstruction?: string,
    templateId?: string,
  ) => void;
};

export default function ModeActionSheet({
  visible,
  isNewRecording,
  onDismiss,
  onSelect,
}: Props) {
  const { theme, isDark } = useTheme();
  const { t } = useTranslation();
  const { templates } = useSettings();

  const [customMode, setCustomMode] = useState(false);
  const [customText, setCustomText] = useState("");

  const handlePress = (mode: NoteMode) => {
    if (mode === "custom") {
      setCustomMode(true);
      return;
    }
    onSelect(mode);
  };

  const submitCustom = () => {
    if (!customText.trim()) return;
    setCustomMode(false);
    onSelect("custom", customText.trim());
    setCustomText("");
  };

  const handleClose = () => {
    setCustomMode(false);
    onDismiss();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={handleClose}
    >
      <Pressable
        style={[styles.backdrop, { backgroundColor: theme.backdrop }]}
        onPress={handleClose}
      >
        <Pressable
          style={[
            styles.sheet,
            {
              backgroundColor: theme.sheetBackground,
              borderColor: theme.border,
            },
          ]}
          onPress={(e) => e.stopPropagation()}
        >
          <BlurView
            intensity={45}
            tint={isDark ? "dark" : "light"}
            style={StyleSheet.absoluteFill}
          />
          <ScrollView
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
          >
            {!customMode && (
              <>
                {NOTE_MODES.map((mode) => {
                  return (
                    <Pressable key={mode} onPress={() => handlePress(mode)}>
                      {({ hovered }) => (
                        <View
                          style={[
                            styles.option,
                            hovered && {
                              backgroundColor: theme.hoverBg,
                              borderColor: theme.borderLight,
                            },
                          ]}
                        >
                          <Feather
                            name={MODE_ICONS[mode]}
                            size={20}
                            color={
                              hovered ? theme.primaryActive : theme.primary
                            }
                          />
                          <Text
                            style={[
                              styles.optionText,
                              { color: theme.text },
                              hovered && {
                                color: theme.primaryActive,
                                fontWeight: "600",
                              },
                            ]}
                          >
                            {t(`modes.${mode}`)}
                          </Text>
                        </View>
                      )}
                    </Pressable>
                  );
                })}

                {templates.map((template) => (
                  <Pressable
                    key={template.id}
                    onPress={() =>
                      onSelect("custom", template.instruction, template.id)
                    }
                  >
                    {({ hovered }) => (
                      <View
                        style={[
                          styles.option,
                          hovered && {
                            backgroundColor: theme.hoverBg,
                            borderColor: theme.borderLight,
                          },
                        ]}
                      >
                        <Feather
                          name="bookmark"
                          size={20}
                          color={theme.primary}
                        />
                        <Text style={[styles.optionText, { color: theme.text }]}>
                          {template.name}
                        </Text>
                      </View>
                    )}
                  </Pressable>
                ))}

                {isNewRecording && (
                  <Pressable onPress={handleClose}>
                    {({ hovered }) => (
                      <View
                        style={[
                          styles.option,
                          hovered && {
                            backgroundColor: theme.hoverBg,
                            borderColor: theme.borderLight,
                          },
                        ]}
                      >
                        <Feather name="mic" size={20} color={theme.textMuted} />
                        <Text
                          style={[styles.optionText, { color: theme.textMuted }]}
                        >
                          {t("modes.keepOriginal")}
                        </Text>
                      </View>
                    )}
                  </Pressable>
                )}
              </>
            )}

            {customMode && (
              <View style={styles.customContainer}>
                <Text style={[styles.titleText, { color: theme.primary }]}>
                  {t("modes.customTitle")}
                </Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      borderColor: theme.border,
                      backgroundColor: theme.inputBg,
                      color: theme.text,
                    },
                  ]}
                  placeholder={t("modes.customPlaceholder")}
                  placeholderTextColor={theme.textPlaceholder}
                  value={customText}
                  onChangeText={setCustomText}
                  autoFocus
                  multiline
                />
                <Pressable
                  style={({ hovered }) => [
                    styles.submitButton,
                    { backgroundColor: theme.primary },
                    hovered && { backgroundColor: theme.primaryHover },
                  ]}
                  onPress={submitCustom}
                >
                  <Text style={styles.submitButtonText}>{t("modes.apply")}</Text>
                </Pressable>
              </View>
            )}
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: "flex-end",
  },
  sheet: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderWidth: 1,
    borderBottomWidth: 0,
    overflow: "hidden",
    maxHeight: "85%",
  },
  content: {
    padding: 16,
    gap: 4,
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "transparent",
  },
  optionText: {
    fontSize: 14,
    fontWeight: "500",
  },
  titleText: {
    fontSize: 14,
    fontWeight: "600",
  },
  customContainer: {
    gap: 12,
    paddingVertical: 8,
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    fontSize: 14,
    minHeight: 80,
    textAlignVertical: "top",
  },
  submitButton: {
    borderRadius: 12,
    padding: 14,
    alignItems: "center",
  },
  submitButtonText: {
    color: "white",
    fontWeight: "600",
    fontSize: 14,
  },
});
