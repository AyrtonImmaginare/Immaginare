"use client";

import { Badge, Button, Card } from "@/components/ui";
import { getCompanyProfile, listAttendanceLogs, listEmployees, listAdvances, listPayments, createPayment } from "@/lib/data";
import { computeWorkSessionsForEmployee, inMonth, monthKey, sumHours, formatDate, formatTime } from "@/lib/calc";
import { defaultCompanyConfig, matchDepartment, computeBonus } from "@/lib/companyConfig";
import { useI18n } from "@/lib/i18n";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";

export default function WorkerDashboard({ params }: { params: { companyId: string } }) {
  const { t } = useI18n();
  const searchParams = useSearchParams();
  const employeeId = searchParams.get("employeeId") ?? "";
  const isDemo = searchParams.get("demo") === "1";
  const chosenEmployeeId = employeeId || "demo-emp";

  const [company, setCompany] = useState<Awaited<ReturnType<typeof getCompanyProfile>> | null>(null);
  const [employees, setEmployees] = useState<Awaited<ReturnType<typeof listEmployees>>>([]);
  const [logs, setLogs] = useState<Awaited<ReturnType<typeof listAttendanceLogs>>>([]);
  const [advances, setAdvances] = useState<Awaited<ReturnType<typeof listAdvances>>>([]);
  const [companyConfig, setCompanyConfig] = useState<ReturnType<typeof defaultCompanyConfig> | null>(null);
  const [payments, setPayments] = useState<Awaited<ReturnType<typeof listPayments>>>([]);
  const [creating, setCreating] = useState<boolean>(false);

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
        const now = new Date();
        const ymd = (d: Date) => d.toISOString().slice(0, 10);
        const hhmm = (h: number, m: number) => `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:00`;
        const day = (offset: number) => {
          const d = new Date(now);
          d.setDate(d.getDate() - offset);
          return d;
        };
        const makeTs = (d: Date, time: string) => `${ymd(d)}T${time}`;
        const demoLogs = [
          { id: `${params.companyId}-demo-1`, companyId: params.companyId, employeeId: "demo-emp", type: "IN" as const, ts: makeTs(day(3), hhmm(8, 0)), source: "qr" as const },
          { id: `${params.companyId}-demo-2`, companyId: params.companyId, employeeId: "demo-emp", type: "OUT" as const, ts: makeTs(day(3), hhmm(16, 15)), source: "qr" as const },
          { id: `${params.companyId}-demo-3`, companyId: params.companyId, employeeId: "demo-emp", type: "IN" as const, ts: makeTs(day(2), hhmm(8, 5)), source: "qr" as const },
          { id: `${params.companyId}-demo-4`, companyId: params.companyId, employeeId: "demo-emp", type: "OUT" as const, ts: makeTs(day(2), hhmm(16, 10)), source: "qr" as const },
          { id: `${params.companyId}-demo-5`, companyId: params.companyId, employeeId: "demo-emp", type: "IN" as const, ts: makeTs(day(1), hhmm(8, 2)), source: "qr" as const },
          { id: `${params.companyId}-demo-6`, companyId: params.companyId, employeeId: "demo-emp", type: "OUT" as const, ts: makeTs(day(1), hhmm(16, 5)), source: "qr" as const },
        ];
        const demoAdvances = [
          { id: `${params.companyId}-adv-1`, companyId: params.companyId, employeeId: "demo-emp", amount: 100, ts: makeTs(day(10), hhmm(9, 0)), note: "Transporte" },
          { id: `${params.companyId}-adv-2`, companyId: params.companyId, employeeId: "demo-emp", amount: 50, ts: makeTs(day(5), hhmm(9, 0)), note: "Adelanto" },
        ];
        if (cancelled) return;
        setCompany(demoCompany);
        setEmployees(demoEmployees);
        setLogs(demoLogs);
        setAdvances(demoAdvances);
        setCompanyConfig(defaultCompanyConfig(demoCompany));
        setPayments([]);
      } else {
        const [profile, emps, l, adv, pays] = await Promise.all([
          getCompanyProfile(params.companyId),
          listEmployees(params.companyId),
          listAttendanceLogs(params.companyId),
          listAdvances(params.companyId),
          listPayments(params.companyId),
        ]);
        if (cancelled) return;
        setCompany(profile);
        setEmployees(emps);
        setLogs(l);
        setAdvances(adv);
        setPayments(pays);
        setCompanyConfig(defaultCompanyConfig(profile));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isDemo, params.companyId]);

  const employee = useMemo(() => employees.find((e) => e.id === chosenEmployeeId) ?? null, [employees, chosenEmployeeId]);
  const empLogs = useMemo(() => logs.filter((l) => l.employeeId === chosenEmployeeId), [logs, chosenEmployeeId]);
  const sessions = useMemo(() => computeWorkSessionsForEmployee(empLogs), [empLogs]);

  const ym = monthKey(new Date());
  const monthHours = useMemo(
    () => sumHours(sessions.filter((s) => inMonth(s.inTs, ym))),
    [sessions, ym],
  );
  const totalHours = useMemo(() => sumHours(sessions), [sessions]);

  const currency = company?.currency ?? "PLN";
  const rate = useMemo(() => {
    const cfg = companyConfig ?? defaultCompanyConfig(company);
    const dept = matchDepartment(cfg.departments, employee?.position ?? "");
    return dept?.hourlyRate ?? employee?.hourlyRate ?? cfg.hourlyRateDefault;
  }, [company, companyConfig, employee]);
  const grossBase = Math.round(totalHours * rate * 100) / 100;
  const bonus = useMemo(() => computeBonus(totalHours, (companyConfig ?? defaultCompanyConfig(company)).bonusTiers), [company, companyConfig, totalHours]);
  const housingDeduction = useMemo(() => {
    const cfg = companyConfig ?? defaultCompanyConfig(company);
    return ((employee?.housingDeduction ?? cfg.housingDeductionDefault) || 0) * (employee?.housing && employee.housing !== "—" ? 1 : 0);
  }, [company, companyConfig, employee]);
  const empAdvances = useMemo(() => advances.filter((a) => a.employeeId === employeeId).reduce((acc, a) => acc + a.amount, 0), [advances, employeeId]);
  const netToDate = Math.max(0, Math.round((grossBase + bonus - housingDeduction - empAdvances) * 100) / 100);
  const empPayments = useMemo(() => payments.filter((p) => p.employeeId === chosenEmployeeId), [payments, chosenEmployeeId]);
  const canRegisterPayment = chosenEmployeeId && netToDate > 0;
  const nowIso = new Date().toISOString().slice(0, 19);

  const onRegisterPayment = async () => {
    if (!canRegisterPayment) return;
    setCreating(true);
    try {
      const next = await createPayment(params.companyId, {
        employeeId: chosenEmployeeId,
        amount: netToDate,
        ts: nowIso,
        note: undefined,
        deductions: [
          { label: t("housingDeduction"), amount: housingDeduction },
          { label: t("advances"), amount: empAdvances },
        ],
      });
      setPayments(next);
    } finally {
      setCreating(false);
    }
  };

  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth();
  const lastDayOfMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const daysLeft = lastDayOfMonth - now.getDate();

  return (
    <div className="mx-auto grid w-full max-w-3xl gap-6 px-4 py-10 bg-zinc-950 text-zinc-50">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-sm font-medium text-emerald-400">{company?.name ?? params.companyId}</div>
          <div className="mt-1 text-xl font-semibold text-zinc-50">{employee?.name ?? t("employeeNotFound")}</div>
        </div>
        <div className="flex items-center gap-2">
          <Link href={`/worker/${params.companyId}/dashboard?employeeId=${encodeURIComponent(chosenEmployeeId)}${isDemo ? "&demo=1" : ""}`}>
            <Button size="sm" variant="primary">{t("dashboard")}</Button>
          </Link>
          <Link href={`/worker/${params.companyId}/history?employeeId=${encodeURIComponent(chosenEmployeeId)}${isDemo ? "&demo=1" : ""}`}>
            <Button size="sm" variant="secondary">{t("history")}</Button>
          </Link>
          <Link href={`/worker/${params.companyId}/profile?employeeId=${encodeURIComponent(chosenEmployeeId)}${isDemo ? "&demo=1" : ""}`}>
            <Button size="sm" variant="secondary">{t("profile")}</Button>
          </Link>
          <Link href={`/worker/${params.companyId}/notifications?employeeId=${encodeURIComponent(chosenEmployeeId)}${isDemo ? "&demo=1" : ""}`}>
            <Button size="sm" variant="secondary">{t("notifications")}</Button>
          </Link>
        </div>
      </div>

      {!chosenEmployeeId ? (
        <Card>
          <div className="text-sm text-zinc-700">{t("workerScanRequired")}</div>
        </Card>
      ) : null}

      <Card title={t("workerDashboardTitle")} variant="dark">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-emerald-900/30 bg-zinc-900 p-4">
            <div className="text-xs font-semibold text-emerald-300">{t("thisMonthHours")}</div>
            <div className="mt-1 text-3xl font-semibold text-zinc-50">{monthHours.toFixed(2)}</div>
          </div>
          <div className="rounded-2xl border border-emerald-900/30 bg-zinc-900 p-4 flex flex-col justify-center gap-4">
            <div>
                <div className="text-xs font-semibold text-emerald-300">{t("daysLeftMonth")}</div>
                <div className="mt-1 text-3xl font-semibold text-zinc-50">{daysLeft}</div>
            </div>
          </div>
        </div>
      </Card>

      

      <Card title={t("payroll")} variant="dark">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-emerald-900/30 bg-zinc-900 p-4">
            <div className="text-xs font-semibold text-emerald-300">{t("net")}</div>
            <div className="mt-1 text-3xl font-semibold text-zinc-50">
              {new Intl.NumberFormat("pl-PL", { style: "currency", currency }).format(netToDate)}
            </div>
            <div className="mt-2 grid gap-2">
              <div className="text-xs text-zinc-300">{t("housingDeduction")}: {new Intl.NumberFormat("pl-PL", { style: "currency", currency }).format(housingDeduction)}</div>
              <div className="text-xs text-zinc-300">{t("advances")}: {new Intl.NumberFormat("pl-PL", { style: "currency", currency }).format(empAdvances)}</div>
            </div>
            <div className="mt-3 grid gap-2">
              {/* Read-only view for worker */}
              {/* <Button disabled={!canRegisterPayment || creating} onClick={onRegisterPayment} variant="primary">
                {t("save")}
              </Button> */}
            </div>
          </div>
          <div className="rounded-2xl border border-emerald-900/30 bg-zinc-900 p-4">
            <div className="text-xs font-semibold text-emerald-300">{t("rateApplied")}</div>
            <div className="mt-1 text-3xl font-semibold text-zinc-50">
              {new Intl.NumberFormat("pl-PL", { style: "currency", currency }).format(rate)}
            </div>
          </div>
        </div>
      </Card>

      <Card title={t("sessions")} variant="dark">
        <div className="grid gap-2">
          {sessions.slice(-10).reverse().map((s) => (
            <div key={`${s.inTs}|${s.outTs}`} className="rounded-2xl border border-emerald-900/30 bg-zinc-900 p-4">
              <div className="flex items-center justify-between">
                <div className="text-sm font-medium text-zinc-50">{formatDate(s.inTs)}</div>
                <Badge>{s.hours.toFixed(2)} {t("hours")}</Badge>
              </div>
              <div className="mt-1 text-xs text-zinc-300">
                {t("entry")}: {formatTime(s.inTs)} · {t("exit")}: {formatTime(s.outTs)}
              </div>
            </div>
          ))}
          {sessions.length === 0 ? (
            <div className="text-sm text-zinc-300">—</div>
          ) : null}
        </div>
      </Card>
    </div>
  );
}
