"use client";

import { Button, Card, Input, Select } from "@/components/ui";
import { getCompanyProfile, listEmployees } from "@/lib/data";
import { useI18n } from "@/lib/i18n";
import { Logo } from "@/components/Logo";
import { Globe } from "lucide-react";
import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";

const WARSAW_TZ = "Europe/Warsaw";

function formatTimeWarsaw(d: Date) {
  return new Intl.DateTimeFormat("pl-PL", {
    timeZone: WARSAW_TZ,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(d);
}

function formatDateWarsaw(d: Date) {
  return new Intl.DateTimeFormat("pl-PL", {
    timeZone: WARSAW_TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(d);
}

export default function WorkerPage({ params }: { params: { companyId: string } }) {
  const { t } = useI18n();
  const router = useRouter();
  const [company, setCompany] = useState<Awaited<ReturnType<typeof getCompanyProfile>> | null>(null);
  const [employees, setEmployees] = useState<Awaited<ReturnType<typeof listEmployees>>>([]);
  const searchParams = useSearchParams();

  const [tick, setTick] = useState(() => new Date());
  
  // Login state
  const [selectedEmpId, setSelectedEmpId] = useState("");
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => setTick(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [profile, emps] = await Promise.all([
        getCompanyProfile(params.companyId),
        listEmployees(params.companyId),
      ]);
      if (cancelled) return;
      setCompany(profile);
      setEmployees(emps);
    })();
    return () => {
      cancelled = true;
    };
  }, [params.companyId]);

  const onLogin = () => {
    setError("");
    const emp = employees.find((e) => e.id === selectedEmpId);
    if (!emp) {
      setError(t("employeeNotFound"));
      return;
    }
    // Simple auth: Check if entered PIN matches employee number
    // In a real app, this should be a secure hash or separate field
    if (pin.trim() === String(emp.number)) {
      setLoading(true);
      const isDemo = searchParams.get("demo") === "1";
      router.push(`/worker/${params.companyId}/dashboard?employeeId=${encodeURIComponent(emp.id)}${isDemo ? "&demo=1" : ""}`);
    } else {
      setError(t("pinError"));
    }
  };

  // Get i18n context for language switching
  const { lang, setLang } = useI18n();

  return (
    <div className="min-h-screen bg-zinc-50">
      {/* Header with Language Selector */}
      <header className="bg-white border-b border-zinc-200 px-4 py-3">
        <div className="max-w-md mx-auto flex items-center justify-between">
          <Logo />
          <div className="flex items-center gap-2">
            <Globe className="h-4 w-4 text-zinc-500" />
            <div className="flex gap-1">
              {(["es", "pl", "en", "uk"] as const).map((l) => (
                <button
                  key={l}
                  onClick={() => setLang(l)}
                  className={`px-2 py-1 text-xs rounded ${
                    lang === l
                      ? "bg-sky-100 text-sky-800 font-bold"
                      : "text-zinc-500 hover:bg-zinc-100"
                  }`}
                >
                  {l.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      <div className="mx-auto grid w-full max-w-md gap-6 px-4 py-10">
        <div className="text-center">
          <div className="text-sm font-medium text-zinc-600">{company?.name ?? params.companyId}</div>
          <div className="mt-3 text-6xl font-semibold tracking-tight text-zinc-900">
            {formatTimeWarsaw(tick)}
          </div>
          <div className="mt-2 text-sm text-zinc-600">{formatDateWarsaw(tick)}</div>
        </div>

      <Card title={t("signIn")}>
        <div className="grid gap-4">
          <Select
            label={t("employee")}
            value={selectedEmpId}
            onChange={(e) => setSelectedEmpId(e.target.value)}
          >
            <option value="">{t("selectEmployee")}</option>
            {employees.map((e) => (
              <option key={e.id} value={e.id}>
                {e.name}
              </option>
            ))}
          </Select>
          
          <Input
            label={t("pinLabel")}
            type="password"
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            placeholder="****"
          />

          {error ? <div className="text-sm text-red-600">{error}</div> : null}

          <Button onClick={onLogin} disabled={loading || !selectedEmpId || !pin} variant="primary">
            {loading ? t("entering") : t("enter")}
          </Button>
        </div>
      </Card>
    </div>
    </div>
  );
}
