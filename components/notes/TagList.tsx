import { Pressable, StyleSheet, Text, View } from "react-native";
import { useOpenTag } from "@/hooks/useTagSelection";
import { useTheme } from "@/hooks/useTheme";

/** Tags einer Notiz; ein Tipp öffnet die Tags-Seite mit diesem Filter. */
export default function TagList({ tags }: { tags: string[] | null }) {
  const { theme } = useTheme();
  const openTag = useOpenTag();

  if (!tags?.length) return null;

  return (
    <View style={styles.row}>
      {tags.map((tag, index) => (
        <Pressable
          key={`${tag}-${index}`}
          accessibilityRole="link"
          hitSlop={4}
          onPress={(e) => {
            e.stopPropagation();
            openTag(tag);
          }}
          style={[styles.tag, { backgroundColor: theme.tagBg }]}
        >
          <Text style={[styles.label, { color: theme.tagText }]}>{tag}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  tag: { borderRadius: 10, paddingVertical: 3, paddingHorizontal: 8 },
  label: { fontSize: 12, fontWeight: "600" },
});
