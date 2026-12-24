import { Tabs } from "expo-router";

// Die Navigation übernimmt die Sidebar im Root-Layout, daher keine Tab-Leiste.
// Seit Expo Router 58 erscheinen nur Seiten, die hier eingetragen sind.
export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false }} tabBar={() => null}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="categories" />
      <Tabs.Screen name="tags" />
      <Tabs.Screen name="favorites" />
      <Tabs.Screen name="templates" />
      <Tabs.Screen name="trash" />
      <Tabs.Screen name="settings" />
    </Tabs>
  );
}
