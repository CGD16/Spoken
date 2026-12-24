import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useTranslation } from "react-i18next";
import Chip from "@/components/ui/Chip";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { useSettings } from "@/context/SettingsContext";
import { useTheme } from "@/hooks/useTheme";
import { deleteNotes, fetchTrash, restoreNote } from "@/lib/notes";
import { localizeNote } from "@/lib/translation";
import type { Note } from "@/types/note";
import { formatDateTime } from "@/utils/formatDate";

type ErrorKey = "load" | "save" | "delete";

export default function TrashScreen() {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const { language, dateFormat, timeFormat, trashRetention } = useSettings();
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorKey, setErrorKey] = useState<ErrorKey | null>(null);
  /** Notizen, deren endgültiges Löschen gerade bestätigt werden soll */
  const [toDelete, setToDelete] = useState<Note[] | null>(null);

  const load = useCallback(async () => {
    try {
      setNotes(await fetchTrash());
      setErrorKey((prev) => (prev === "load" ? null : prev));
    } catch (err) {
      console.error("Fehler beim Laden des Papierkorbs:", err);
      setErrorKey("load");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const run = async (key: ErrorKey, action: () => Promise<void>) => {
    setErrorKey(null);
    try {
      await action();
    } catch (err) {
      console.error(`Fehler im Papierkorb (${key}):`, err);
      setErrorKey(key);
    }
    await load();
  };

  const confirmDelete = () => {
    if (!toDelete) return;
    setToDelete(null);
    run("delete", () => deleteNotes(toDelete));
  };

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: theme.background }]}>
        <ActivityIndicator size="large" color={theme.primary} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <Text style={[styles.header, { color: theme.text }]}>
        {t("sidebar.trash")}
      </Text>
      <Text style={[styles.hint, { color: theme.textMuted }]}>
        {trashRetention === "never"
          ? t("trash.hintNever")
          : t("trash.hint", { number: trashRetention })}
      </Text>
      {errorKey && (
        <Pressable
          style={[styles.error, { backgroundColor: theme.deleteHoverBg }]}
          onPress={() => (errorKey === "load" ? load() : setErrorKey(null))}
        >
          <Text style={{ color: theme.danger }}>{t(`errors.${errorKey}`)}</Text>
        </Pressable>
      )}
      {notes.length > 0 && (
        <View style={styles.actions}>
          <Chip
            icon="trash-2"
            label={t("trash.empty")}
            onPress={() => setToDelete(notes)}
          />
        </View>
      )}
      <FlatList
        data={notes}
        keyExtractor={(note) => note.id}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              load();
            }}
            tintColor={theme.primary}
          />
        }
        ListEmptyComponent={
          errorKey === "load" ? undefined : (
            <Text style={[styles.emptyText, { color: theme.textSubtle }]}>
              {t("trash.emptyState")}
            </Text>
          )
        }
        renderItem={({ item }) => {
          const note = localizeNote(item, language);
          return (
            <View
              style={[
                styles.card,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            >
              <Text style={[styles.date, { color: theme.textMuted }]}>
                {t("trash.deletedAt", {
                  date: formatDateTime(item.deleted_at!, dateFormat, timeFormat),
                })}
              </Text>
              <Text style={[styles.title, { color: theme.text }]}>
                {note.title ?? t("notes.untitled")}
              </Text>
              <Text style={{ color: theme.textMuted }} numberOfLines={2}>
                {note.processed_text ??
                  note.raw_transcript ??
                  t("notes.notProcessed")}
              </Text>
              <View style={styles.actionsRow}>
                <Chip
                  icon="rotate-ccw"
                  label={t("trash.restore")}
                  onPress={() => run("save", () => restoreNote(item.id))}
                />
                <Chip
                  icon="x"
                  label={t("trash.deleteForever")}
                  onPress={() => setToDelete([item])}
                />
              </View>
            </View>
          );
        }}
      />
      <ConfirmDialog
        visible={toDelete !== null}
        title={t("trash.confirmTitle")}
        message={t("trash.confirmMessage", { number: toDelete?.length ?? 0 })}
        confirmLabel={t("trash.deleteForever")}
        cancelLabel={t("common.cancel")}
        destructive
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  header: { fontSize: 28, fontWeight: "bold", padding: 16, paddingBottom: 4 },
  hint: { fontSize: 13, paddingHorizontal: 16, paddingBottom: 8 },
  error: { marginHorizontal: 16, padding: 12, borderRadius: 10 },
  actions: { flexDirection: "row", paddingHorizontal: 16, paddingTop: 4 },
  actionsRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 6 },
  list: { padding: 16, gap: 12 },
  emptyText: { textAlign: "center", marginTop: 40 },
  card: { borderRadius: 16, borderWidth: 1, padding: 16, gap: 6 },
  date: { fontSize: 12 },
  title: { fontSize: 16, fontWeight: "700" },
});
