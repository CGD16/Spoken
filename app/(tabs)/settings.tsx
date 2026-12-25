import Constants from "expo-constants";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
} from "react-native";
import { useTranslation } from "react-i18next";
import AccountSection from "@/components/settings/AccountSection";
import SelectRow from "@/components/ui/SelectRow";
import { SettingsRow, SettingsSection } from "@/components/ui/SettingsSection";
import { NOTE_MODES } from "@/constants/categories";
import { CONTACT_EMAIL } from "@/constants/config";
import { useSettings } from "@/context/SettingsContext";
import { useTheme } from "@/hooks/useTheme";
import { fetchNotes } from "@/lib/notes";
import { shareTextFile } from "@/lib/shareFile";
import { localizeNote } from "@/lib/translation";
import type { DefaultMode } from "@/types/settings";
import { buildExport, type ExportFormat } from "@/utils/exportNotes";
import { formatDateTime } from "@/utils/formatDate";

export default function SettingsScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { theme } = useTheme();
  const settings = useSettings();
  const { language, dateFormat, timeFormat, updateSetting } = settings;
  const [exporting, setExporting] = useState(false);
  const [message, setMessage] = useState<{
    text: string;
    isError: boolean;
  } | null>(null);

  const showMessage = (text: string, isError = false) =>
    setMessage({ text, isError });

  const exportNotes = async (format: ExportFormat) => {
    setMessage(null);
    setExporting(true);
    try {
      const notes = await fetchNotes();
      if (notes.length === 0) {
        showMessage(t("settings.data.exportEmpty"));
        return;
      }
      const content = buildExport(
        notes.map((note) => localizeNote(note, language)),
        {
          format,
          untitled: t("notes.untitled"),
          transcriptLabel: t("notes.transcript"),
          formatDate: (date) => formatDateTime(date, dateFormat, timeFormat),
        },
      );
      const day = formatDateTime(new Date(), "YYYY-MM-DD").slice(0, 10);
      await shareTextFile(
        `spoken-${day}.${format}`,
        content,
        format === "md" ? "text/markdown" : "text/plain",
      );
    } catch (err) {
      console.error("Fehler beim Export:", err);
      showMessage(t("settings.data.exportError"), true);
    } finally {
      setExporting(false);
    }
  };

  const defaultModes: { label: string; value: DefaultMode }[] = [
    { label: t("settings.recording.ask"), value: "ask" },
    ...NOTE_MODES.filter((mode) => mode !== "custom").map((mode) => ({
      label: t(`modes.${mode}`),
      value: mode,
    })),
    { label: t("modes.keepOriginal"), value: "original" },
  ];

  return (
    <ScrollView
      style={{ backgroundColor: theme.background }}
      contentContainerStyle={styles.content}
    >
      <Text style={[styles.header, { color: theme.text }]}>
        {t("settings.title")}
      </Text>

      <SettingsSection
        title={t("settings.recording.title")}
        hint={t("settings.recording.micHint")}
      >
        <SelectRow
          icon="mic"
          label={t("settings.recording.mic")}
          selected={settings.micPermission}
          onSelect={(value) => updateSetting("micPermission", value)}
          options={[
            { label: t("settings.recording.micAsk"), value: "ask" },
            { label: t("settings.recording.micSession"), value: "session" },
            { label: t("settings.recording.micAlways"), value: "always" },
          ]}
        />
        <SelectRow
          icon="message-circle"
          label={t("settings.recording.language")}
          selected={settings.recordingLanguage}
          onSelect={(value) => updateSetting("recordingLanguage", value)}
          options={[
            { label: t("settings.languages.de"), value: "de" },
            { label: t("settings.languages.en"), value: "en" },
            { label: t("settings.recording.auto"), value: "auto" },
          ]}
        />
        <SelectRow
          icon="zap"
          label={t("settings.recording.defaultMode")}
          selected={settings.defaultMode}
          onSelect={(value) => updateSetting("defaultMode", value)}
          options={defaultModes}
        />
      </SettingsSection>

      <SettingsSection title={t("settings.appearance")}>
        <SelectRow
          icon="moon"
          label={t("settings.darkMode")}
          selected={
            settings.darkMode === null
              ? "system"
              : settings.darkMode
                ? "dark"
                : "light"
          }
          onSelect={(value) =>
            updateSetting("darkMode", value === "system" ? null : value === "dark")
          }
          options={[
            { label: t("settings.darkModes.system"), value: "system" },
            { label: t("settings.darkModes.light"), value: "light" },
            { label: t("settings.darkModes.dark"), value: "dark" },
          ]}
        />
        <SelectRow
          icon="droplet"
          label={t("settings.colorTheme")}
          selected={settings.themeName}
          onSelect={(value) => updateSetting("themeName", value)}
          options={[
            { label: t("settings.themes.blue"), value: "blue", color: "#2f95dc" },
            { label: t("settings.themes.pink"), value: "pink", color: "#e64980" },
            { label: t("settings.themes.green"), value: "green", color: "#2b8a3e" },
            { label: t("settings.themes.red"), value: "red", color: "#e03131" },
            { label: t("settings.themes.yellow"), value: "yellow", color: "#f59f00" },
            { label: t("settings.themes.violet"), value: "violet", color: "#9c36b5" },
          ]}
        />
      </SettingsSection>

      <SettingsSection title={t("settings.languageAndFormat")}>
        <SelectRow
          icon="globe"
          label={t("settings.language")}
          selected={language}
          onSelect={(value) => updateSetting("language", value)}
          options={[
            { label: t("settings.languages.de"), value: "de" },
            { label: t("settings.languages.en"), value: "en" },
          ]}
        />
        <SelectRow
          icon="calendar"
          label={t("settings.dateFormat")}
          selected={dateFormat}
          onSelect={(value) => updateSetting("dateFormat", value)}
          options={[
            { label: t("settings.dateFormats.ddmmyyyy"), value: "DD.MM.YYYY" },
            { label: t("settings.dateFormats.yyyymmdd"), value: "YYYY-MM-DD" },
            { label: t("settings.dateFormats.mmddyyyy"), value: "MM/DD/YYYY" },
          ]}
        />
        <SelectRow
          icon="clock"
          label={t("settings.timeFormat")}
          selected={timeFormat}
          onSelect={(value) => updateSetting("timeFormat", value)}
          options={[
            { label: t("settings.timeFormats.24h"), value: "24h" },
            { label: t("settings.timeFormats.12h"), value: "12h" },
          ]}
        />
      </SettingsSection>

      <SettingsSection
        title={t("settings.data.title")}
        hint={t("settings.data.deleteAudioHint")}
      >
        <SettingsRow
          icon="download"
          label={t("settings.data.exportMarkdown")}
          disabled={exporting}
          onPress={() => exportNotes("md")}
        />
        <SettingsRow
          icon="file-text"
          label={t("settings.data.exportText")}
          disabled={exporting}
          onPress={() => exportNotes("txt")}
        />
        <SelectRow
          icon="trash"
          label={t("settings.data.emptyTrash")}
          selected={settings.trashRetention}
          onSelect={(value) => updateSetting("trashRetention", value)}
          options={[
            { label: t("settings.data.days", { number: 7 }), value: "7" },
            { label: t("settings.data.days", { number: 30 }), value: "30" },
            { label: t("settings.data.days", { number: 90 }), value: "90" },
            { label: t("settings.data.never"), value: "never" },
          ]}
        />
        <SettingsRow
          icon="mic-off"
          label={t("settings.data.deleteAudio")}
          right={
            <Switch
              accessibilityLabel={t("settings.data.deleteAudio")}
              value={settings.deleteAudio}
              onValueChange={(value) => updateSetting("deleteAudio", value)}
              trackColor={{ false: "#CBD5E1", true: theme.primary }}
              thumbColor="#FFFFFF"
            />
          }
        />
      </SettingsSection>

      <AccountSection onMessage={showMessage} />

      <SettingsSection title={t("settings.about.title")}>
        <SettingsRow
          icon="shield"
          label={t("privacy.title")}
          onPress={() => router.push("/privacy")}
        />
        {CONTACT_EMAIL !== "" && (
          <SettingsRow
            icon="mail"
            label={t("settings.about.contact")}
            onPress={() => Linking.openURL(`mailto:${CONTACT_EMAIL}`)}
          />
        )}
        <SettingsRow
          icon="info"
          label={t("settings.about.version")}
          value={Constants.expoConfig?.version ?? "-"}
        />
      </SettingsSection>

      {message && (
        <Pressable
          onPress={() => setMessage(null)}
          accessibilityRole="alert"
          style={[
            styles.message,
            {
              backgroundColor: message.isError
                ? theme.deleteHoverBg
                : theme.hoverBg,
            },
          ]}
        >
          <Text style={{ color: message.isError ? theme.danger : theme.text }}>
            {message.text}
          </Text>
        </Pressable>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 40 },
  header: { fontSize: 28, fontWeight: "bold", marginBottom: 20 },
  message: { padding: 12, borderRadius: 10 },
});
