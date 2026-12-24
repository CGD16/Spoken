import { StyleSheet, View } from "react-native";
import { useTranslation } from "react-i18next";
import Chip from "@/components/ui/Chip";
import {
  CATEGORY_ICONS,
  CATEGORY_SELECTIONS,
  matchesSelection,
  type CategorySelection,
} from "@/constants/categories";
import type { Note } from "@/types/note";

type Props = {
  notes: Note[];
  selected: CategorySelection;
  onSelect: (category: CategorySelection) => void;
};

export default function CategoryFilter({ notes, selected, onSelect }: Props) {
  const { t } = useTranslation();

  return (
    <View style={styles.row}>
      {CATEGORY_SELECTIONS.map((category) => (
        <Chip
          key={category}
          label={t(`modes.${category}`)}
          icon={CATEGORY_ICONS[category]}
          count={notes.filter((n) => matchesSelection(n, category)).length}
          selected={category === selected}
          onPress={() => onSelect(category)}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
});
