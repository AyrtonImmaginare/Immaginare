"use client";

import { Button, Card, Input, Select } from "@/components/ui";
import { defaultCompanyConfig } from "@/lib/companyConfig";
import { getCompanyProfile, listAdvances, listAttendanceLogs, listEmployees, listPayments } from "@/lib/data";
import { inMonth, monthKey, computeWorkSessionsForEmployee, sumHours, formatCurrency } from "@/lib/calc";
import { useI18n } from "@/lib/i18n";
import { generateAttendancePDF, generatePayrollPDF } from "@/lib/pdfGenerator";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { 
  FileText, 
  Users, 
  DollarSign, 
  Calendar, 
  Download, 
  Printer, 
  TrendingUp, 
  Clock 
} from "lucide-react";

function downloadCsv(filename: string, rows: Array<Record<string, string | number>>) {
  const headers = Object.keys(rows[0] ?? {});
  const escape = (v: string) => `"${String(v).replaceAll('"', '""')}"`;
  const lines = [
    headers.join(","),
    ...rows.map((r) => headers.map((h) => escape(String(r[h] ?? ""))).join(",")),
  ];
  // Add BOM for Excel compatibility
  const blob = new Blob(["\uFEFF" + lines.join("\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function ReportsPage({
  params,
}: {
  params: { companyId: string };
}) {
  const { t } = useI18n();
  const [company, setCompany] = useState<Awaited<ReturnType<typeof getCompanyProfile>> | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const defaults = useMemo(() => defaultCompanyConfig({ id: params.companyId }), [params.companyId]);
  const [employees, setEmployees] = useState<Awaited<ReturnType<typeof listEmployees>>>([]);

  const [ym, setYm] = useState(() => monthKey(new Date()));
  const [from, setFrom] = useState(() => {
    const d = new Date();
    d.setDate(1);
    return d.toISOString().slice(0, 10);
  });
  const [to, setTo] = useState(() => new Date().toISOString().slice(0, 10));
  
  const [logs, setLogs] = useState<Awaited<ReturnType<typeof listAttendanceLogs>>>([]);
  const [advances, setAdvances] = useState<Awaited<ReturnType<typeof listAdvances>>>([]);
  const [activeTab, setActiveTab] = useState<"attendance" | "payroll">("attendance");

  useEffect(() => setHydrated(true), []);

  useEffect(() => {
    if (!hydrated) return;
    let cancelled = false;
    (async () => {
      const [profile, emps, l, adv] = await Promise.all([
        getCompanyProfile(params.companyId),
        listEmployees(params.companyId),
        listAttendanceLogs(params.companyId),
        listAdvances(params.companyId),
      ]);
      if (cancelled) return;
      setCompany(profile);
      setEmployees(emps);
      setLogs(l);
      setAdvances(adv);
    })();
    return () => {
      cancelled = true;
    };
  }, [defaults, hydrated, params.companyId]);

  // Derived Data
  const filteredLogs = useMemo(() => {
    return logs.filter((l) => {
      const d = l.ts.slice(0, 10);
      if (from && d < from) return false;
      if (to && d > to) return false;
      return true;
    });
  }, [logs, from, to]);

  const allSessions = useMemo(() => {
    const sessions: (ReturnType<typeof computeWorkSessionsForEmployee>[0] & { employeeId: string })[] = [];
    
    // Group logs by employee
    const logsByEmp: Record<string, typeof logs> = {};
    employees.forEach(e => logsByEmp[e.id] = []);
    filteredLogs.forEach(l => {
      if (logsByEmp[l.employeeId]) logsByEmp[l.employeeId].push(l);
    });

    // Compute sessions for each
    Object.entries(logsByEmp).forEach(([empId, empLogs]) => {
      const empSessions = computeWorkSessionsForEmployee(empLogs);
      empSessions.forEach(s => sessions.push({ ...s, employeeId: empId }));
    });

    // Sort by date desc
    return sessions.sort((a, b) => b.inTs.localeCompare(a.inTs));
  }, [employees, filteredLogs]);

  const filteredAdvances = useMemo(() => {
    return advances.filter((a) => inMonth(a.ts, ym));
  }, [advances, ym]);

  // Calculations for KPIs
  const totalHours = useMemo(() => {
    // This is an approximation. Ideally we calculate per employee session.
    // For KPI we sum up sessions for all employees in range
    let total = 0;
    employees.forEach(emp => {
        const empLogs = filteredLogs.filter(l => l.employeeId === emp.id);
        const sessions = computeWorkSessionsForEmployee(empLogs);
        total += sumHours(sessions);
    });
    return total;
  }, [employees, filteredLogs]);

  const estimatedCost = useMemo(() => {
    let cost = 0;
    employees.forEach(emp => {
        const empLogs = filteredLogs.filter(l => l.employeeId === emp.id);
        const sessions = computeWorkSessionsForEmployee(empLogs);
        const hours = sumHours(sessions);
        cost += hours * (emp.hourlyRate || 0);
    });
    return cost;
  }, [employees, filteredLogs]);

  const totalAdvances = useMemo(() => {
    return filteredAdvances.reduce((acc, curr) => acc + curr.amount, 0);
  }, [filteredAdvances]);

  const monthOptions = useMemo(() => {
    const opts = new Set<string>();
    for (const l of logs) opts.add(l.ts.slice(0, 7));
    opts.add(monthKey(new Date()));
    return [...opts].sort().reverse().slice(0, 12);
  }, [logs]);

  // Actions
  const handleExportAttendance = (format: 'csv' | 'pdf') => {
    // Prepare data based on sessions (allSessions)
    const data = allSessions.map(s => {
      const emp = employees.find(e => e.id === s.employeeId);
      return {
        employeeName: emp?.name ?? "Desconocido",
        date: s.dateKey,
        inTime: s.inTs,
        outTime: s.outTs,
        hours: s.hours
      };
    });

    if (format === 'csv') {
      const csvRows = data.map(d => ({
        "Nombre Completo": d.employeeName,
        "Fecha": d.date,
        "Hora Entrada": d.inTime.slice(11, 16),
        "Hora Salida": d.outTime.slice(11, 16),
        "Total Horas": d.hours.toFixed(2).replace('.', ',') // Excel often prefers comma for decimals in some locales, or just keep dot. Let's keep dot but maybe user locale implies something. 
        // Actually, if I use a standard CSV, dot is safer. But for "Design", maybe just standard is fine.
      }));
      downloadCsv(
        `asistencia_${params.companyId}_${from || "inicio"}_${to || "fin"}.csv`,
        csvRows
      );
    } else if (company) {
      generateAttendancePDF(
        { name: company.name, currency: company.currency },
        data,
        from,
        to
      );
    }
  };

  const handleExportPayroll = (format: 'csv' | 'pdf') => {
    // Generate estimated payroll data for the selected month (ym)
    const payrollRows = employees.map(emp => {
        // Filter logs for this employee in the selected month
        const empLogs = logs.filter(l => l.employeeId === emp.id && inMonth(l.ts, ym));
        const sessions = computeWorkSessionsForEmployee(empLogs);
        const hours = sumHours(sessions);
        const gross = hours * (emp.hourlyRate || 0);
        
        // Advances in this month
        const empAdvances = advances
            .filter(a => a.employeeId === emp.id && inMonth(a.ts, ym))
            .reduce((sum, a) => sum + a.amount, 0);

        // Simple estimation: Net = Gross - Advances - Housing (if applicable, simplistic)
        // Note: Real payroll is more complex, this is "Estimated" report
        const deductions = emp.housingDeduction || 0;
        const net = Math.max(0, gross - empAdvances - deductions);

        return {
            employeeName: emp.name,
            employeeNumber: emp.number,
            gross,
            deductions,
            advances: empAdvances,
            net,
            note: "Estimado"
        };
    }).filter(r => r.gross > 0 || r.advances > 0); // Only show active employees

    if (format === 'csv') {
        downloadCsv(`payroll_est_${params.companyId}_${ym}.csv`, payrollRows);
    } else if (company) {
        generatePayrollPDF(
            { name: company.name, currency: company.currency },
            payrollRows,
            ym
        );
    }
  };

  return (
    <div className="grid gap-6 pb-20">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900">{t("reports")}</h1>
          <p className="text-zinc-500">{company?.name ?? "..."}</p>
        </div>
        <div className="flex gap-2">
            <Link href={`/app/${params.companyId}/attendance/logs`}>
                <Button variant="secondary" size="sm">{t("attendanceLogs")}</Button>
            </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
            <div className="p-4">
                <div className="flex items-center gap-2 text-zinc-500 mb-2">
                    <Clock className="h-4 w-4" />
                    <span className="text-xs font-medium uppercase tracking-wider">{t("totalHours")}</span>
                </div>
                <div className="text-2xl font-bold text-zinc-900">{totalHours.toFixed(1)}h</div>
                <div className="text-xs text-zinc-400 mt-1">
                    {from} - {to}
                </div>
            </div>
        </Card>
        <Card>
            <div className="p-4">
                <div className="flex items-center gap-2 text-zinc-500 mb-2">
                    <DollarSign className="h-4 w-4" />
                    <span className="text-xs font-medium uppercase tracking-wider">{t("estimatedNet")}</span>
                </div>
                <div className="text-2xl font-bold text-emerald-600">
                    {formatCurrency(estimatedCost, company?.currency)}
                </div>
                <div className="text-xs text-zinc-400 mt-1">
                    {t("gross")} (aprox)
                </div>
            </div>
        </Card>
        <Card>
            <div className="p-4">
                <div className="flex items-center gap-2 text-zinc-500 mb-2">
                    <TrendingUp className="h-4 w-4" />
                    <span className="text-xs font-medium uppercase tracking-wider">{t("advances")}</span>
                </div>
                <div className="text-2xl font-bold text-amber-600">
                    {formatCurrency(totalAdvances, company?.currency)}
                </div>
                <div className="text-xs text-zinc-400 mt-1">
                    {ym}
                </div>
            </div>
        </Card>
        <Card>
            <div className="p-4">
                <div className="flex items-center gap-2 text-zinc-500 mb-2">
                    <Users className="h-4 w-4" />
                    <span className="text-xs font-medium uppercase tracking-wider">{t("employees")}</span>
                </div>
                <div className="text-2xl font-bold text-zinc-900">{employees.length}</div>
                <div className="text-xs text-zinc-400 mt-1">
                    Total activos
                </div>
            </div>
        </Card>
      </div>

      {/* Controls & Tabs */}
      <div className="flex flex-col md:flex-row gap-4 md:items-center justify-between border-b border-zinc-200 pb-4">
        <div className="flex gap-1 bg-zinc-100 p-1 rounded-lg self-start">
            <button
                onClick={() => setActiveTab("attendance")}
                className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${
                    activeTab === "attendance" ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-500 hover:text-zinc-700"
                }`}
            >
                {t("attendance")}
            </button>
            <button
                onClick={() => setActiveTab("payroll")}
                className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${
                    activeTab === "payroll" ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-500 hover:text-zinc-700"
                }`}
            >
                {t("payroll")}
            </button>
        </div>

        {activeTab === "attendance" && (
            <div className="flex gap-2 items-center">
                <Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="w-auto" />
                <span className="text-zinc-400">-</span>
                <Input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="w-auto" />
            </div>
        )}

        {activeTab === "payroll" && (
            <div className="flex gap-2 items-center">
                 <Select value={ym} onChange={(e) => setYm(e.target.value)} className="w-[180px]">
                    {monthOptions.map((m) => (
                        <option key={m} value={m}>{m}</option>
                    ))}
                </Select>
            </div>
        )}
      </div>

      {/* Content Area */}
      <div className="min-h-[400px]">
        {activeTab === "attendance" && (
            <div className="grid gap-6">
                <div className="flex justify-end gap-2">
                    <Button variant="secondary" onClick={() => handleExportAttendance('csv')}>
                        <FileText className="w-4 h-4 mr-2" />
                        CSV
                    </Button>
                    <Button onClick={() => handleExportAttendance('pdf')}>
                        <Printer className="w-4 h-4 mr-2" />
                        PDF Report
                    </Button>
                </div>
                
                <Card title="Vista Previa (Últimos registros)">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="text-xs text-zinc-500 uppercase bg-zinc-50 border-b">
                                <tr>
                                    <th className="px-4 py-3">Nombre completo</th>
                                    <th className="px-4 py-3">Fecha</th>
                                    <th className="px-4 py-3">Hora de entrada</th>
                                    <th className="px-4 py-3">Hora de salida</th>
                                    <th className="px-4 py-3">Total</th>
                                </tr>
                            </thead>
                            <tbody>
                                {allSessions.slice(0, 10).map((session, idx) => {
                                    const emp = employees.find(e => e.id === session.employeeId);
                                    return (
                                        <tr key={`${session.employeeId}-${session.inTs}-${idx}`} className="bg-white border-b hover:bg-zinc-50">
                                            <td className="px-4 py-3 font-medium">{emp?.name ?? "—"}</td>
                                            <td className="px-4 py-3">{session.dateKey}</td>
                                            <td className="px-4 py-3 text-emerald-600">{session.inTs.slice(11, 16)}</td>
                                            <td className="px-4 py-3 text-amber-600">{session.outTs.slice(11, 16)}</td>
                                            <td className="px-4 py-3 font-bold">{session.hours.toFixed(2)}h</td>
                                        </tr>
                                    );
                                })}
                                {allSessions.length === 0 && (
                                    <tr>
                                        <td colSpan={5} className="px-4 py-8 text-center text-zinc-500">
                                            No hay sesiones completas en este periodo
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                    {allSessions.length > 10 && (
                        <div className="p-2 text-center text-xs text-zinc-500 border-t">
                            Mostrando 10 de {allSessions.length} sesiones
                        </div>
                    )}
                </Card>
            </div>
        )}

        {activeTab === "payroll" && (
             <div className="grid gap-6">
                <div className="flex justify-end gap-2">
                    <Button variant="secondary" onClick={() => handleExportPayroll('csv')}>
                        <FileText className="w-4 h-4 mr-2" />
                        CSV
                    </Button>
                    <Button onClick={() => handleExportPayroll('pdf')}>
                        <Printer className="w-4 h-4 mr-2" />
                        PDF Report
                    </Button>
                </div>
                <Card title={`Estimación de Nómina: ${ym}`}>
                     <div className="p-4 text-sm text-zinc-600 bg-amber-50 border border-amber-200 rounded-lg mb-4">
                        <strong>Nota:</strong> Esta es una proyección basada en las horas registradas y la tarifa por hora configurada. No incluye bonos manuales ni ajustes finos a menos que se hayan registrado como adelantos.
                     </div>
                     <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="text-xs text-zinc-500 uppercase bg-zinc-50 border-b">
                                <tr>
                                    <th className="px-4 py-3">Empleado</th>
                                    <th className="px-4 py-3 text-right">Bruto Estimado</th>
                                    <th className="px-4 py-3 text-right">Deducciones</th>
                                    <th className="px-4 py-3 text-right">Adelantos</th>
                                    <th className="px-4 py-3 text-right">Neto a Pagar</th>
                                </tr>
                            </thead>
                            <tbody>
                                {employees.slice(0, 10).map((emp) => {
                                     const empLogs = logs.filter(l => l.employeeId === emp.id && inMonth(l.ts, ym));
                                     const sessions = computeWorkSessionsForEmployee(empLogs);
                                     const hours = sumHours(sessions);
                                     const gross = hours * (emp.hourlyRate || 0);
                                     const empAdvances = advances
                                         .filter(a => a.employeeId === emp.id && inMonth(a.ts, ym))
                                         .reduce((sum, a) => sum + a.amount, 0);
                                     const deductions = emp.housingDeduction || 0;
                                     const net = Math.max(0, gross - empAdvances - deductions);

                                     if (gross === 0 && empAdvances === 0) return null;

                                     return (
                                        <tr key={emp.id} className="bg-white border-b hover:bg-zinc-50">
                                            <td className="px-4 py-3 font-medium">{emp.name}</td>
                                            <td className="px-4 py-3 text-right">{formatCurrency(gross, company?.currency)}</td>
                                            <td className="px-4 py-3 text-right text-red-600">-{formatCurrency(deductions, company?.currency)}</td>
                                            <td className="px-4 py-3 text-right text-amber-600">-{formatCurrency(empAdvances, company?.currency)}</td>
                                            <td className="px-4 py-3 text-right font-bold text-emerald-600">{formatCurrency(net, company?.currency)}</td>
                                        </tr>
                                     );
                                })}
                            </tbody>
                        </table>
                     </div>
                </Card>
             </div>
        )}
      </div>
    </div>
  );
}

