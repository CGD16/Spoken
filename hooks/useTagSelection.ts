import { useLocalSearchParams, useNavigation, useRouter } from "expo-router";

// Tags sind einzeilig, daher ist ein Zeilenumbruch ein sicheres Trennzeichen.
const SEPARATOR = "\n";

/** Auf der Tags-Seite gewählte Tags; sie stehen in der URL. */
export function useTagSelection() {
  // navigation statt router: ändert immer die Tags-Seite, auch im Hintergrund
  const navigation = useNavigation<{
    setParams: (params: { tags?: string }) => void;
  }>();
  const { tags } = useLocalSearchParams<{ tags?: string }>();

  return {
    selected: tags ? tags.split(SEPARATOR) : [],
    setSelected: (next: string[]) =>
      navigation.setParams({ tags: next.join(SEPARATOR) || undefined }),
  };
}

/** Öffnet die Tags-Seite, gefiltert nach genau einem Tag. */
export function useOpenTag() {
  const router = useRouter();

  return (tag: string) => {
    if (router.canDismiss()) router.dismissAll();
    router.navigate({ pathname: "/tags", params: { tags: tag.trim() } });
  };
}
