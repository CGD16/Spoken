// https://docs.expo.dev/guides/using-eslint/
import { defineConfig } from "eslint/config";
import expoConfig from "eslint-config-expo/flat.js";

export default defineConfig([
  expoConfig,
  {
    // supabase/functions läuft unter Deno und hat eigene Importregeln
    ignores: ["dist/*", "supabase/functions/*"],
  },
]);
