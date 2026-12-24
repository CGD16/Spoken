import { useState, type ReactNode } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import EditMenu from "@/components/notes/EditMenu";
import EditTagsDialog from "@/components/notes/EditTagsDialog";
import EditTextDialog from "@/components/notes/EditTextDialog";
import ModeActionSheet from "@/components/notes/ModeActionSheet";
import NoteCard from "@/components/notes/NoteCard";
import RecordButton, {
  type RecordError,
} from "@/components/notes/RecordButton";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import SearchField from "@/components/ui/SearchField";
import { useSettings } from "@/context/SettingsContext";
import { useNotes } from "@/hooks/useNotes";
import { useTheme } from "@/hooks/useTheme";
import type { Note, NoteMode } from "@/types/note";
import type { Template } from "@/types/settings";
import { matchesQuery } from "@/utils/search";

type HeaderInfo = {
  /** Alle geladenen Notizen */
  notes: Note[];
  /** Davon alle, die zur Suche passen */
  matches: Note[];
  query: string;
};

type Props = {
  title: string;
  emptyText: string;
  /** Zeigt nur passende Notizen an */
  filter?: (note: Note) => boolean;
  /** Bereich über der Liste, scrollt mit */
  renderHeader?: (info: HeaderInfo) => ReactNode;
  searchPlaceholder?: string;
  /** Ändert sich dieser Wert, wird das Suchfeld geleert */
  searchResetKey?: string;
  showRecorder?: boolean;
  /** Neue Aufnahmen sofort mit dieser Vorlage umwandeln */
  recordTemplate?: Template;
};

/** Was nach der Modus-Auswahl verarbeitet wird: neue Aufnahme oder Notiz */
type PendingSource = { uri: string } | { noteId: string };

type EditStep = "menu" | "title" | "tags" | "result" | "delete";

type ErrorKey = "process" | "save" | "delete" | "deleteAudio" | RecordError;

