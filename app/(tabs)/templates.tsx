import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import NotesList from "@/components/notes/NotesList";
import TemplateDialog from "@/components/templates/TemplateDialog";
import Chip from "@/components/ui/Chip";
import { useSettings } from "@/context/SettingsContext";
import { useTheme } from "@/hooks/useTheme";
import type { Note } from "@/types/note";

/** Notizen aus eigenen Vorlagen; die gewählte Vorlage steht in der URL. */
export default function TemplatesScreen() {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const router = useRouter();
  const { templates } = useSettings();
  const { template: selectedId } = useLocalSearchParams<{ template?: string }>();
  const [dialog, setDialog] = useState<"new" | "edit" | null>(null);

  const selected = templates.find(({ id }) => id === selectedId);
  const select = (template?: string) =>
    router.navigate({ pathname: "/templates", params: { template } });

  const isFromTemplate = (note: Note) =>
    note.note_type === "custom" &&
    (selected ? note.template_id === selected.id : !!note.template_id);

  return (
    <>
      <NotesList
        title={selected?.name ?? t("sidebar.templates")}
        emptyText={t(
          selected
            ? "templates.noNotes"
            : templates.length
              ? "templates.emptyState"
              : "templates.noTemplates",
        )}
        filter={isFromTemplate}
        searchResetKey={selected?.id}
        showRecorder={!!selected}
        recordTemplate={selected}
        renderHeader={() => (
          <View style={styles.header}>
            <View style={styles.chips}>
              {templates.map(({ id, name }) => (
                <Chip
                  key={id}
                  icon="bookmark"
                  label={name}
                  selected={id === selected?.id}
                  onPress={() => select(id === selected?.id ? undefined : id)}
                />
              ))}
              <Chip
                icon="plus"
                label={t("templates.add")}
                onPress={() => setDialog("new")}
              />
              {selected && (
                <Chip
                  icon="edit-2"
                  label={t("templates.edit")}
                  onPress={() => setDialog("edit")}
                />
              )}
            </View>
            {selected && (
              <Text style={{ color: theme.textMuted }} numberOfLines={3}>
                {selected.instruction}
              </Text>
            )}
          </View>
        )}
      />
      {dialog && (
        <TemplateDialog
          template={dialog === "edit" ? selected : undefined}
          onClose={() => setDialog(null)}
          onSaved={({ id }) => select(id)}
          onDeleted={() => select()}
        />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  header: { gap: 10 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
});
