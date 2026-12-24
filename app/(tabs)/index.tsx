import { useTranslation } from "react-i18next";
import NotesList from "@/components/notes/NotesList";

export default function NotesScreen() {
  const { t } = useTranslation();
  return (
    <NotesList
      title={t("sidebar.notes")}
      emptyText={t("notes.emptyState")}
      showRecorder
    />
  );
}
