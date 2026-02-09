"use client";

import { Button, Card } from "@/components/ui";
import { getCompanyProfile, listEmployees, upsertAbsence } from "@/lib/data";
import { useI18n, Language } from "@/lib/i18n";
import { buildEmployeeAttendanceUrl } from "@/lib/qr";
import { AbsenceNotice } from "@/lib/demoStore";
import Link from "next/link";
import QRCode from "react-qr-code";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";

export default function WorkerProfile({ params }: { params: { companyId: string } }) {
  const { t, setLang, lang } = useI18n();
  const searchParams = useSearchParams();
  const employeeId = searchParams.get("employeeId") ?? "";
  const isDemo = searchParams.get("demo") === "1";
  const chosenEmployeeId = employeeId || "demo-emp";

  const [origin, setOrigin] = useState("");
  const [company, setCompany] = useState<Awaited<ReturnType<typeof getCompanyProfile>> | null>(null);
  const [employees, setEmployees] = useState<Awaited<ReturnType<typeof listEmployees>>>([]);

  // Absence state
  const [absenceDate, setAbsenceDate] = useState("");
  const [absenceLoading, setAbsenceLoading] = useState(false);
  const [absenceResult, setAbsenceResult] = useState<{ success: boolean; msg: string } | null>(null);

  // Date constraints
  const { minDate, maxDate } = useMemo(() => {
    const now = new Date();
    
    // Min date: Rule is "Before 12:00 PM of the previous day".
    // If it is currently BEFORE 12:00 PM, we can report for Tomorrow (Now + 1 day).
    // If it is currently AFTER 12:00 PM, we must report for Day After Tomorrow (Now + 2 days).
    const min = new Date(now);
    if (now.getHours() < 12) {
      min.setDate(now.getDate() + 1);
    } else {
      min.setDate(now.getDate() + 2);
    }
    
    // Max date: End of current month
    const max = new Date(now.getFullYear(), now.getMonth() + 1, 0);

    const formatDate = (d: Date) => {
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    };

    return {
      minDate: formatDate(min),
      maxDate: formatDate(max),
    };
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined") setOrigin(window.location.origin);
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (isDemo) {
        const demoCompany = { id: params.companyId, name: "Empresa Demo", currency: "PLN" };
        const demoEmployees = [
          {
            id: "demo-emp",
            companyId: params.companyId,
            number: 1,
            name: "Trabajador Demo",
            position: "Operario",
            housing: "—",
            isDriver: false,
            hourlyRate: 25,
            housingDeduction: 0,
          },
        ];
        if (cancelled) return;
        setCompany(demoCompany);
        setEmployees(demoEmployees);
      } else {
        const [profile, emps] = await Promise.all([
          getCompanyProfile(params.companyId),
          listEmployees(params.companyId),
        ]);
        if (cancelled) return;
        setCompany(profile);
        setEmployees(emps);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isDemo, params.companyId]);

  const employee = useMemo(() => employees.find((e) => e.id === chosenEmployeeId) ?? null, [employees, chosenEmployeeId]);

  const qrValue = useMemo(() => {
    if (!origin || !chosenEmployeeId) return "";
    return buildEmployeeAttendanceUrl(origin, params.companyId, chosenEmployeeId);
  }, [origin, params.companyId, chosenEmployeeId]);

  const handleAbsenceSubmit = async () => {
    if (!absenceDate || !chosenEmployeeId) return;
    setAbsenceLoading(true);
    setAbsenceResult(null);

    try {
      // Calculate notice period based on 12:00 PM rule
      // Rule: Must notify by 12:00 PM of the day BEFORE the absence.
      const target = new Date(absenceDate + "T00:00:00");
      const now = new Date();
      
      // Deadline: 12:00 PM on the day before the absence
      const deadline = new Date(target);
      deadline.setDate(deadline.getDate() - 1);
      deadline.setHours(12, 0, 0, 0);
      
      const isLate = now.getTime() > deadline.getTime();

      const status: AbsenceNotice = isLate ? "no_aviso" : "aviso";

      await upsertAbsence(params.companyId, chosenEmployeeId, absenceDate, status);
      
      setAbsenceResult({
        success: true,
        msg: isLate ? t("lateNotice") : t("onTimeNotice"),
      });
    } catch (err) {
      console.error(err);
      setAbsenceResult({ success: false, msg: t("error") });
    } finally {
      setAbsenceLoading(false);
    }
  };

  return (
    <div className="mx-auto grid w-full max-w-3xl gap-6 px-4 py-10 bg-zinc-950 text-zinc-50">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-sm font-medium text-emerald-400">{company?.name ?? params.companyId}</div>
          <div className="mt-1 text-xl font-semibold text-zinc-50">{employee?.name ?? t("employeeNotFound")}</div>
        </div>
        <div className="flex items-center gap-2">
          <Link href={`/worker/${params.companyId}/dashboard?employeeId=${encodeURIComponent(chosenEmployeeId)}${isDemo ? "&demo=1" : ""}`}>
            <Button size="sm" variant="secondary">{t("dashboard")}</Button>
          </Link>
          <Link href={`/worker/${params.companyId}/history?employeeId=${encodeURIComponent(chosenEmployeeId)}${isDemo ? "&demo=1" : ""}`}>
            <Button size="sm" variant="secondary">{t("history")}</Button>
          </Link>
          <Link href={`/worker/${params.companyId}/profile?employeeId=${encodeURIComponent(chosenEmployeeId)}${isDemo ? "&demo=1" : ""}`}>
            <Button size="sm" variant="primary">{t("profile")}</Button>
          </Link>
          <Link href={`/worker/${params.companyId}/notifications?employeeId=${encodeURIComponent(chosenEmployeeId)}${isDemo ? "&demo=1" : ""}`}>
            <Button size="sm" variant="secondary">{t("notifications")}</Button>
          </Link>
        </div>
      </div>

      {!employeeId ? (
        <Card variant="dark">
          <div className="text-sm text-zinc-300">{t("workerScanRequired")}</div>
        </Card>
      ) : null}

      <Card title={t("myQr")} variant="dark">
        <div className="grid gap-4 place-items-center">
          {qrValue ? <QRCode value={qrValue} size={180} /> : null}
        </div>
      </Card>

      <Card title={t("appConfiguration")} variant="dark">
        <div className="flex flex-col gap-4">
          <label className="text-sm text-zinc-400">{t("selectLanguage")}</label>
          <div className="flex gap-2">
            <Button 
              size="sm" 
              variant={lang === "es" ? "primary" : "secondary"}
              onClick={() => setLang("es")}
            >
              Español
            </Button>
            <Button 
              size="sm" 
              variant={lang === "pl" ? "primary" : "secondary"}
              onClick={() => setLang("pl")}
            >
              Polski
            </Button>
            <Button 
              size="sm" 
              variant={lang === "en" ? "primary" : "secondary"}
              onClick={() => setLang("en")}
            >
              English
            </Button>
            <Button 
              size="sm" 
              variant={lang === "uk" ? "primary" : "secondary"}
              onClick={() => setLang("uk")}
            >
              Українська
            </Button>
          </div>
        </div>
      </Card>

      <Card title={t("reportAbsence")} variant="dark">
        <div className="grid gap-4">
          <div className="text-sm text-zinc-400">{t("absenceWarning")}</div>
          <div className="flex flex-col gap-2">
            <label className="text-xs font-medium text-zinc-300">{t("absenceDate")}</label>
            <input
              type="date"
              className="w-full rounded bg-zinc-900 border border-zinc-700 px-3 py-2 text-sm text-zinc-100 focus:outline-none focus:border-emerald-500"
              value={absenceDate}
              onChange={(e) => setAbsenceDate(e.target.value)}
              onClick={(e) => e.currentTarget.showPicker()}
              min={minDate}
              max={maxDate}
            />
          </div>
          <Button 
            onClick={handleAbsenceSubmit} 
            disabled={!absenceDate || absenceLoading}
            variant="primary"
          >
            {absenceLoading ? "..." : t("submitAbsence")}
          </Button>
          {absenceResult && (
            <div className={`text-sm font-medium ${absenceResult.msg.includes("multa") || absenceResult.msg.includes("kara") ? "text-amber-400" : "text-emerald-400"}`}>
              {absenceResult.msg}
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
