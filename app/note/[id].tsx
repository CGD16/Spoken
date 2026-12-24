import { Feather } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useTranslation } from "react-i18next";
import AudioPlayer from "@/components/notes/AudioPlayer";
import TagList from "@/components/notes/TagList";
import { useSettings } from "@/context/SettingsContext";
import { useTheme } from "@/hooks/useTheme";
import { fetchNote, getAudioSignedUrl } from "@/lib/notes";
import {
  localizeNote,
  mergeTranslations,
  translateNotes,
} from "@/lib/translation";
import type { Note } from "@/types/note";
import { formatDateTime } from "@/utils/formatDate";

export default function NoteDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { t } = useTranslation();
  const { theme } = useTheme();
  const { dateFormat, timeFormat, language } = useSettings();
  const [original, setOriginal] = useState<Note | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        const loaded = await fetchNote(id);
        if (!active) return;
        setOriginal(loaded);
        setLoading(false);
        if (loaded) {
          translateNotes([loaded], language, (translations) => {
            if (active) {
              setOriginal(mergeTranslations(loaded, language, translations));
            }
          }).catch((err) => console.error("Fehler beim Übersetzen:", err));
        }
        if (loaded?.audio_url) {
          const url = await getAudioSignedUrl(loaded.audio_url);
          if (active) setAudioUrl(url);
        }
      } catch (err) {
        console.error("Fehler beim Laden der Notiz:", err);
        if (!active) return;
        setFailed(true);
        setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [id, language]);

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: theme.background }]}>
        <ActivityIndicator size="large" color={theme.primary} />
      </View>
    );
  }

  const note = original && localizeNote(original, language);

  const goBack = () =>
    router.canGoBack() ? router.back() : router.replace("/");

  return (
    <ScrollView
      style={{ backgroundColor: theme.background }}
      contentContainerStyle={styles.container}
    >
      <Pressable
        onPress={goBack}
        style={styles.back}
        hitSlop={8}
        accessibilityRole="button"
      >
        <Feather name="arrow-left" size={20} color={theme.primary} />
        <Text style={{ color: theme.primary }}>{t("common.back")}</Text>
      </Pressable>

      {!note ? (
        <Text style={{ color: theme.text }}>
          {t(failed ? "notes.loadError" : "notes.notFound")}
        </Text>
      ) : (
        <>
          {note.audio_url ? (
            <AudioPlayer uri={audioUrl} />
          ) : (
            <Text style={[styles.meta, { color: theme.textMuted }]}>
              {t("notes.audioDeleted")}
            </Text>
          )}
          <Text style={[styles.title, { color: theme.text }]}>
            {note.title ?? t("notes.untitled")}
          </Text>
          <Text style={[styles.meta, { color: theme.textMuted }]}>
            {formatDateTime(note.created_at, dateFormat, timeFormat)} ·{" "}
            {t(`notes.status.${note.status}`, note.status)}
          </Text>
          <TagList tags={note.tags} />

          {note.processed_text && (
            <View style={styles.section}>
              <Text style={[styles.sectionLabel, { color: theme.textSubtle }]}>
                {t("notes.result")}
              </Text>
              <Text style={[styles.body, { color: theme.text }]}>
                {note.processed_text}
              </Text>
            </View>
          )}

          {note.raw_transcript && (
            <View style={styles.section}>
              <Text style={[styles.sectionLabel, { color: theme.textSubtle }]}>
                {t("notes.transcript")}
              </Text>
              <Text style={[styles.bodySecondary, { color: theme.textMuted }]}>
                {note.raw_transcript}
              </Text>
            </View>
          )}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, gap: 12 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  back: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 6,
  },
  title: { fontSize: 24, fontWeight: "bold" },
  meta: { fontSize: 13 },
  section: { marginTop: 16, gap: 6 },
  sectionLabel: {
    fontSize: 13,
    fontWeight: "600",
    textTransform: "uppercase",
  },
  body: { fontSize: 16, lineHeight: 22 },
  bodySecondary: { fontSize: 14, lineHeight: 20, fontStyle: "italic" },
});
