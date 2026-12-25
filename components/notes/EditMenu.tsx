import { Pressable, StyleSheet, Text, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import GlassModal from "@/components/ui/GlassModal";
import { useTheme } from "@/hooks/useTheme";

type Props = {
  visible: boolean;
  onClose: () => void;
  onRenameTitle: () => void;
  onEditTags: () => void;
  onEditResult: () => void;
  onDelete: () => void;
};

export default function EditMenu({
  visible,
  onClose,
  onRenameTitle,
  onEditTags,
  onEditResult,
  onDelete,
}: Props) {
  const { theme } = useTheme();
  const { t } = useTranslation();

  const handle = (fn: () => void) => {
    onClose();
    fn();
  };

  return (
    <GlassModal visible={visible} onClose={onClose}>
      <View style={styles.content}>
        {/* 1. Titel bearbeiten */}
        <Pressable onPress={() => handle(onRenameTitle)}>
          {({ hovered }) => (
            <View
              style={[
                styles.option,
                hovered && { backgroundColor: theme.hoverBg },
              ]}
            >
              <Feather
                name="edit-3"
                size={20}
                color={hovered ? theme.primaryActive : theme.primary}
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
                {t("edit.title")}
              </Text>
            </View>
          )}
        </Pressable>

        {/* 2. Tags bearbeiten */}
        <Pressable onPress={() => handle(onEditTags)}>
          {({ hovered }) => (
            <View
              style={[
                styles.option,
                hovered && { backgroundColor: theme.hoverBg },
              ]}
            >
              <Feather
                name="tag"
                size={20}
                color={hovered ? theme.primaryActive : theme.primary}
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
                {t("edit.tags")}
              </Text>
            </View>
          )}
        </Pressable>

        {/* 3. Ergebnis bearbeiten */}
        <Pressable onPress={() => handle(onEditResult)}>
          {({ hovered }) => (
            <View
              style={[
                styles.option,
                hovered && { backgroundColor: theme.hoverBg },
              ]}
            >
              <Feather
                name="align-left"
                size={20}
                color={hovered ? theme.primaryActive : theme.primary}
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
                {t("edit.result")}
              </Text>
            </View>
          )}
        </Pressable>

        <View
          style={[styles.divider, { backgroundColor: theme.borderLight }]}
        />

        {/* Löschen */}
        <Pressable onPress={() => handle(onDelete)}>
          {({ hovered }) => (
            <View
              style={[
                styles.option,
                hovered && { backgroundColor: theme.deleteHoverBg },
              ]}
            >
              <Feather name="trash-2" size={20} color={theme.danger} />
              <Text style={[styles.deleteText, { color: theme.danger }]}>
                {t("common.delete")}
              </Text>
            </View>
          )}
        </Pressable>
      </View>
    </GlassModal>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingTop: 4, gap: 4 },
  option: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 12,
  },
  optionText: { fontSize: 14, fontWeight: "500" },
  deleteText: { fontSize: 14, fontWeight: "600" },
  divider: {
    height: 1,
    marginVertical: 8,
  },
});
