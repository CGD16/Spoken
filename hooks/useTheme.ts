import { Themes } from "@/constants/Colors";
import { useSettings } from "@/context/SettingsContext";

/** Liefert die Farben des aktuell gewählten Themes. */
export function useTheme() {
  const { themeName, isDark } = useSettings();
  return { theme: Themes[themeName][isDark ? "dark" : "light"], isDark };
}
