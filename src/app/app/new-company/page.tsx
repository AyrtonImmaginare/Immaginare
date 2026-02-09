"use client";

import { Button, Card, Input } from "@/components/ui";
import { saveCompanyProfile } from "@/lib/data";
import { useI18n } from "@/lib/i18n";
import { getSupabaseClient, isSupabaseEnabled } from "@/lib/supabaseClient";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function NewCompanyPage() {
  const router = useRouter();
  const { t, lang, setLang } = useI18n();
  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleCreate = async () => {
    if (!name.trim()) {
      setError(t("nameRequired"));
      return;
    }
    setError("");
    setLoading(true);
    try {
      const id = name.toLowerCase().replace(/\s+/g, "-").slice(0, 32);
      await saveCompanyProfile(id, { name: name.trim(), city: city.trim() || null, currency: "PLN" });
      if (isSupabaseEnabled()) {
        const supabase = getSupabaseClient();
        await supabase.auth.updateUser({ data: { company_id: id } });
      }
      router.push(`/app/${id}/dashboard`);
    } catch (e: unknown) {
      let message = t("createCompanyError");
      if (e instanceof Error && typeof e.message === "string") {
        message = e.message;
      }
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 px-4 py-10 text-zinc-900">
      <div className="mx-auto grid w-full max-w-2xl gap-6">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-semibold">{t("createFirstCompany")}</h1>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant={lang === "es" ? "primary" : "secondary"}
              onClick={() => setLang("es")}
            >
              ES
            </Button>
            <Button
              size="sm"
              variant={lang === "pl" ? "primary" : "secondary"}
              onClick={() => setLang("pl")}
            >
              PL
            </Button>
            <Button
              size="sm"
              variant={lang === "en" ? "primary" : "secondary"}
              onClick={() => setLang("en")}
            >
              EN
            </Button>
            <Button
              size="sm"
              variant={lang === "uk" ? "primary" : "secondary"}
              onClick={() => setLang("uk")}
            >
              UK
            </Button>
          </div>
        </div>
        <Card title={t("companyData")}>
          <div className="grid gap-4">
            <Input
              label={t("companyName")}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t("companyNamePlaceholder")}
            />
            <Input
              label={t("city")}
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder={t("city")}
            />
            {error ? <div className="text-xs text-rose-700">{error}</div> : null}
            <div className="flex gap-2">
              <Button onClick={handleCreate} disabled={loading}>
                {loading ? t("creating") : t("createAndEnter")}
              </Button>
              <Button
                variant="secondary"
                onClick={() => window.history.back()}
                disabled={loading}
              >
                {t("cancel")}
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
