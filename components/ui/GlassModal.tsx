import { Feather } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import { useEffect, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  View,
} from "react-native";
import Animated, {
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useBlurTarget } from "@/context/BlurTargetContext";
import { useTheme } from "@/hooks/useTheme";

type Props = {
  visible: boolean;
  onClose: () => void;
  children: ReactNode;
};

const AnimatedBlurView = Animated.createAnimatedComponent(BlurView);

// Vor Android 12 ist Weichzeichnen zu langsam. Dort ist das Fenster deckend und
// der Hintergrund abgedunkelt, sonst wäre die Schrift schlecht lesbar.
const HAS_BLUR = Platform.OS !== "android" || Platform.Version >= 31;

/** Schwebendes Glasfenster; alles dahinter wird weichgezeichnet. */
export default function GlassModal({ visible, onClose, children }: Props) {
  return (
    <Modal
      visible={visible}
      transparent
      statusBarTranslucent
      navigationBarTranslucent
      animationType="none"
      onRequestClose={onClose}
    >
      <GlassWindow onClose={onClose}>{children}</GlassWindow>
    </Modal>
  );
}

/** Eigene Komponente, damit die Animation bei jedem Öffnen neu startet. */
function GlassWindow({ onClose, children }: Omit<Props, "visible">) {
  const { theme, isDark } = useTheme();
  const blurTarget = useBlurTarget();
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withTiming(1, { duration: 180 });
  }, [progress]);

  // Firefox zeichnet das backdrop-filter von expo-blur nicht. Im Browser wird
  // deshalb der App-Inhalt selbst unscharf; das Fenster liegt außerhalb davon.
  useEffect(() => {
    if (Platform.OS !== "web") return;
    const content = blurTarget?.current as unknown as HTMLElement | null;
    content?.style.setProperty("transition", "filter 180ms");
    content?.style.setProperty("filter", "blur(10px)");
    return () => {
      content?.style.removeProperty("filter");
    };
  }, [blurTarget]);

  const blurProps = useAnimatedProps(() => ({
    intensity: progress.value * 50,
  }));
  const tintStyle = useAnimatedStyle(() => ({ opacity: progress.value * 0.4 }));
  const windowStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{ scale: 0.94 + progress.value * 0.06 }],
  }));

  return (
    <>
      {Platform.OS === "web" ? (
        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            { backgroundColor: theme.background },
            tintStyle,
          ]}
        />
      ) : (
        <AnimatedBlurView
          animatedProps={blurProps}
          blurTarget={blurTarget}
          blurMethod="dimezisBlurViewSdk31Plus"
          tint={isDark ? "dark" : "light"}
          style={StyleSheet.absoluteFill}
        />
      )}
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
          <CloseButton onClose={onClose} />
        </Animated.View>
      </KeyboardAvoidingView>
    </>
  );
}

/** Dezentes x mit einem weichen Leuchten in derselben Farbe. */
function CloseButton({ onClose }: Pick<Props, "onClose">) {
  const { theme } = useTheme();
  const { t } = useTranslation();

  return (
    <Pressable
      style={styles.close}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={t("common.close")}
      onPress={onClose}
    >
      <View
        style={[
          styles.glow,
          {
            backgroundColor: theme.primary,
            boxShadow: `0 0 12px 6px ${theme.primary}`,
          },
        ]}
      />
      <Feather name="x" size={18} color={theme.primary} />
    </Pressable>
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
    // Eigene Zeile für das x, damit es nie über dem Inhalt liegt
    paddingTop: 48,
    borderRadius: 24,
    borderWidth: 1,
    overflow: "hidden",
    boxShadow: "0 16px 48px rgba(0, 0, 0, 0.2)",
  },
  close: {
    position: "absolute",
    top: 12,
    right: 12,
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  glow: {
    position: "absolute",
    width: 6,
    height: 6,
    borderRadius: 3,
    opacity: 0.5,
  },
});
