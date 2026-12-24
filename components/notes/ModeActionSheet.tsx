import { Feather } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import { useEffect, useState, type ReactNode } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import Animated, {
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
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

const AnimatedBlurView = Animated.createAnimatedComponent(BlurView);

// Auf Android zeichnet expo-blur ohne blurTarget nicht weich, sondern nur
// halbtransparent. Ein durchsichtiges Fenster wäre dort schlecht lesbar.
const HAS_BLUR = Platform.OS !== "android";

/** Schwebendes Glasfenster; alles dahinter wird weichgezeichnet. */
function GlassWindow({
  onClose,
  children,
}: {
  onClose: () => void;
  children: ReactNode;
}) {
  const { theme, isDark } = useTheme();
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withTiming(1, { duration: 180 });
  }, [progress]);

  const blurProps = useAnimatedProps(() => ({
    intensity: progress.value * 50,
  }));
  const windowStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{ scale: 0.94 + progress.value * 0.06 }],
  }));

  return (
    <>
      <AnimatedBlurView
        animatedProps={blurProps}
        tint={isDark ? "dark" : "light"}
        style={StyleSheet.absoluteFill}
      />
      <Pressable
        style={[
          StyleSheet.absoluteFill,
          !HAS_BLUR && { backgroundColor: theme.backdrop },
        ]}
        onPress={onClose}
      />
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.center}
        pointerEvents="box-none"
      >
        <Animated.View
          style={[
            styles.window,
            {
              backgroundColor: HAS_BLUR ? theme.sidebarBg : theme.surface,
              borderColor: isDark ? theme.border : "rgba(255, 255, 255, 0.8)",
            },
            windowStyle,
          ]}
        >
          {children}
        </Animated.View>
      </KeyboardAvoidingView>
    </>
  );
}

export default function ModeActionSheet({
  visible,
  isNewRecording,
  onDismiss,
  onSelect,
}: Props) {
  const { theme } = useTheme();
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
      animationType="none"
      onRequestClose={handleClose}
    >
      <GlassWindow onClose={handleClose}>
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
      </GlassWindow>
    </Modal>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  window: {
    width: "100%",
    maxWidth: 400,
    maxHeight: "90%",
    borderRadius: 24,
    borderWidth: 1,
    overflow: "hidden",
    boxShadow: "0 16px 48px rgba(0, 0, 0, 0.2)",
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
