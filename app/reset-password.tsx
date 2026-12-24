import { useState } from "react";
import {
  Button,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { isAuthRetryableFetchError } from "@supabase/supabase-js";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/hooks/useTheme";
import { parseRecoveryTokens, resetPassword } from "@/lib/account";

/** Ziel des Links aus der "Passwort vergessen"-Mail, öffnet sich immer im Browser. */
export default function ResetPasswordScreen() {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const router = useRouter();
  const { session } = useAuth();
  const [tokens] = useState(() =>
    Platform.OS === "web" && typeof window !== "undefined"
      ? parseRecoveryTokens(window.location.hash)
      : null,
  );
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const submit = async () => {
    if (!tokens) return;
    setErrorMsg(null);
    setLoading(true);
    try {
      await resetPassword(tokens, password);
      router.replace("/");
    } catch (err) {
      setErrorMsg(
        isAuthRetryableFetchError(err)
          ? t("login.networkError")
          : err instanceof Error
            ? err.message
            : t("settings.account.passwordError"),
      );
    } finally {
      setLoading(false);
    }
  };

  if (!tokens) {
    return (
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <Text style={[styles.text, { color: theme.text }]}>
          {t("login.resetLinkInvalid")}
        </Text>
        <Pressable onPress={() => router.replace(session ? "/" : "/login")}>
          <Text style={[styles.link, { color: theme.primary }]}>
            {t(session ? "common.back" : "login.backToLogin")}
          </Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <Text style={[styles.title, { color: theme.text }]}>
        {t("login.newPasswordTitle")}
      </Text>
      {errorMsg && (
        <Text style={[styles.error, { color: theme.danger }]}>{errorMsg}</Text>
      )}
      <TextInput
        style={[
          styles.input,
          {
            borderColor: theme.border,
            backgroundColor: theme.inputBg,
            color: theme.text,
          },
        ]}
        placeholder={t("settings.account.newPassword")}
        placeholderTextColor={theme.textPlaceholder}
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoCapitalize="none"
        autoComplete="new-password"
      />
      <Button
        title={t(loading ? "login.wait" : "common.save")}
        color={theme.primary}
        onPress={submit}
        disabled={loading || password.length < 6}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: 24, gap: 16 },
  title: { fontSize: 22, fontWeight: "bold", marginBottom: 8 },
  text: { fontSize: 16, textAlign: "center" },
  input: { borderWidth: 1, borderRadius: 8, padding: 12, fontSize: 16 },
  error: { fontSize: 14, textAlign: "center" },
  link: { textAlign: "center", marginTop: 8 },
});
