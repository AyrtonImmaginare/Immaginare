"use client";

import { useI18n } from "@/lib/i18n";

export default function RlsPage() {
  const { t } = useI18n();
  return (
    <div>
      <h1>{t("rlsConfiguration")}</h1>
      <p>{t("sqlSchemaPlaceholder")}</p>
    </div>
  );
}