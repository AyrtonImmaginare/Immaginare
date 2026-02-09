"use client";

import { Badge, Button, Card, Input } from "@/components/ui";
import { CompanyConfig, DepartmentConfig, defaultCompanyConfig } from "@/lib/companyConfig";
import {
  deleteHousingLocation,
  getCompanyProfile,
  listHousingLocations,
  loadCompanyConfig,
  saveCompanyConfig,
  saveCompanyProfile,
  upsertHousingLocation,
} from "@/lib/data";
import { useI18n } from "@/lib/i18n";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function SettingsPage({
  params,
}: {
  params: { companyId: string };
}) {
  const { t } = useI18n();
  const [config, setConfig] = useState<CompanyConfig | null>(null);
  const [profile, setProfile] = useState<Awaited<ReturnType<typeof getCompanyProfile>> | null>(null);
  const [housing, setHousing] = useState<Awaited<ReturnType<typeof listHousingLocations>>>([]);
  const [newHousingName, setNewHousingName] = useState("");
  const [newHousingAddress, setNewHousingAddress] = useState("");

  const [hydrated, setHydrated] = useState(false);

  useEffect(() => setHydrated(true), []);

  useEffect(() => {
    if (!hydrated) return;
    let cancelled = false;
    (async () => {
      const [stored, p, h] = await Promise.all([
        loadCompanyConfig(params.companyId),
        getCompanyProfile(params.companyId),
        listHousingLocations(params.companyId),
      ]);
      if (cancelled) return;
      if (p) {
        const companyDefaults = defaultCompanyConfig({
          id: p.id,
          hourlyRateDefault: 27,
          housingDeductionDefault: 600,
          absenceFineDefault: 200,
        });
        setConfig(stored ?? companyDefaults);
      }
      setProfile(p);
      setHousing(h);
    })();
    return () => {
      cancelled = true;
    };
  }, [hydrated, params.companyId]);

  const updateNumber = (key: keyof CompanyConfig, raw: string) => {
    const n = Number(raw);
    setConfig((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        [key]: Number.isFinite(n) ? n : prev[key],
      };
    });
  };

  const onSave = async () => {
    await saveCompanyConfig(params.companyId, config);
    window.location.reload();
  };

  if (!config || !profile) {
    return (
      <div className="grid gap-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xl font-semibold">{t("settings")}</div>
            <div className="mt-1 text-sm text-zinc-600">{t("loadingConfig")}</div>
          </div>
          <Link href={`/app/${params.companyId}/dashboard`}>
            <Button variant="secondary">{t("back")}</Button>
          </Link>
        </div>
        <div className="text-center py-8 text-zinc-600">{t("loadingCompanyConfig")}</div>
      </div>
    );
  }

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-xl font-semibold">{t("settings")}</div>
          <div className="mt-1 text-sm text-zinc-600">{profile?.name || t("loadingCompany")}</div>
        </div>
        <Link href={`/app/${params.companyId}/dashboard`}>
          <Button variant="secondary">{t("back")}</Button>
        </Link>
      </div>

      <Card
        title={t("companyCard")}
        right={
          <Button
            onClick={async () => {
              const current = profile ?? (await getCompanyProfile(params.companyId));
              const next = await saveCompanyProfile(params.companyId, current);
              setProfile(next);
            }}
          >
            {t("save")}
          </Button>
        }
      >
        <div className="grid gap-3 md:grid-cols-2">
          <Input
            label={t("name")}
            value={profile?.name ?? ""}
            onChange={(e) => setProfile((p) => (p ? { ...p, name: e.target.value } : p))}
          />
          <Input
            label={t("noticesEmail")}
            value={profile?.noticesEmail ?? ""}
            onChange={(e) => setProfile((p) => (p ? { ...p, noticesEmail: e.target.value } : p))}
          />
          <Input
            label={t("address")}
            value={profile?.address ?? ""}
            onChange={(e) => setProfile((p) => (p ? { ...p, address: e.target.value } : p))}
          />
          <Input
            label={t("city")}
            value={profile?.city ?? ""}
            onChange={(e) => setProfile((p) => (p ? { ...p, city: e.target.value } : p))}
          />
          <Input
            label={t("directorName")}
            value={profile?.directorName ?? ""}
            onChange={(e) => setProfile((p) => (p ? { ...p, directorName: e.target.value } : p))}
          />
          <Input
            label={t("directorPhone")}
            value={profile?.directorPhone ?? ""}
            onChange={(e) => setProfile((p) => (p ? { ...p, directorPhone: e.target.value } : p))}
          />
        </div>
      </Card>

      <Card title={t("housingRegistry")}>
        <div className="grid gap-4">
          <div className="grid gap-3 md:grid-cols-[220px_1fr_auto] md:items-end">
            <Input
              label={t("name")}
              value={newHousingName}
              onChange={(e) => setNewHousingName(e.target.value)}
              placeholder={t("housingPlaceholder")}
            />
            <Input
              label={t("address")}
              value={newHousingAddress}
              onChange={(e) => setNewHousingAddress(e.target.value)}
              placeholder={t("address")}
            />
            <Button
              variant="secondary"
              onClick={async () => {
                const name = newHousingName.trim();
                const address = newHousingAddress.trim();
                if (!name || !address) return;
                const id = `housing_${Math.random().toString(16).slice(2, 10)}`;
                const next = await upsertHousingLocation(params.companyId, { id, name, address });
                setHousing(next);
                setNewHousingName("");
                setNewHousingAddress("");
              }}
            >
              {t("add")}
            </Button>
          </div>

          <div className="grid gap-2">
            {housing.map((h) => (
              <div
                key={h.id}
                className="grid gap-2 rounded-2xl border border-zinc-200 bg-white p-4 md:grid-cols-[220px_1fr_auto] md:items-center"
              >
                <div className="text-sm font-medium text-zinc-900">{h.name}</div>
                <div className="text-sm text-zinc-700">{h.address}</div>
                <div className="md:text-right">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={async () => setHousing(await deleteHousingLocation(params.companyId, h.id))}
                  >
                    {t("delete")}
                  </Button>
                </div>
              </div>
            ))}
            {!housing.length ? <div className="text-sm text-zinc-600">{t("noHousingLoaded")}</div> : null}
          </div>
        </div>
      </Card>

      <Card
        title={t("companyConfigTitle")}
        right={
          <div className="flex items-center gap-2">
            <Button onClick={onSave}>{t("save")}</Button>
          </div>
        }
      >
        <div className="grid gap-6">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-zinc-700">{t("company")}</span>
            <Badge color="emerald">{params.companyId}</Badge>
          </div>

          <div className="grid gap-3 md:grid-cols-3">
            <Input
              label={t("hourlyRateDefault")}
              inputMode="decimal"
              value={String(config.hourlyRateDefault)}
              onChange={(e) => updateNumber("hourlyRateDefault", e.target.value)}
            />
            <Input
              label={t("housingDeductionDefault")}
              inputMode="decimal"
              value={String(config.housingDeductionDefault)}
              onChange={(e) => updateNumber("housingDeductionDefault", e.target.value)}
            />
            <Input
              label={t("absenceFineDefault")}
              inputMode="decimal"
              value={String(config.absenceFineDefault)}
              onChange={(e) => updateNumber("absenceFineDefault", e.target.value)}
            />
          </div>
        </div>
      </Card>
    </div>
  );
}
