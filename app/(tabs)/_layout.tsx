import { Tabs } from "expo-router";

// Die Navigation übernimmt die Sidebar im Root-Layout, daher keine Tab-Leiste.
export default function TabsLayout() {
  return <Tabs screenOptions={{ headerShown: false }} tabBar={() => null} />;
}
