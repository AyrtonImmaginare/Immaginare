"use client";

import { Button, Card, Select, Badge } from "@/components/ui";
import { getCompanyProfile, listAttendanceLogs, listEmployees, listAdvances, listPayments } from "@/lib/data";
import { computeWorkSessionsForEmployee, formatDate, formatTime, monthKey, inMonth } from "@/lib/calc";
import { useI18n } from "@/lib/i18n";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";

export default function WorkerHistory({ params }: { params: { companyId: string } }) {
  const { t, lang } = useI18n();
  const searchParams = useSearchParams();
  const employeeId = searchParams.get("employeeId") ?? "";
  const isDemo = searchParams.get("demo") === "1";
  const chosenEmployeeId = employeeId || "demo-emp";

  const [company, setCompany] = useState<Awaited<ReturnType<typeof getCompanyProfile>> | null>(null);
  const [employees, setEmployees] = useState<Awaited<ReturnType<typeof listEmployees>>>([]);
  const [logs, setLogs] = useState<Awaited<ReturnType<typeof listAttendanceLogs>>>([]);
  const [advances, setAdvances] = useState<Awaited<ReturnType<typeof listAdvances>>>([]);
  const [payments, setPayments] = useState<Awaited<ReturnType<typeof listPayments>>>([]);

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
          { id: `${params.companyId}-demo-1`, companyId: params.companyId, employeeId: "demo-emp", type: "IN" as const, ts: makeTs(day(12), hhmm(8, 0)), source: "qr" as const },
          { id: `${params.companyId}-demo-2`, companyId: params.companyId, employeeId: "demo-emp", type: "OUT" as const, ts: makeTs(day(12), hhmm(16, 10)), source: "qr" as const },
          { id: `${params.companyId}-demo-3`, companyId: params.companyId, employeeId: "demo-emp", type: "IN" as const, ts: makeTs(day(10), hhmm(8, 5)), source: "qr" as const },
          { id: `${params.companyId}-demo-4`, companyId: params.companyId, employeeId: "demo-emp", type: "OUT" as const, ts: makeTs(day(10), hhmm(16, 0)), source: "qr" as const },
          { id: `${params.companyId}-demo-5`, companyId: params.companyId, employeeId: "demo-emp", type: "IN" as const, ts: makeTs(day(8), hhmm(8, 2)), source: "qr" as const },
          { id: `${params.companyId}-demo-6`, companyId: params.companyId, employeeId: "demo-emp", type: "OUT" as const, ts: makeTs(day(8), hhmm(16, 20)), source: "qr" as const },
          { id: `${params.companyId}-demo-7`, companyId: params.companyId, employeeId: "demo-emp", type: "IN" as const, ts: makeTs(day(6), hhmm(8, 10)), source: "qr" as const },
          { id: `${params.companyId}-demo-8`, companyId: params.companyId, employeeId: "demo-emp", type: "OUT" as const, ts: makeTs(day(6), hhmm(15, 55)), source: "qr" as const },
          { id: `${params.companyId}-demo-9`, companyId: params.companyId, employeeId: "demo-emp", type: "IN" as const, ts: makeTs(day(4), hhmm(8, 0)), source: "qr" as const },
          { id: `${params.companyId}-demo-10`, companyId: params.companyId, employeeId: "demo-emp", type: "OUT" as const, ts: makeTs(day(4), hhmm(16, 5)), source: "qr" as const },
          { id: `${params.companyId}-demo-11`, companyId: params.companyId, employeeId: "demo-emp", type: "IN" as const, ts: makeTs(day(2), hhmm(8, 3)), source: "qr" as const },
          { id: `${params.companyId}-demo-12`, companyId: params.companyId, employeeId: "demo-emp", type: "OUT" as const, ts: makeTs(day(2), hhmm(16, 12)), source: "qr" as const },
        ];
        const demoAdvances = [
          { id: `${params.companyId}-adv-1`, companyId: params.companyId, employeeId: "demo-emp", amount: 100, ts: makeTs(day(10), hhmm(9, 0)), note: "Transporte" },
          { id: `${params.companyId}-adv-2`, companyId: params.companyId, employeeId: "demo-emp", amount: 50, ts: makeTs(day(5), hhmm(9, 0)), note: "Adelanto" },
        ];
        const demoPayments = [
            { id: `${params.companyId}-pay-1`, companyId: params.companyId, employeeId: "demo-emp", amount: 2500, ts: makeTs(day(30), hhmm(12, 0)), note: "Nómina mes pasado", deductions: [] },
        ];

        if (cancelled) return;
        setCompany(demoCompany);
        setEmployees(demoEmployees);
        setLogs(demoLogs);
        setAdvances(demoAdvances);
        setPayments(demoPayments);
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
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isDemo, params.companyId]);

  const employee = useMemo(() => employees.find((e) => e.id === chosenEmployeeId) ?? null, [employees, chosenEmployeeId]);
  const empLogs = useMemo(() => logs.filter((l) => l.employeeId === chosenEmployeeId), [logs, chosenEmployeeId]);
  const sessions = useMemo(() => computeWorkSessionsForEmployee(empLogs), [empLogs]);
  const empAdvances = useMemo(() => advances.filter((a) => a.employeeId === chosenEmployeeId), [advances, chosenEmployeeId]);
  const empPayments = useMemo(() => payments.filter((p) => p.employeeId === chosenEmployeeId), [payments, chosenEmployeeId]);

  const currentYm = monthKey(new Date());
  const [selectedYm, setSelectedYm] = useState<string>(currentYm);
  const months = useMemo(() => {
    const list: string[] = [];
    const d = new Date();
    for (let i = 0; i < 6; i++) {
      const x = new Date(d);
      x.setMonth(d.getMonth() - i);
      list.push(monthKey(x));
    }
    return list;
  }, []);

  const monthSessions = sessions.filter((s) => inMonth(s.inTs, selectedYm));
  const monthHours = useMemo(() => monthSessions.reduce((acc, s) => acc + s.hours, 0), [monthSessions]);
  
  const monthAdvances = useMemo(() => empAdvances.filter((a) => inMonth(a.ts, selectedYm)), [empAdvances, selectedYm]);
  const monthPayments = useMemo(() => empPayments.filter((p) => inMonth(p.ts, selectedYm)), [empPayments, selectedYm]);

  const grouped = useMemo(() => {
    const m = new Map<string, typeof monthSessions>();
    for (const s of monthSessions) {
      const arr = m.get(s.dateKey) ?? [];
      arr.push(s);
      m.set(s.dateKey, arr);
    }
    return Array.from(m.entries()).sort((a, b) => (a[0] < b[0] ? 1 : -1));
  }, [monthSessions]);

  const currency = company?.currency ?? "PLN";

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
            <Button size="sm" variant="primary">{t("history")}</Button>
          </Link>
          <Link href={`/worker/${params.companyId}/profile?employeeId=${encodeURIComponent(chosenEmployeeId)}${isDemo ? "&demo=1" : ""}`}>
            <Button size="sm" variant="secondary">{t("profile")}</Button>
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

      <div className="flex items-center gap-2 justify-end">
          <span className="text-sm text-zinc-400">{t("monthly")}:</span>
          <Select
            value={selectedYm}
            onChange={(e) => setSelectedYm(e.target.value)}
            className="border-zinc-700 bg-zinc-800 text-zinc-100"
            aria-label="month"
          >
            {months.map((m) => (
              <option key={m} value={m}>{m}</option>
            ))}
          </Select>
      </div>

      {/* Payments Section */}
      <Card title={t("payroll")} variant="dark">
        <div className="grid gap-2">
            {monthPayments.map((p) => (
                <div key={p.id} className="rounded-2xl border border-emerald-900/30 bg-zinc-900 p-4">
                    <div className="flex items-center justify-between">
                        <div className="text-sm font-medium text-zinc-50">{formatDate(p.ts)}</div>
                        <Badge color="emerald">{new Intl.NumberFormat("pl-PL", { style: "currency", currency }).format(p.amount)}</Badge>
                    </div>
                    {p.note && <div className="mt-1 text-xs text-zinc-400">{p.note}</div>}
                </div>
            ))}
            {monthPayments.length === 0 ? <div className="text-sm text-zinc-500">—</div> : null}
        </div>
      </Card>

      {/* Advances Section */}
      <Card title={t("advances")} variant="dark">
        <div className="grid gap-2">
            {monthAdvances.map((a) => (
                <div key={a.id} className="rounded-2xl border border-amber-900/30 bg-zinc-900 p-4">
                    <div className="flex items-center justify-between">
                        <div className="text-sm font-medium text-zinc-50">{formatDate(a.ts)}</div>
                        <Badge color="amber">-{new Intl.NumberFormat(lang === "es" ? "es-ES" : lang === "pl" ? "pl-PL" : lang === "uk" ? "uk-UA" : "en-US", { style: "currency", currency }).format(a.amount)}</Badge>
                    </div>
                    {a.note && <div className="mt-1 text-xs text-zinc-400">{a.note}</div>}
                </div>
            ))}
            {monthAdvances.length === 0 ? <div className="text-sm text-zinc-500">—</div> : null}
        </div>
      </Card>

      {/* Attendance History Section */}
      <Card title={`${t("history")} · ${monthHours.toFixed(2)} ${t("hours")}`} variant="dark">
        <div className="grid gap-2">
          {grouped.map(([dateKey, list]) => {
            const hours = list.reduce((acc, s) => acc + s.hours, 0);
            return (
              <div key={dateKey} className="rounded-2xl border border-emerald-900/30 bg-zinc-900 p-4">
                <div className="flex items-center justify-between">
                  <div className="text-sm font-medium text-zinc-50">{formatDate(list[0].inTs)}</div>
                  <Badge>{hours.toFixed(2)} {t("hours")}</Badge>
                </div>
                <div className="mt-1 text-xs text-zinc-300">
                  {list.map((s) => (
                    <div key={`${s.inTs}|${s.outTs}`}>
                      {t("entry")}: {formatTime(s.inTs)} · {t("exit")}: {formatTime(s.outTs)}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
          {grouped.length === 0 ? <div className="text-sm text-zinc-300">—</div> : null}
        </div>
      </Card>
    </div>
  );
}
