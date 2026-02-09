"use client";

import { Badge, Button, Card, Input, Select } from "@/components/ui";
import { formatCurrency, inMonth, monthKey } from "@/lib/calc";
import { createAdvance, listAdvances, listEmployees, getCompanyProfile } from "@/lib/data";
import { useI18n } from "@/lib/i18n";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

function nowIsoLocal() {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  const hh = String(d.getHours()).padStart(2, "0");
  const mi = String(d.getMinutes()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}T${hh}:${mi}:00`;
}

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

export default function AdvancesPage({
  params,
}: {
  params: { companyId: string };
}) {
  const { t } = useI18n();
  const [company, setCompany] = useState<{ id: string; name: string; currency: string } | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [employees, setEmployees] = useState<Awaited<ReturnType<typeof listEmployees>>>([]);

  const [ym, setYm] = useState(() => monthKey(new Date()));
  const [all, setAll] = useState<Awaited<ReturnType<typeof listAdvances>>>([]);

  const [employeeId, setEmployeeId] = useState("");
  const [amount, setAmount] = useState("100");
  const [note, setNote] = useState("");

  useEffect(() => {
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    let cancelled = false;
    (async () => {
      try {
        const [emps, adv, companyProfile] = await Promise.all([
          listEmployees(params.companyId),
          listAdvances(params.companyId),
          getCompanyProfile(params.companyId),
        ]);
        if (cancelled) return;
        setEmployees(emps);
        setAll(adv.sort((a, b) => (a.ts < b.ts ? 1 : -1)));
        setCompany(companyProfile);
        if (emps.length > 0) {
          setEmployeeId(emps[0].id);
        }
      } catch (error) {
        console.error("Error loading advances:", error);
        if (cancelled) return;
        setCompany({ id: params.companyId, name: params.companyId, currency: "PLN" });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [hydrated, params.companyId]);

  const filtered = useMemo(() => all.filter((a) => inMonth(a.ts, ym)), [all, ym]);

  const total = useMemo(
    () => filtered.reduce((acc, a) => acc + a.amount, 0),
    [filtered],
  );

  const onAdd = () => {
    const n = Number(amount);
    if (!employeeId || !Number.isFinite(n) || n <= 0) return;
    const adv: Awaited<ReturnType<typeof listAdvances>>[number] = {
      id: `${params.companyId}-adv-${employeeId}-${Date.now()}`,
      companyId: params.companyId,
      employeeId: employeeId,
      amount: Math.round(n * 100) / 100,
      ts: nowIsoLocal(),
      note: note.trim() || undefined,
    };
    (async () => {
      await createAdvance(params.companyId, adv);
      setAll((await listAdvances(params.companyId)).sort((a, b) => (a.ts < b.ts ? 1 : -1)));
      setNote("");
    })();
  };

  const onExport = () => {
    const rows = filtered.map((a) => {
      const emp = employees.find((e) => e.id === a.employeeId);
      return {
        month: ym,
        employee_number: emp?.number ?? "",
        employee_name: emp?.name ?? "",
        amount: a.amount,
        currency: company?.currency ?? "PLN",
        ts: a.ts,
        note: a.note ?? "",
      };
    });
    downloadCsv(`advances_${params.companyId}_${ym}.csv`, rows);
  };

  const monthOptions = useMemo(() => {
    const opts = new Set<string>();
    for (const a of all) opts.add(a.ts.slice(0, 7));
    opts.add(monthKey(new Date()));
    return [...opts].sort().reverse().slice(0, 12);
  }, [all]);

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-xl font-semibold">{t("advances")}</div>
          <div className="mt-1 text-sm text-zinc-600">{company?.name ?? params.companyId}</div>
        </div>
        <div className="flex items-center gap-2">
          <Link href={`/app/${params.companyId}/payroll`}>
            <Button variant="secondary">{t("payroll")}</Button>
          </Link>
          <Button variant="secondary" onClick={onExport}>
            {t("exportCsv")}
          </Button>
          <Button variant="secondary" onClick={() => window.print()}>
            {t("print")}
          </Button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[420px_1fr]">
        <Card title={t("newAdvance")}>
          <div className="grid gap-4">
            <Select
              label={t("employees")}
              value={employeeId}
              onChange={(e) => setEmployeeId(e.target.value)}
            >
              {employees.map((e) => (
                <option key={e.id} value={e.id}>
                  #{e.number} · {e.name}
                </option>
              ))}
            </Select>
            <Input
              label={`${t("amount")} (${company?.currency ?? "PLN"})`}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              inputMode="decimal"
            />
            <Input
              label={t("note")}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={t("notePlaceholder")}
            />
            <Button onClick={onAdd}>{t("add")}</Button>
          </div>
        </Card>

        <Card
          title={
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span>
                {t("monthly")} · {ym}
              </span>
              <div className="flex items-center gap-2">
                <Badge color="emerald">
                  {t("total")}: {formatCurrency(total, company?.currency ?? "PLN")}
                </Badge>
              </div>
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
          <div>
            <table className="w-full text-left text-sm">
              <thead className="text-xs text-zinc-500">
                <tr className="[&>th]:pb-2">
                  <th>{t("employee")}</th>
                  <th>{t("amount")}</th>
                  <th>{t("date")}</th>
                  <th>{t("note")}</th>
                </tr>
              </thead>
              <tbody className="align-top">
                {filtered.map((a) => {
                  const emp = employees.find((e) => e.id === a.employeeId);
                  return (
                    <tr key={a.id} className="border-t border-zinc-100 [&>td]:py-3">
                      <td className="font-medium text-zinc-900">
                        #{emp?.number ?? "?"} · {emp?.name ?? a.employeeId}
                      </td>
                      <td className="text-zinc-700">
                        {formatCurrency(a.amount, company?.currency ?? "PLN")}
                      </td>
                      <td className="text-zinc-700">{a.ts.replace("T", " ").slice(0, 16)}</td>
                      <td className="text-zinc-700">{a.note ?? "—"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
}
