"use client";

import { Badge, Button, Card, Select } from "@/components/ui";
import { computeBonus, defaultCompanyConfig, isWorkdayForEmployee, matchDepartment } from "@/lib/companyConfig";
import {
  getCompanyProfile,
  listAbsenceRecords,
  listAdvances,
  listAttendanceLogs,
  listEmployees,
  loadCompanyConfig,
} from "@/lib/data";
import {
  computeWorkSessionsForEmployee,
  expectedWorkdays,
  formatCurrency,
  inMonth,
  monthKey,
  sumHours,
} from "@/lib/calc";
import { useI18n } from "@/lib/i18n";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

function downloadCsv(filename: string, rows: Array<Record<string, string | number>>) {
  const headers = Object.keys(rows[0] ?? {});
  const escape = (v: string) => `"${v.replaceAll('"', '""')}"`;
  const lines = [
    headers.join(","),
    ...rows.map((r) => headers.map((h) => escape(String(r[h] ?? ""))).join(",")),
  ];
  const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function todayDateKey() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export default function PayrollPage({
  params,
}: {
  params: { companyId: string };
}) {
  const { t } = useI18n();
  const [company, setCompany] = useState<Awaited<ReturnType<typeof getCompanyProfile>> | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const defaults = useMemo(() => defaultCompanyConfig({ id: params.companyId }), [params.companyId]);
  const [companyConfig, setCompanyConfigState] = useState(() => defaults);
  const [employees, setEmployees] = useState<Awaited<ReturnType<typeof listEmployees>>>([]);

  const [ym, setYm] = useState(() => monthKey(new Date()));
  const [logs, setLogs] = useState<Awaited<ReturnType<typeof listAttendanceLogs>>>([]);
  const [allAdvances, setAllAdvances] = useState<Awaited<ReturnType<typeof listAdvances>>>([]);
  const [absenceRecords, setAbsenceRecords] = useState<Awaited<ReturnType<typeof listAbsenceRecords>>>([]);

  useEffect(() => setHydrated(true), []);

  useEffect(() => {
    if (!hydrated) return;
    let cancelled = false;
    (async () => {
      const [profile, cfg, emps, nextLogs, adv, abs] = await Promise.all([
        getCompanyProfile(params.companyId),
        loadCompanyConfig(params.companyId),
        listEmployees(params.companyId),
        listAttendanceLogs(params.companyId),
        listAdvances(params.companyId),
        listAbsenceRecords(params.companyId),
      ]);
      if (cancelled) return;
      setCompany(profile);
      setCompanyConfigState(cfg ?? defaults);
      setEmployees(emps);
      setLogs(nextLogs);
      setAllAdvances(adv);
      setAbsenceRecords(abs);
    })();
    return () => {
      cancelled = true;
    };
  }, [defaults, hydrated, params.companyId]);

  const advances = useMemo(() => allAdvances.filter((a) => inMonth(a.ts, ym)), [allAdvances, ym]);

  const rows = useMemo(() => {
    const byKey = new Map<string, "aviso" | "no_aviso">();
    for (const r of absenceRecords) byKey.set(`${r.employeeId}|${r.date}`, r.status);

    const currentYm = monthKey(new Date());
    const today = todayDateKey();

    return employees.map((emp) => {
      const expectedDaysRaw = expectedWorkdays(ym).filter((d) =>
        isWorkdayForEmployee(companyConfig, emp.position, d),
      );
      const expectedDaysCut = emp.startDate ? expectedDaysRaw.filter((d) => d >= emp.startDate!) : expectedDaysRaw;
      const expectedDays = ym === currentYm ? expectedDaysCut.filter((d) => d <= today) : expectedDaysCut;
      const empLogs = logs.filter((l) => l.employeeId === emp.id && inMonth(l.ts, ym));
      const sessions = computeWorkSessionsForEmployee(empLogs);
      const hours = sumHours(sessions);
      const dept = matchDepartment(companyConfig.departments, emp.position);
      const rate = dept?.hourlyRate ?? emp.hourlyRate ?? companyConfig.hourlyRateDefault;
      const grossBase = Math.round(hours * rate * 100) / 100;
      const bonus = computeBonus(hours, companyConfig.bonusTiers);
      const gross = Math.round((grossBase + bonus) * 100) / 100;

      const housingDeduction = companyConfig.housingDeductionDefault;

      const empAdvances = advances
        .filter((a) => a.employeeId === emp.id)
        .reduce((acc, a) => acc + a.amount, 0);

      const daysWithIn = new Set(
        empLogs.filter((l) => l.type === "IN").map((l) => l.ts.slice(0, 10)),
      );

      const absentDays = expectedDays.filter((d) => !daysWithIn.has(d)).sort();
      const absences = absentDays.length;
      const notices = absentDays.reduce((acc, d) => {
        return byKey.get(`${emp.id}|${d}`) === "aviso" ? acc + 1 : acc;
      }, 0);
      const unjustified = Math.max(0, absences - notices);
      const absenceFines = unjustified * companyConfig.absenceFineDefault;

      const net = Math.round((gross - housingDeduction - empAdvances - absenceFines) * 100) / 100;
      return {
        emp,
        rate,
        hours,
        gross,
        bonus,
        housingDeduction,
        advances: empAdvances,
        absences,
        notices,
        unjustified,
        absentDays: absentDays.map((d) => ({ date: d, status: byKey.get(`${emp.id}|${d}`) ?? "no_aviso" })),
        absenceFines,
        net,
      };
    });
  }, [
    absenceRecords,
    advances,
    companyConfig,
    employees,
    logs,
    ym,
  ]);

  const exportRows = () => {
    const currency = company?.currency ?? "PLN";
    const data = rows.map((r) => ({
      month: ym,
      employee_number: r.emp.number,
      employee_name: r.emp.name,
      position: r.emp.position,
      hourly_rate: r.rate,
      housing: r.emp.housing ?? "",
      hours: r.hours,
      gross: r.gross,
      bonus: r.bonus,
      housing_deduction: r.housingDeduction,
      advances: r.advances,
      absences: r.absences,
      notices: r.notices,
      unjustified_absences: r.unjustified,
      absence_days: r.absentDays.map((d) => d.date).join(" | "),
      absence_days_notice: r.absentDays
        .filter((d) => d.status === "aviso")
        .map((d) => d.date)
        .join(" | "),
      absence_days_no_notice: r.absentDays
        .filter((d) => d.status !== "aviso")
        .map((d) => d.date)
        .join(" | "),
      absence_fines: r.absenceFines,
      net: r.net,
      currency,
    }));
    downloadCsv(`payroll_${params.companyId}_${ym}.csv`, data);
  };

  const monthOptions = useMemo(() => {
    const opts = new Set<string>();
    for (const l of logs) opts.add(l.ts.slice(0, 7));
    opts.add(monthKey(new Date()));
    return [...opts].sort().reverse().slice(0, 12);
  }, [logs]);

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-xl font-semibold">{t("payroll")}</div>
          <div className="mt-1 text-sm text-zinc-600">{company?.name ?? "—"}</div>
        </div>
        <div className="flex items-center gap-2">
          <Link href={`/app/${params.companyId}/advances`}>
            <Button variant="secondary">{t("advances")}</Button>
          </Link>
          <Button variant="secondary" onClick={exportRows}>
            {t("exportCsv")}
          </Button>
          <Button variant="secondary" onClick={() => window.print()}>
            {t("print")}
          </Button>
        </div>
      </div>

      {(companyConfig.hourlyRateDefault === 0 || companyConfig.absenceFineDefault === 0) && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
          {t("payrollConfigWarning")}
          <Link href={`/app/${params.companyId}/settings`}>
            <Button size="sm" variant="secondary" className="ml-2">{t("settings")}</Button>
          </Link>
        </div>
      )}

      <Card
        title={
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span>
              {t("monthly")} · {ym}
            </span>
          </div>
        }
        right={
          <div className="w-[170px]">
            <Select value={ym} onChange={(e) => setYm(e.target.value)}>
              {monthOptions.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </Select>
          </div>
        }
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1080px] text-left text-sm">
            <thead className="text-xs text-zinc-500">
              <tr className="[&>th]:pb-2">
                <th>{t("employee")}</th>
                <th className="w-20">{t("hours")}</th>
                <th className="w-24">{t("hourlyRate")}</th>
                <th className="w-32">{t("bonus")}</th>
                <th className="w-32">{t("housing")}</th>
                <th className="w-32">{t("advances")}</th>
                <th className="w-20">{t("absences")}</th>
                <th className="w-32">{t("fines")}</th>
                <th className="w-32">{t("total")}</th>
              </tr>
            </thead>
            <tbody className="align-top">
              {rows.map((r) => (
                <tr key={r.emp.id} className="border-t border-zinc-100 [&>td]:py-3">
                  <td className="font-medium text-zinc-900">
                    <div className="flex items-center justify-between gap-3">
                      <Link
                        href={`/app/${params.companyId}/employees/${r.emp.id}`}
                        className="truncate text-zinc-900 hover:underline"
                      >
                        #{r.emp.number} · {r.emp.name}
                      </Link>
                    </div>
                  </td>
                  <td className="font-medium text-zinc-900">{r.hours.toFixed(1)}</td>
                  <td className="text-zinc-700">
                    {formatCurrency(r.rate, company?.currency ?? "PLN")}
                  </td>
                  <td className="text-zinc-700">
                    {formatCurrency(r.bonus, company?.currency ?? "PLN")}
                  </td>
                  <td className="text-zinc-700">
                    {formatCurrency(r.housingDeduction, company?.currency ?? "PLN")}
                  </td>
                  <td className="text-zinc-700">
                    {formatCurrency(r.advances, company?.currency ?? "PLN")}
                  </td>
                  <td className="text-zinc-700">
                    {r.absences ? (
                      <details className="group">
                        <summary className="flex cursor-pointer list-none items-center gap-2 text-sm [&::-webkit-details-marker]:hidden">
                          <span className="shrink-0 font-medium text-zinc-900">
                            {r.absences}
                          </span>
                          <span className="min-w-0 truncate text-xs text-zinc-600">
                            {t("notice")}: {r.notices} · {t("noNotice")}: {r.unjustified}
                          </span>
                        </summary>
                        <div className="mt-2 flex flex-wrap gap-2 text-xs">
                          {r.absentDays.map((d) => (
                            <Badge key={d.date} color={d.status === "aviso" ? "emerald" : "rose"}>
                              {d.date}
                            </Badge>
                          ))}
                        </div>
                      </details>
                    ) : (
                      <span className="text-sm">0</span>
                    )}
                  </td>
                  <td className="text-zinc-700">
                    {formatCurrency(r.absenceFines, company?.currency ?? "PLN")}
                  </td>
                  <td className="font-semibold text-zinc-900">
                    {formatCurrency(r.net, company?.currency ?? "PLN")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
