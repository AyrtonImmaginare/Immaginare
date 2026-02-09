"use client";

import { Card, Badge, Button, Select } from "@/components/ui";
import { defaultCompanyConfig, isWorkdayForEmployee } from "@/lib/companyConfig";
import { computeWorkSessionsForEmployee, formatCurrency, sumHours, monthKey } from "@/lib/calc";
import { getCompanyProfile, listAbsenceRecords, listAttendanceLogs, listEmployees, loadCompanyConfig, upsertAbsence } from "@/lib/data";
import { useI18n } from "@/lib/i18n";
import { useEffect, useMemo, useState } from "react";

function isToday(ts: string) {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return ts.startsWith(`${y}-${m}-${d}`);
}

function todayDateKey() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getAvailableMonths(logs: { ts: string }[]) {
  const months = new Set<string>();
  const now = new Date();
  const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  months.add(currentMonth);

  for (const log of logs) {
    if (log.ts && log.ts.length >= 7) {
      months.add(log.ts.slice(0, 7));
    }
  }

  return Array.from(months)
    .sort()
    .reverse()
    .map((m) => ({ key: m, label: m }));
}

export default function DashboardClient({ companyId }: { companyId: string }) {
  const { t } = useI18n();
  const [selectedMonth, setSelectedMonth] = useState(() => todayDateKey().slice(0, 7));
  const [company, setCompany] = useState<Awaited<ReturnType<typeof getCompanyProfile>> | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [companyConfig, setCompanyConfigState] = useState<ReturnType<typeof defaultCompanyConfig> | null>(null);
  const [employees, setEmployees] = useState<Awaited<ReturnType<typeof listEmployees>>>([]);
  const [logs, setLogs] = useState<Awaited<ReturnType<typeof listAttendanceLogs>>>([]);
  const [absenceRecords, setAbsenceRecords] = useState<Array<{ employeeId: string; date: string; status: "aviso" | "no_aviso" }>>([]);

  useEffect(() => setHydrated(true), []);

  useEffect(() => {
    if (!hydrated) return;
    let cancelled = false;
    (async () => {
      try {
        const [companyProfile, cfg, emps, l, abs] = await Promise.all([
          getCompanyProfile(companyId),
          loadCompanyConfig(companyId),
          listEmployees(companyId),
          listAttendanceLogs(companyId),
          listAbsenceRecords(companyId),
        ]);
        if (cancelled) return;
        setCompany(companyProfile);
        const companyDefaults = defaultCompanyConfig({
          id: companyProfile.id,
          hourlyRateDefault: 27,
          housingDeductionDefault: 600,
          absenceFineDefault: 200,
        });
        setCompanyConfigState(cfg ?? companyDefaults);
        setEmployees(emps);
        setLogs(l);
        setAbsenceRecords(abs);
      } catch (error) {
        console.error("Error loading dashboard data:", error);
        if (cancelled) return;
        setCompany({ id: companyId, name: companyId, currency: "PLN" });
        setCompanyConfigState(null);
        setEmployees([]);
        setLogs([]);
        setAbsenceRecords([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [companyId, hydrated]);

  const today = useMemo(() => {
    if (!companyConfig) return { present: 0, closed: 0, open: 0, todayLogs: [], absentees: [], seenIn: new Set() };
    const date = todayDateKey();
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, "0");
    const mi = String(now.getMinutes()).padStart(2, "0");
    const nowHM = `${hh}:${mi}`;
    const todayLogs = logs.filter((l) => isToday(l.ts));
    const seenIn = new Set(todayLogs.filter((l) => l.type === "IN").map((l) => l.employeeId));
    const seenOut = new Set(todayLogs.filter((l) => l.type === "OUT").map((l) => l.employeeId));
    const scheduled = employees.filter((e) => {
      if (!companyConfig) return false;
      const start = e.startDate ?? date;
      return start <= date && isWorkdayForEmployee(companyConfig, e.position ?? "", date);
    });
    const scheduledIds = new Set(scheduled.map((e) => e.id));
    const present = [...seenIn].filter((id) => scheduledIds.has(id)).length;
    const closed = [...seenIn].filter((id) => scheduledIds.has(id) && seenOut.has(id)).length;
    const open = Math.max(0, present - closed);
    const absentees = scheduled.filter((e) => {
      if (seenIn.has(e.id)) return false;
      const dept = companyConfig && companyConfig.departments.find((d) => {
        const n = (e.position ?? "").toLowerCase();
        const dn = d.name.toLowerCase();
        return n.includes(d.id.toLowerCase()) || n.includes(dn);
      });
      const startHM = dept?.startTime ?? "06:00";
      return nowHM >= startHM;
    });
    return { present, closed, open, todayLogs, absentees, seenIn };
  }, [companyConfig, employees, logs]);

  const absencesToday = useMemo(() => {
    const date = todayDateKey();
    const byKey = new Map<string, "aviso" | "no_aviso">();
    for (const r of absenceRecords) byKey.set(`${r.employeeId}|${r.date}`, r.status);
    return today.absentees.map((e) => ({
      emp: e,
      status: byKey.get(`${e.id}|${date}`) ?? null,
    }));
  }, [absenceRecords, today.absentees]);

  const monthlyTotal = useMemo(() => {
    const ym = selectedMonth;
    const [yStr, mStr] = ym.split("-");
    const d = new Date(Number(yStr), Number(mStr) - 1, 1);
    d.setMonth(d.getMonth() - 1);
    const prevYm = monthKey(d);
    let total = 0;
    let prevTotal = 0;
    const daysSet = new Set<string>();
    for (const emp of employees) {
      const empLogs = logs.filter((l) => l.employeeId === emp.id);
      const sessions = computeWorkSessionsForEmployee(empLogs);
      const monthSessions = sessions.filter((s) => s.dateKey.startsWith(ym));
      const monthHours = sumHours(monthSessions);
      for (const s of monthSessions) daysSet.add(s.dateKey);
      total += monthHours;
      prevTotal += sumHours(sessions.filter((s) => s.dateKey.startsWith(prevYm)));
    }
    const changePct = prevTotal > 0 ? Math.round(((total - prevTotal) / prevTotal) * 1000) / 10 : null;
    const avgPerDay = daysSet.size > 0 ? Math.round((total / daysSet.size) * 10) / 10 : 0;
    return {
      ym,
      total: Math.round(total * 10) / 10,
      avgPerDay,
      changePct,
    };
  }, [employees, logs, selectedMonth]);

  const monthlyTop = useMemo(() => {
    const ym = selectedMonth;
    const rows = employees.map((emp) => {
      const empLogs = logs.filter((l) => l.employeeId === emp.id);
      const sessions = computeWorkSessionsForEmployee(empLogs);
      const hours = sumHours(sessions.filter((s) => s.dateKey.startsWith(ym)));
      return { emp, hours };
    });
    return { ym, rows: rows.sort((a, b) => b.hours - a.hours).slice(0, 10) };
  }, [employees, logs, selectedMonth]);

  const currentWorkers = useMemo(() => {
    const seenIn = new Set(today.todayLogs.filter((l) => l.type === "IN").map((l) => l.employeeId));
    const seenOut = new Set(today.todayLogs.filter((l) => l.type === "OUT").map((l) => l.employeeId));
    const ids = [...seenIn].filter((id) => !seenOut.has(id));
    return ids
      .map((id) => employees.find((e) => e.id === id) ?? null)
      .filter((e): e is NonNullable<typeof e> => Boolean(e));
  }, [employees, today.todayLogs]);

  const monthOptions = useMemo(() => getAvailableMonths(logs), [logs]);
  const isCurrentMonth = selectedMonth === todayDateKey().slice(0, 7);

  const monthlyReport = useMemo(() => {
    const ym = selectedMonth;
    let daysWorkedSet = new Set<string>();
    let totalHours = 0;
    let activeWorkers = new Set<string>();
    
    // Calculate work stats
    for (const emp of employees) {
      const empLogs = logs.filter((l) => l.employeeId === emp.id);
      const sessions = computeWorkSessionsForEmployee(empLogs);
      const monthSessions = sessions.filter((s) => s.dateKey.startsWith(ym));
      
      if (monthSessions.length > 0) {
        activeWorkers.add(emp.id);
        const monthHours = sumHours(monthSessions);
        totalHours += monthHours;
        for (const s of monthSessions) daysWorkedSet.add(s.dateKey);
      }
    }

    // Calculate absences
    let absences = 0;
    let unjustifiedAbsences = 0;
    for (const r of absenceRecords) {
      if (r.date.startsWith(ym)) {
        if (r.status === "aviso") absences++;
        if (r.status === "no_aviso") unjustifiedAbsences++;
      }
    }

    const avgHoursPerWorker = activeWorkers.size > 0 
      ? Math.round((totalHours / activeWorkers.size) * 10) / 10 
      : 0;

    return {
      daysWorked: daysWorkedSet.size,
      totalHours: Math.round(totalHours * 10) / 10,
      avgHoursPerWorker,
      absences,
      unjustifiedAbsences,
      activeWorkersCount: activeWorkers.size
    };
  }, [employees, logs, absenceRecords, selectedMonth]);

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-xl font-semibold">{t("dashboard")}</div>
          <div className="mt-1 text-sm text-zinc-600">{company?.name}</div>
        </div>
        <div className="w-48">
          <Select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
          >
            {monthOptions.map((m) => (
              <option key={m.key} value={m.key}>
                {m.label}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {isCurrentMonth && (
      <div className="grid gap-4 md:grid-cols-2">
        <Card title={t("attendance")}>
          <div className="grid gap-2 text-sm text-zinc-700">
            <div className="flex items-center justify-between">
              <span>{t("present")}</span>
              <span className="font-semibold text-zinc-900">{today.present}</span>
            </div>
            <div className="flex items-center justify-between">
              <span>{t("entry")} / {t("exit")}</span>
              <span className="font-semibold text-zinc-900">
                {today.closed} / {today.open}
              </span>
            </div>


            <div className="mt-3 border-t border-zinc-100 pt-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-zinc-600">{t("absent")}</span>
                <Badge color={absencesToday.length ? "rose" : "emerald"}>
                  {absencesToday.length}
                </Badge>
              </div>
              <div className="mt-2 grid gap-2">
                {absencesToday.length ? (
                  absencesToday.slice(0, 8).map((row) => {
                    const statusBadge =
                      row.status === "aviso"
                        ? <Badge color="emerald">{t("notice")}</Badge>
                        : null;
                    return (
                      <div
                        key={row.emp.id}
                        className="flex items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-white px-3 py-2"
                      >
                        <div className="min-w-0">
                          <div className="truncate text-sm font-medium text-zinc-900">
                            {row.emp.name}
                          </div>
                          <div className="truncate text-xs text-zinc-600">
                            {row.emp.position || "—"}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {statusBadge}
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => {
                              const date = todayDateKey();
                              (async () => setAbsenceRecords(await upsertAbsence(companyId, row.emp.id, date, "aviso")))();
                            }}
                          >
                            {t("notice")}
                          </Button>
                          <Button
                            size="sm"
                            variant="danger"
                            onClick={() => {
                              const date = todayDateKey();
                              (async () => setAbsenceRecords(await upsertAbsence(companyId, row.emp.id, date, "no_aviso")))();
                            }}
                          >
                            {t("noNotice")}
                          </Button>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="text-xs text-zinc-500">{t("present")}</div>
                )}
                {absencesToday.length > 8 ? (
                  <div className="text-xs text-zinc-500">
                    {t("showing")} 8 {t("of")} {absencesToday.length}
                  </div>
                ) : null}
              </div>
              <div className="mt-2 text-xs text-zinc-500">
                {t("unjustifiedAbsence")}: {formatCurrency(companyConfig?.absenceFineDefault ?? 0)}
              </div>
            </div>
          </div>
        </Card>
        <Card title={t("present")}>
          <div className="grid gap-2">
            {currentWorkers.length ? (
              currentWorkers.map((emp) => (
                <div
                  key={emp.id}
                  className="flex items-center justify-between rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm"
                >
                  <div className="min-w-0">
                    <div className="truncate font-medium text-zinc-900">{emp.name}</div>
                    <div className="truncate text-xs text-zinc-600">{emp.position}</div>
                  </div>
                  <Badge color="emerald">IN</Badge>
                </div>
              ))
            ) : (
              <div className="text-sm text-zinc-600">{t("present")}: 0</div>
            )}
          </div>
        </Card>
      </div>
      )}

      {!isCurrentMonth && (
      <Card title={`${t("monthlyReport")} · ${monthlyTotal.ym}`}>
        <div className="grid gap-6 md:grid-cols-3">
          <div className="grid gap-1">
            <div className="text-xs font-medium text-zinc-500">{t("daysWorked")}</div>
            <div className="text-2xl font-semibold text-zinc-900">{monthlyReport.daysWorked}</div>
          </div>
          <div className="grid gap-1">
            <div className="text-xs font-medium text-zinc-500">{t("totalHours")}</div>
            <div className="text-2xl font-semibold text-zinc-900">{monthlyReport.totalHours} h</div>
          </div>
          <div className="grid gap-1">
            <div className="text-xs font-medium text-zinc-500">{t("avgHoursPerWorker")}</div>
            <div className="text-2xl font-semibold text-zinc-900">{monthlyReport.avgHoursPerWorker} h</div>
          </div>
          <div className="grid gap-1">
            <div className="text-xs font-medium text-zinc-500">{t("activeWorkers")}</div>
            <div className="text-2xl font-semibold text-zinc-900">{monthlyReport.activeWorkersCount}</div>
          </div>
          <div className="grid gap-1">
            <div className="text-xs font-medium text-zinc-500">{t("justifiedAbsences")}</div>
            <div className="text-2xl font-semibold text-emerald-700">{monthlyReport.absences}</div>
          </div>
          <div className="grid gap-1">
            <div className="text-xs font-medium text-zinc-500">{t("unjustifiedAbsences")}</div>
            <div className="text-2xl font-semibold text-rose-700">{monthlyReport.unjustifiedAbsences}</div>
          </div>
        </div>
      </Card>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <Card title={`${monthlyTotal.ym}`}>
          <div className="grid gap-4">
            <div className="flex items-end justify-between">
              <div className="text-sm text-zinc-700">{t("totalHours")}</div>
              <div className="text-3xl font-semibold tracking-tight text-zinc-900">
                {monthlyTotal.total.toFixed(1)} h
              </div>
            </div>
            <div className="grid gap-2 md:grid-cols-2">
              <div className="flex items-center justify-between rounded-xl border border-zinc-200 bg-white px-3 py-2">
                <div className="text-xs text-zinc-600">{t("avgPerDay")}</div>
                <div className="text-sm font-medium text-zinc-900">{monthlyTotal.avgPerDay.toFixed(1)} h</div>
              </div>
              <div className="flex items-center justify-between rounded-xl border border-zinc-200 bg-white px-3 py-2">
                <div className="text-xs text-zinc-600">{t("vsLastMonth")}</div>
                {monthlyTotal.changePct == null ? (
                  <Badge color="zinc">—</Badge>
                ) : monthlyTotal.changePct >= 0 ? (
                  <Badge color="emerald">+{monthlyTotal.changePct}%</Badge>
                ) : (
                  <Badge color="rose">{monthlyTotal.changePct}%</Badge>
                )}
              </div>
            </div>
          </div>
        </Card>

        <Card title={`${t("monthlyRanking")} · ${monthlyTop.ym}`}>
          <div className="grid gap-2">
            {monthlyTop.rows.slice(0, 6).map((r, idx) => (
              <div
                key={r.emp.id}
                className="flex items-center justify-between rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm"
              >
                <div className="min-w-0">
                  <div className="truncate font-medium text-zinc-900">
                    {idx + 1}. {r.emp.name}
                  </div>
                  <div className="truncate text-xs text-zinc-600">{r.emp.position}</div>
                </div>
                <Badge color="blue">{r.hours.toFixed(1)} h</Badge>
              </div>
            ))}
            {monthlyTop.rows.length > 6 ? (
              <div className="text-xs text-zinc-500">
                {t("showing")} 6 {t("of")} {monthlyTop.rows.length}
              </div>
            ) : null}
          </div>
        </Card>
      </div>
    </div>
  );
}
