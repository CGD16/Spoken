import { useTranslation } from "react-i18next";
import ComingSoonScreen from "@/components/ui/ComingSoonScreen";

export default function TrashScreen() {
  const { t } = useTranslation();
  return <ComingSoonScreen title={t("sidebar.trash")} />;
}
