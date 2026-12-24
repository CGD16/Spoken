import { useState } from "react";
import {
  Button,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { isAuthRetryableFetchError } from "@supabase/supabase-js";
import { useTranslation } from "react-i18next";
import { useTheme } from "@/hooks/useTheme";
import { requestPasswordReset } from "@/lib/account";
import { supabase } from "@/lib/supabase";

export default function LoginScreen() {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"login" | "signup" | "reset">("login");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [mailSent, setMailSent] = useState(false);

  const isLogin = mode === "login";
  const isReset = mode === "reset";

  const switchMode = (next: typeof mode) => {
    setMode(next);
    setErrorMsg(null);
    setMailSent(false);
  };

  const submit = async () => {
    setErrorMsg(null);
    setLoading(true);

    const credentials = { email: email.trim(), password };
    const { data, error } = isReset
      ? await requestPasswordReset(credentials.email)
      : isLogin
        ? await supabase.auth.signInWithPassword(credentials)
        : await supabase.auth.signUp(credentials);

    setLoading(false);

    if (error) {
      setErrorMsg(
        isAuthRetryableFetchError(error)
          ? t("login.networkError")
          : error.message,
      );
      return;
    }

    if (isReset) {
      setMailSent(true);
      return;
    }

    // Ist "Confirm email" in Supabase aktiv, liefert signUp keinen Fehler, aber
    // auch noch keine Session, bis die Mail bestätigt wurde.
    if (!isLogin && data && "session" in data && !data.session) setMailSent(true);
    // Mit Session leitet Stack.Protected in app/_layout.tsx automatisch weiter.
  };

  const inputStyle = [
    styles.input,
    {
      borderColor: theme.border,
      backgroundColor: theme.inputBg,
      color: theme.text,
    },
  ];
  const linkStyle = [styles.switchText, { color: theme.primary }];

  if (mailSent) {
    return (
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <Text style={[styles.text, { color: theme.text }]}>
          {t(isReset ? "login.resetMail" : "login.confirmMail")}
        </Text>
        <Pressable onPress={() => switchMode("login")}>
          <Text style={linkStyle}>{t("login.backToLogin")}</Text>
        </Pressable>
      </View>
    );
  }

  const title = {
    login: t("login.loginTitle"),
    signup: t("login.signupTitle"),
    reset: t("login.resetTitle"),
  }[mode];
  const submitLabel = {
    login: t("login.loginButton"),
    signup: t("login.signupTitle"),
    reset: t("login.resetButton"),
  }[mode];

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <Text style={[styles.title, { color: theme.text }]}>
        {title}
      </Text>
      {errorMsg && (
        <Text style={[styles.error, { color: theme.danger }]}>{errorMsg}</Text>
      )}
      <TextInput
        style={inputStyle}
        placeholder={t("login.email")}
        placeholderTextColor={theme.textPlaceholder}
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
      />
      {!isReset && (
        <TextInput
          style={inputStyle}
          placeholder={t("login.password")}
          placeholderTextColor={theme.textPlaceholder}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoCapitalize="none"
        />
      )}
      <Button
        title={loading ? t("login.wait") : submitLabel}
        color={theme.primary}
        onPress={submit}
        disabled={
          loading || !email.trim() || (!isReset && password.length < 6)
        }
      />
      {isLogin && (
        <Pressable onPress={() => switchMode("reset")}>
          <Text style={linkStyle}>{t("login.forgotPassword")}</Text>
        </Pressable>
      )}
      <Pressable onPress={() => switchMode(isLogin ? "signup" : "login")}>
        <Text style={linkStyle}>
          {isReset
            ? t("login.backToLogin")
            : t(isLogin ? "login.toSignup" : "login.toLogin")}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: 24, gap: 16 },
  title: { fontSize: 22, fontWeight: "bold", marginBottom: 8 },
  text: { fontSize: 16, textAlign: "center" },
  input: { borderWidth: 1, borderRadius: 8, padding: 12, fontSize: 16 },
  error: { fontSize: 14, textAlign: "center" },
  switchText: { textAlign: "center", marginTop: 8 },
});
