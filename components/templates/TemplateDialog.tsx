import { useTranslation } from "react-i18next";
import FormDialog from "@/components/ui/FormDialog";
import { useSettings } from "@/context/SettingsContext";
import type { Template } from "@/types/settings";

type Props = {
  /** Ohne Vorlage wird eine neue angelegt */
  template?: Template;
  onClose: () => void;
  onSaved?: (template: Template) => void;
  onDeleted?: () => void;
};

/** Vorlage anlegen, ändern oder löschen. Nur bei Bedarf mounten. */
export default function TemplateDialog({
  template,
  onClose,
  onSaved,
  onDeleted,
}: Props) {
  const { t } = useTranslation();
  const { templates, updateSetting } = useSettings();

  const save = ({ name, instruction }: Record<string, string>) => {
    const saved: Template = {
      id: template?.id ?? String(Date.now()),
      name: name.trim(),
      instruction: instruction.trim(),
    };
    updateSetting(
      "templates",
      template
        ? templates.map((item) => (item.id === saved.id ? saved : item))
        : [...templates, saved],
    );
    onClose();
    onSaved?.(saved);
  };

  const remove = () => {
    updateSetting(
      "templates",
      templates.filter((item) => item.id !== template?.id),
    );
    onClose();
    onDeleted?.();
  };

  return (
    <FormDialog
      title={t(template ? "templates.edit" : "templates.add")}
      fields={[
        {
          key: "name",
          placeholder: t("templates.name"),
          initialValue: template?.name,
        },
        {
          key: "instruction",
          placeholder: t("templates.instruction"),
          initialValue: template?.instruction,
          multiline: true,
        },
      ]}
      onSave={save}
      onCancel={onClose}
      onDelete={template ? remove : undefined}
    />
  );
}
