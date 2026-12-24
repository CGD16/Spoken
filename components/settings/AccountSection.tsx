import { useState } from "react";
import { useTranslation } from "react-i18next";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import FormDialog from "@/components/ui/FormDialog";
import { SettingsRow, SettingsSection } from "@/components/ui/SettingsSection";
import { useAuth } from "@/context/AuthContext";
import { useSettings } from "@/context/SettingsContext";
import {
  changePassword,
  deleteAccount,
  WrongPasswordError,
} from "@/lib/account";

type Props = { onMessage: (text: string, isError?: boolean) => void };

export default function AccountSection({ onMessage }: Props) {
  const { t } = useTranslation();
  const { session, signOut } = useAuth();
  const { updateSetting } = useSettings();
  const [dialog, setDialog] = useState<"password" | "signOut" | "delete" | null>(
    null,
  );
  const [busy, setBusy] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  // Anonyme Testbenutzer haben keine E-Mail und kämen nach dem Abmelden nie
  // wieder an ihre Notizen.
  const email = session?.user.email;

  const run = async (action: () => Promise<void>, errorText: string) => {
    setDialog(null);
    setBusy(true);
    try {
      await action();
    } catch (err) {
      console.error("Fehler beim Konto:", err);
      onMessage(errorText, true);
    } finally {
      setBusy(false);
    }
  };

  const savePassword = async (values: Record<string, string>) => {
    if (!email) return;
    setBusy(true);
    setPasswordError(null);
    try {
      await changePassword(email, values.current, values.next);
      setDialog(null);
      onMessage(t("settings.account.passwordChanged"));
    } catch (err) {
      setPasswordError(
        err instanceof WrongPasswordError
          ? t("settings.account.wrongPassword")
          : t("settings.account.passwordError"),
      );
    } finally {
      setBusy(false);
    }
  };

  const removeAccount = () =>
    run(async () => {
      await deleteAccount();
      updateSetting("templates", []);
      await signOut();
      onMessage(t("settings.account.deleted"));
    }, t("settings.account.deleteError"));

  return (
    <>
      <SettingsSection
        title={t("settings.account.title")}
        hint={email ? undefined : t("settings.account.anonymousHint")}
      >
        <SettingsRow
          icon="user"
          label={email ?? t("settings.account.anonymous")}
        />
        {email && (
          <SettingsRow
            icon="lock"
            label={t("settings.account.changePassword")}
            disabled={busy}
            onPress={() => {
              setPasswordError(null);
              setDialog("password");
            }}
          />
        )}
        {email && (
          <SettingsRow
            icon="log-out"
            label={t("settings.account.signOut")}
            disabled={busy}
            onPress={() => setDialog("signOut")}
          />
        )}
        {session && (
          <SettingsRow
            icon="trash-2"
            label={t("settings.account.delete")}
            destructive
            disabled={busy}
            onPress={() => setDialog("delete")}
          />
        )}
      </SettingsSection>

      {dialog === "password" && (
        <FormDialog
          title={t("settings.account.changePassword")}
          fields={[
            {
              key: "current",
              placeholder: t("settings.account.currentPassword"),
              secure: true,
            },
            {
              key: "next",
              placeholder: t("settings.account.newPassword"),
              minLength: 6,
              secure: true,
            },
          ]}
          error={passwordError}
          busy={busy}
          onSave={savePassword}
          onCancel={() => setDialog(null)}
        />
      )}
      <ConfirmDialog
        visible={dialog === "signOut"}
        title={t("settings.account.signOutTitle")}
        message={t("settings.account.signOutMessage")}
        confirmLabel={t("settings.account.signOut")}
        cancelLabel={t("common.cancel")}
        onConfirm={() => run(signOut, t("settings.account.signOutError"))}
        onCancel={() => setDialog(null)}
      />
      <ConfirmDialog
        visible={dialog === "delete"}
        title={t("settings.account.deleteTitle")}
        message={t("settings.account.deleteMessage")}
        confirmLabel={t("common.delete")}
        cancelLabel={t("common.cancel")}
        destructive
        onConfirm={removeAccount}
        onCancel={() => setDialog(null)}
      />
    </>
  );
}
