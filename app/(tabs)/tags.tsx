import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import NotesList from "@/components/notes/NotesList";
import TagFilter from "@/components/notes/TagFilter";
import { useSettings } from "@/context/SettingsContext";
import { useTagSelection } from "@/hooks/useTagSelection";
import { hasAllTags } from "@/utils/tags";

export default function TagsScreen() {
  const { t } = useTranslation();
  const { selected, setSelected } = useTagSelection();
  const { language } = useSettings();

  // Nach einem Sprachwechsel heißen die Tags anders, die Auswahl passt nicht mehr
  const previousLanguage = useRef(language);
  useEffect(() => {
    if (previousLanguage.current === language) return;
    previousLanguage.current = language;
    setSelected([]);
  }, [language, setSelected]);

  return (
    <NotesList
      title={t("sidebar.tags")}
      emptyText={t(selected.length ? "tags.noNotes" : "tags.emptyState")}
      filter={(note) => hasAllTags(note, selected)}
      searchPlaceholder={t("search.notesAndTags")}
      searchResetKey={selected.join()}
      renderHeader={({ notes, query }) => (
        <TagFilter
          notes={notes}
          query={query}
          selected={selected}
          onChange={setSelected}
        />
      )}
    />
  );
}
