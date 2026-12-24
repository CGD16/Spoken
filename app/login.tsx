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
import { supabase } from "@/lib/supabase";

export default function LoginScreen() {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [signupDone, setSignupDone] = useState(false);

  const isLogin = mode === "login";

  const submit = async () => {
    setErrorMsg(null);
    setLoading(true);

    const credentials = { email: email.trim(), password };
    const { data, error } = isLogin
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

    // Ist "Confirm email" in Supabase aktiv, liefert signUp keinen Fehler, aber
    // auch noch keine Session, bis die Mail bestätigt wurde.
    if (!isLogin && !data.session) setSignupDone(true);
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

  if (signupDone) {
    return (
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <Text style={[styles.text, { color: theme.text }]}>
          {t("login.confirmMail")}
        </Text>
        <Pressable
          onPress={() => {
            setSignupDone(false);
            setMode("login");
          }}
        >
          <Text style={linkStyle}>{t("login.backToLogin")}</Text>
        </Pressable>
      </View>
    );
  }

  const submitLabel = t(isLogin ? "login.loginButton" : "login.signupTitle");

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <Text style={[styles.title, { color: theme.text }]}>
        {t(isLogin ? "login.loginTitle" : "login.signupTitle")}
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
      <TextInput
        style={inputStyle}
        placeholder={t("login.password")}
        placeholderTextColor={theme.textPlaceholder}
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoCapitalize="none"
      />
      <Button
        title={loading ? t("login.wait") : submitLabel}
        color={theme.primary}
        onPress={submit}
        disabled={loading || !email.trim() || password.length < 6}
      />
      <Pressable
        onPress={() => {
          setMode(isLogin ? "signup" : "login");
          setErrorMsg(null);
        }}
      >
        <Text style={linkStyle}>
          {t(isLogin ? "login.toSignup" : "login.toLogin")}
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
