import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { useTranslation } from "react-i18next";
import Chip from "@/components/ui/Chip";
import type { Note } from "@/types/note";
import { countTags, hasAllTags, normalizeTag } from "@/utils/tags";

const COLLAPSED_COUNT = 10;

type Props = {
  notes: Note[];
  query: string;
  selected: string[];
  onChange: (selected: string[]) => void;
};

export default function TagFilter({
  notes,
  query,
  selected,
  onChange,
}: Props) {
  const { t } = useTranslation();
  const [expanded, setExpanded] = useState(false);

  // Nur Tags anbieten, die zusammen mit der Auswahl noch Treffer ergeben
  const selectedKeys = selected.map(normalizeTag);
  const search = normalizeTag(query);
  const available = countTags(
    notes.filter((note) => hasAllTags(note, selected)),
  ).filter(({ key }) => !selectedKeys.includes(key) && key.includes(search));

  const showAll = expanded || search !== "";
  const visible = showAll ? available : available.slice(0, COLLAPSED_COUNT);
  const hiddenCount = available.length - COLLAPSED_COUNT;

  return (
    <View style={styles.container}>
      {selected.length > 0 && (
        <View style={styles.row}>
          {selected.map((tag) => (
            <Chip
              key={tag}
              label={tag}
              trailingIcon="x"
              selected
              onPress={() => onChange(selected.filter((s) => s !== tag))}
            />
          ))}
        </View>
      )}

      {visible.length > 0 && (
        <View style={styles.row}>
          {visible.map(({ key, label, count }) => (
            <Chip
              key={key}
              label={label}
              count={count}
              onPress={() => onChange([...selected, label])}
            />
          ))}
          {search === "" && hiddenCount > 0 && (
            <Chip
              label={
                expanded ? t("tags.less") : t("tags.more", { number: hiddenCount })
              }
              icon={expanded ? "chevron-up" : "chevron-down"}
              onPress={() => setExpanded(!expanded)}
            />
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 12 },
  row: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
});