export default function NotesList({
  title,
  emptyText,
  filter,
  renderHeader,
  searchPlaceholder,
  searchResetKey,
  showRecorder = false,
  recordTemplate,
}: Props) {
  const router = useRouter();
  const { t } = useTranslation();
  const { theme } = useTheme();
  const {
    notes,
    loading,
    refreshing,
    loadFailed,
    translating,
    translateFailed,
    refresh,
    saveRecording,
    process,
    deleteAudio,
    toggleFavorite,
    update,
    remove,
  } = useNotes();

  const {
    recordingLanguage,
    defaultMode,
    deleteAudio: shouldDeleteAudio,
  } = useSettings();

  /** Anzahl der Umwandlungen, die gerade laufen */
  const [processing, setProcessing] = useState(0);
  const [pending, setPending] = useState<PendingSource | null>(null);
  const [sheetVisible, setSheetVisible] = useState(false);
  const [editNote, setEditNote] = useState<Note | null>(null);
  const [editStep, setEditStep] = useState<EditStep | null>(null);
  const [errorKey, setErrorKey] = useState<ErrorKey | null>(null);

  const [query, setQuery] = useState("");
  const [lastResetKey, setLastResetKey] = useState(searchResetKey);
  if (searchResetKey !== lastResetKey) {
    setLastResetKey(searchResetKey);
    setQuery("");
  }

  const isSearching = query.trim() !== "";
  const matches = notes.filter((note) => matchesQuery(note, query));
  const visibleNotes = filter ? matches.filter(filter) : matches;

  const shownError = errorKey ?? (loadFailed ? "load" : translateFailed ? "translate" : null);

  const closeEdit = () => setEditStep(null);

  /** Führt eine Aktion aus und zeigt bei Fehlern einen Hinweis an. */
  const run = async (key: ErrorKey, action: () => Promise<unknown>) => {
    setErrorKey(null);
    try {
      await action();
      return true;
    } catch (err) {
      console.error(`Fehler (${key}):`, err);
      setErrorKey(key);
      return false;
    }
  };

  const openModeSheet = (source: PendingSource) => {
    setPending(source);
    setSheetVisible(true);
  };

  const convert = async (
    source: PendingSource,
    mode: NoteMode,
    customInstruction?: string,
    templateId?: string,
  ) => {
    const previousTemplate =
      "noteId" in source &&
      notes.find((note) => note.id === source.noteId)?.template_id;
    setProcessing((count) => count + 1);
    let noteId = "";
    const processed = await run("process", async () => {
      noteId =
        "uri" in source ? await saveRecording(source.uri) : source.noteId;
      await process(noteId, {
        mode,
        customInstruction,
        language: recordingLanguage,
        templateId: templateId ?? (previousTemplate ? null : undefined),
      });
    });
    setProcessing((count) => count - 1);
    if (processed && shouldDeleteAudio) {
      run("deleteAudio", () => deleteAudio(noteId));
    }
  };

  const handleModeSelected = (
    mode: NoteMode,
    customInstruction?: string,
    templateId?: string,
  ) => {
    setSheetVisible(false);
    if (pending) convert(pending, mode, customInstruction, templateId);
  };

  const handleRecorded = (uri: string) => {
    if (recordTemplate) {
      convert({ uri }, "custom", recordTemplate.instruction, recordTemplate.id);
      return;
    }
    if (defaultMode === "original") {
      run("save", () => saveRecording(uri));
      return;
    }
    if (defaultMode === "ask") openModeSheet({ uri });
    else convert({ uri }, defaultMode);
  };

  // Ohne Modus-Auswahl bleibt eine neue Aufnahme als Original erhalten
  const handleSheetDismissed = () => {
    setSheetVisible(false);
    if (pending && "uri" in pending) {
      run("save", () => saveRecording(pending.uri));
    }
  };

  // Der Dialog schließt sofort und kommt bei einem Fehler mit Hinweis zurück
  // zur Liste; die alten Werte bleiben dann unverändert.
  const saveChanges = (changes: Parameters<typeof update>[1]) => {
    if (!editNote) return;
    closeEdit();
    run("save", () => update(editNote.id, changes));
  };

  const confirmDelete = () => {
    if (!editNote) return;
    closeEdit();
    run("delete", () => remove(editNote.id));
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
      <Text style={[styles.header, { color: theme.text }]}>{title}</Text>

      {notes.length > 0 && (
        <View style={styles.search}>
          <SearchField
            value={query}
            onChange={setQuery}
            placeholder={searchPlaceholder ?? t("search.notes")}
          />
        </View>
      )}

      {shownError && (
        <Pressable
          style={[styles.error, { backgroundColor: theme.deleteHoverBg }]}
          onPress={() => (errorKey ? setErrorKey(null) : refresh())}
        >
          <Text style={{ color: theme.danger }}>
            {t(`errors.${shownError}`)}
          </Text>
        </Pressable>
      )}

      {(processing > 0 || translating) && (
        <View style={styles.translating}>
          <ActivityIndicator size="small" color={theme.primary} />
          <Text style={{ color: theme.textMuted }}>
            {t(processing > 0 ? "notes.processing" : "notes.translating")}
          </Text>
        </View>
      )}

      <FlatList
        data={visibleNotes}
        keyExtractor={(item) => item.id}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={refresh}
            tintColor={theme.primary}
          />
        }
        contentContainerStyle={styles.listContent}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={<>{renderHeader?.({ notes, matches, query })}</>}
        ListEmptyComponent={
          loadFailed ? undefined : (
            <Text style={[styles.empty, { color: theme.textSubtle }]}>
              {isSearching ? t("search.noResults") : emptyText}
            </Text>
          )
        }
        renderItem={({ item }) => (
          <NoteCard
            note={item}
            onPress={() => router.push(`/note/${item.id}`)}
            onToggleFavorite={() => run("save", () => toggleFavorite(item))}
            onOpenEditMenu={() => {
              setEditNote(item);
              setEditStep("menu");
            }}
            onOpenModeMenu={() => openModeSheet({ noteId: item.id })}
          />
        )}
      />

      {showRecorder && (
        <View style={styles.recorderContainer}>
          <RecordButton
            onRecordingComplete={handleRecorded}
            onError={setErrorKey}
          />
        </View>
      )}

      <ModeActionSheet
        visible={sheetVisible}
        isNewRecording={!!pending && "uri" in pending}
        onDismiss={handleSheetDismissed}
        onSelect={handleModeSelected}
      />

      <EditMenu
        visible={editStep === "menu"}
        onClose={closeEdit}
        onRenameTitle={() => setEditStep("title")}
        onEditTags={() => setEditStep("tags")}
        onEditResult={() => setEditStep("result")}
        onDelete={() => setEditStep("delete")}
      />

      {/* Nur bei Bedarf gemountet, damit die Eingaben frisch starten */}
      {editNote && editStep === "title" && (
        <EditTextDialog
          title={t("edit.title")}
          placeholder={t("edit.titlePlaceholder")}
          initialValue={editNote.title ?? ""}
          onSave={(value) => saveChanges({ title: value })}
          onCancel={closeEdit}
        />
      )}
      {editNote && editStep === "tags" && (
        <EditTagsDialog
          initialTags={editNote.tags ?? []}
          onSave={(tags) => saveChanges({ tags })}
          onCancel={closeEdit}
        />
      )}
      {editNote && editStep === "result" && (
        <EditTextDialog
          title={t("edit.result")}
          placeholder={t("edit.resultPlaceholder")}
          initialValue={editNote.processed_text ?? editNote.raw_transcript ?? ""}
          multiline
          onSave={(value) => saveChanges({ processed_text: value })}
          onCancel={closeEdit}
        />
      )}

      <ConfirmDialog
        visible={editStep === "delete"}
        title={t("notes.deleteTitle")}
        message={t("notes.deleteMessage")}
        confirmLabel={t("common.delete")}
        cancelLabel={t("common.cancel")}
        destructive
        onConfirm={confirmDelete}
        onCancel={closeEdit}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  header: { fontSize: 28, fontWeight: "bold", padding: 16, paddingBottom: 8 },
  search: { paddingHorizontal: 16, paddingBottom: 4 },
  error: { marginHorizontal: 16, padding: 12, borderRadius: 10 },
  translating: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 16,
    paddingTop: 4,
  },
  listContent: { padding: 16, gap: 12, paddingBottom: 100 },
  empty: { textAlign: "center", marginTop: 40 },
  recorderContainer: { position: "absolute", bottom: 24, right: 20 },
});
