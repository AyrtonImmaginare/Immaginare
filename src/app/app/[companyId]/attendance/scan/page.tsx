"use client";

import { Button, Card, Input } from "@/components/ui";
import { createAttendanceLog, getCompanyProfile, listAttendanceLogs, listEmployees } from "@/lib/data";
import { useI18n } from "@/lib/i18n";
import { parseAttendanceQr } from "@/lib/qr";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

function nowIsoLocal() {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  const hh = String(d.getHours()).padStart(2, "0");
  const mi = String(d.getMinutes()).padStart(2, "0");
  const ss = String(d.getSeconds()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}T${hh}:${mi}:${ss}`;
}

export default function AttendanceScanPage({ params }: { params: { companyId: string } }) {
  const { t } = useI18n();
  const [company, setCompany] = useState<{ id: string; name: string; currency: string } | null>(null);
  const [employees, setEmployees] = useState<Awaited<ReturnType<typeof listEmployees>>>([]);
  const [logs, setLogs] = useState<Awaited<ReturnType<typeof listAttendanceLogs>>>([]);
  const [scanText, setScanText] = useState("");
  const [scanError, setScanError] = useState("");
  const [employeeId, setEmployeeId] = useState<string>("");
  const [nextType, setNextType] = useState<"IN" | "OUT">("IN");
  const [confirmMsg, setConfirmMsg] = useState<string>("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [companyProfile, emps, l] = await Promise.all([
          getCompanyProfile(params.companyId),
          listEmployees(params.companyId),
          listAttendanceLogs(params.companyId),
        ]);
        if (cancelled) return;
        setCompany(companyProfile);
        setEmployees(emps);
        setLogs(l);
      } catch (error) {
        console.error("Error loading attendance data:", error);
        if (cancelled) return;
        setCompany({ id: params.companyId, name: params.companyId, currency: "PLN" });
        setEmployees([]);
        setLogs([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [params.companyId]);

  const employee = useMemo(() => employees.find((e) => e.id === employeeId) ?? null, [employeeId, employees]);

  const computeNextType = (empId: string) => {
    const last = logs
      .filter((l) => l.employeeId === empId)
      .sort((a, b) => (a.ts < b.ts ? 1 : -1))[0];
    return !last ? "IN" : last.type === "IN" ? "OUT" : "IN";
  };

  const onScan = () => {
    setScanError("");
    setConfirmMsg("");
    const parsed = parseAttendanceQr(scanText);
    if (!parsed?.employeeId) {
      setScanError(t("qrInvalid"));
      return;
    }
    if (parsed.companyId && parsed.companyId !== params.companyId) {
      setScanError(t("qrOtherCompany"));
      return;
    }
    setEmployeeId(parsed.employeeId);
    setNextType(computeNextType(parsed.employeeId));
  };

  const onRegister = async () => {
    if (!employeeId) return;
    const ts = nowIsoLocal();
    await createAttendanceLog(params.companyId, {
      id: `${params.companyId}-${employeeId}-${nextType}-${ts}`,
      companyId: params.companyId,
      employeeId,
      type: nextType,
      ts,
      source: "admin",
    });
    const updated = await listAttendanceLogs(params.companyId);
    setLogs(updated);
    setNextType(computeNextType(employeeId));
    setConfirmMsg(nextType === "IN" ? `${t("entryRegistered")} ${ts.slice(11, 16)}` : `${t("exitRegistered")} ${ts.slice(11, 16)}`);
  };

  if (!company) {
    return (
      <div className="grid gap-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xl font-semibold">{t("scanQr")}</div>
            <div className="mt-1 text-sm text-zinc-600">{t("loadingCompany")}</div>
          </div>
        </div>
        <div className="text-center py-8 text-zinc-500">{t("loadingAttendanceData")}</div>
      </div>
    );
  }

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-xl font-semibold">{t("scanQr")}</div>
          <div className="mt-1 text-sm text-zinc-600">{company.name}</div>
        </div>
        <div className="flex items-center gap-2">
          <Link href={`/app/${params.companyId}/attendance/logs`}>
            <Button variant="secondary">{t("attendanceLogs")}</Button>
          </Link>
        </div>
      </div>

      <Card title={t("scanInstruction")}>
        <div className="grid gap-3">
          <Input label="QR" value={scanText} onChange={(e) => setScanText(e.target.value)} placeholder={t("qrPlaceholder")} />
          <div className="flex flex-wrap gap-2">
            <Button onClick={onScan}>{t("scanQr")}</Button>
            <Button
              variant="secondary"
              onClick={() => {
                setScanText("");
                setScanError("");
                setEmployeeId("");
                setConfirmMsg("");
              }}
            >
              {t("clear")}
            </Button>
          </div>
          {scanError ? <div className="text-xs text-rose-700">{scanError}</div> : null}
        </div>
      </Card>

      {employeeId ? (
        <Card title={t("scanResult")}>
          <div className="grid gap-4">
            <div className="rounded-2xl border border-zinc-200 bg-white p-4">
              <div className="text-xs font-semibold text-zinc-500">{t("employee")}</div>
              <div className="mt-1 text-xl font-semibold text-zinc-900">{employee?.name ?? t("employeeNotFound")}</div>
              <div className="mt-1 text-sm text-zinc-600">{employee ? `#${employee.number} · ${employee.position}` : employeeId}</div>
            </div>
            <Button onClick={onRegister} disabled={!employee} variant={nextType === "OUT" ? "danger" : "primary"}>
              {nextType === "IN" ? t("registerEntry") : t("registerExit")}
            </Button>
            {confirmMsg ? (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-900">
                <div className="text-sm font-semibold">{confirmMsg}</div>
              </div>
            ) : null}
          </div>
        </Card>
      ) : null}
    </div>
  );
}
