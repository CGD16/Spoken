import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";
import { Platform } from "react-native";

/** Handy: Teilen-Menü öffnen. Browser: Datei herunterladen. */
export async function shareTextFile(name: string, content: string, mimeType: string) {
  if (Platform.OS === "web") {
    const url = URL.createObjectURL(new Blob([content], { type: mimeType }));
    const link = document.createElement("a");
    link.href = url;
    link.download = name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return;
  }
  if (!(await Sharing.isAvailableAsync())) {
    throw new Error("Teilen ist auf diesem Gerät nicht verfügbar");
  }
  const uri = `${FileSystem.cacheDirectory}${name}`;
  await FileSystem.writeAsStringAsync(uri, content);
  await Sharing.shareAsync(uri, { mimeType, UTI: "public.plain-text" });
}
