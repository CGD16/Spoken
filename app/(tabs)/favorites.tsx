import { useTranslation } from "react-i18next";
import NotesList from "@/components/notes/NotesList";

export default function FavoritesScreen() {
  const { t } = useTranslation();
  return (
    <NotesList
      title={t("sidebar.favorites")}
      emptyText={t("favorites.emptyState")}
      filter={(note) => !!note.is_favorite}
    />
  );
}
