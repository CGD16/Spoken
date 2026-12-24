import { useState } from "react";
import { useTranslation } from "react-i18next";
import CategoryFilter from "@/components/notes/CategoryFilter";
import NotesList from "@/components/notes/NotesList";
import {
  matchesSelection,
  type CategorySelection,
} from "@/constants/categories";

export default function CategoriesScreen() {
  const { t } = useTranslation();
  const [selected, setSelected] = useState<CategorySelection>("todo");

  return (
    <NotesList
      title={t("sidebar.categories")}
      emptyText={t("categories.emptyState")}
      filter={(note) => matchesSelection(note, selected)}
      renderHeader={({ matches }) => (
        <CategoryFilter
          notes={matches}
          selected={selected}
          onSelect={setSelected}
        />
      )}
    />
  );
}
