"use client";

import { Logo } from "@/components/Logo";
import { Badge, Button, Card, Input } from "@/components/ui";
import { deleteEmployee, getCompanyProfile, listAttendanceLogs, listEmployees, updateEmployee, type CompanyProfile } from "@/lib/data";
import { formatDate, formatTime } from "@/lib/calc";
import { useI18n } from "@/lib/i18n";
import { buildEmployeeAttendanceUrl } from "@/lib/qr";
import Link from "next/link";
import { useRouter } from "next/navigation";
import QRCode from "react-qr-code";
import { useEffect, useMemo, useState } from "react";

export default function EmployeeDetailPage({
  params,
}: {
  params: { companyId: string; employeeId: string };
}) {
  const { t } = useI18n();
  const router = useRouter();
  const [company, setCompany] = useState<CompanyProfile | null>(null);
  const [hydrated, setHydrated] = useState(false);
  type AttendanceLog = Awaited<ReturnType<typeof listAttendanceLogs>>[number];
  type Employee = Awaited<ReturnType<typeof listEmployees>>[number];
  const [logs, setLogs] = useState<AttendanceLog[]>([]);
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [editName, setEditName] = useState("");
  const [editPosition, setEditPosition] = useState("");
  const [editHousing, setEditHousing] = useState("");
  const [editIsDriver, setEditIsDriver] = useState(false);
  const [editStartDate, setEditStartDate] = useState("");
  const [editHourlyRate, setEditHourlyRate] = useState("");

  useEffect(() => {
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    let cancelled = false;
    (async () => {
      const [companyProfile, emps, l] = await Promise.all([
        getCompanyProfile(params.companyId),
        listEmployees(params.companyId),
        listAttendanceLogs(params.companyId),
      ]);
      if (cancelled) return;
      setCompany(companyProfile);
      setLogs(l);
      const emp = emps.find((e) => e.id === params.employeeId);
      setEmployee(emp ?? null);
      if (emp) {
        setEditName(emp.name);
        setEditPosition(emp.position);
        setEditHousing(emp.housing ?? "");
        setEditIsDriver(emp.isDriver);
        setEditStartDate(emp.startDate ?? "");
        setEditHourlyRate(emp.hourlyRate == null ? "" : String(emp.hourlyRate));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [hydrated, params.companyId, params.employeeId]);

  const lastLogs = useMemo(() => {
    if (!employee) return [];
    return logs
      .filter((l) => l.employeeId === employee.id)
      .slice(0, 8);
  }, [employee, logs]);

  const [origin, setOrigin] = useState("");

  useEffect(() => {
    if (typeof window === "undefined") return;
    setOrigin(window.location.origin);
  }, []);

  const qrValue = useMemo(() => {
    if (!origin) return "";
    return buildEmployeeAttendanceUrl(origin, params.companyId, params.employeeId);
  }, [origin, params.companyId, params.employeeId]);

  if (!employee) {
    return (
      <div className="grid gap-4">
        <Card title={t("employeeCard")}>
          <div className="text-sm text-zinc-700">{t("employeeNotFound")}</div>
          <Link href={`/app/${params.companyId}/employees`}>
            <Button className="mt-4" variant="secondary">
              {t("back")}
            </Button>
          </Link>
        </Card>
      </div>
    );
  }

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-xl font-semibold">{employee.name}</div>
          <div className="mt-1 text-sm text-zinc-600">
            {company?.name ?? "—"} · #{employee.number} · {employee.position}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link href={`/app/${params.companyId}/employees`}>
            <Button variant="secondary">← {t("employees")}</Button>
          </Link>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
        <div className="grid gap-2">
          <Card title={t("employeeCard")} className="self-start h-fit p-4">
            <div className="grid gap-2 text-sm text-zinc-700">
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-lg border border-zinc-200 p-2">
                  <div className="text-xs text-zinc-500">{t("housing")}</div>
                  <div className="mt-0.5 font-medium text-zinc-900">
                    {employee.housing ?? "—"}
                  </div>
                </div>
                <div className="rounded-lg border border-zinc-200 p-2">
                  <div className="text-xs text-zinc-500">{t("extra")}</div>
                  <div className="mt-0.5">
                    {employee.isDriver ? (
                      <Badge color="blue">{t("driver")}</Badge>
                    ) : (
                      <Badge color="zinc">—</Badge>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </Card>

          <Card title={t("attendanceLogs")}>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[540px] text-left text-sm">
                <thead className="text-xs text-zinc-500">
                  <tr className="[&>th]:pb-2">
                    <th>{t("date")}</th>
                    <th>{t("time")}</th>
                    <th>{t("type")}</th>
                    <th>{t("source")}</th>
                  </tr>
                </thead>
                <tbody className="align-top">
                  {lastLogs.map((l) => (
                    <tr key={l.id} className="border-t border-zinc-100 [&>td]:py-3">
                      <td className="text-zinc-700">{formatDate(l.ts)}</td>
                      <td className="font-medium text-zinc-900">{formatTime(l.ts)}</td>
                      <td>
                        {l.type === "IN" ? (
                          <Badge color="emerald">{t("entry")}</Badge>
                        ) : (
                          <Badge color="amber">{t("exit")}</Badge>
                        )}
                      </td>
                      <td className="text-zinc-700">{l.source}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        <div className="grid gap-4">
          <Card title={t("qr")}>
            <div className="grid place-items-center gap-3">
              <div className="rounded-2xl border border-zinc-200 bg-white p-4">
                <QRCode value={qrValue || "—"} size={220} />
              </div>
            </div>
          </Card>

          <Card title={t("edit")}>
            <div className="grid gap-3">
              <Input label={t("name")} value={editName} onChange={(e) => setEditName(e.target.value)} />
              <Input label={t("position")} value={editPosition} onChange={(e) => setEditPosition(e.target.value)} />
              <Input label={t("housing")} value={editHousing} onChange={(e) => setEditHousing(e.target.value)} />
              <Input
                label={t("hourlyRate")}
                value={editHourlyRate}
                onChange={(e) => setEditHourlyRate(e.target.value)}
                inputMode="decimal"
                placeholder={t("hourlyRatePlaceholder")}
              />
              <label className="grid gap-1.5 text-sm">
                <span className="text-zinc-700">{t("driver")}</span>
                <div className="flex h-11 items-center rounded-xl border border-zinc-200 bg-white px-3 shadow-sm">
                  <input
                    type="checkbox"
                    className="h-4 w-4 accent-emerald-600"
                    checked={editIsDriver}
                    onChange={(e) => setEditIsDriver(e.target.checked)}
                  />
                  <span className="ml-2 text-sm text-zinc-700">{t("drivers")}</span>
                </div>
              </label>
              <Input label={t("startDate")} value={editStartDate} onChange={(e) => setEditStartDate(e.target.value)} placeholder={t("datePlaceholder")} />
              <div className="flex flex-wrap items-center justify-between gap-3">
                <Button
                  onClick={() => {
                    const name = editName.trim();
                    const position = editPosition.trim();
                    const housing = editHousing.trim() || "—";
                    const hourlyRateStr = editHourlyRate.trim();
                    const hourlyRate =
                      hourlyRateStr === "" ? null : Number(hourlyRateStr);
                    if (hourlyRate != null && !Number.isFinite(hourlyRate)) return;
                    if (!employee) return;
                    (async () => {
                      const next = await updateEmployee(params.companyId, employee.id, {
                        name,
                        position,
                        housing,
                        isDriver: editIsDriver,
                        startDate: editStartDate.trim() || null,
                        hourlyRate,
                      });
                      const updated = next.find((e) => e.id === employee.id) ?? null;
                      setEmployee(updated);
                    })();
                  }}
                >
                  {t("save")}
                </Button>
                <Button
                  variant="danger"
                  onClick={() => {
                    if (!employee) return;
                    (async () => {
                      await deleteEmployee(params.companyId, employee.id);
                      router.push(`/app/${params.companyId}/employees`);
                    })();
                  }}
                >
                  {t("delete")}
                </Button>
              </div>
            </div>
          </Card>

          <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <Logo href={`/app/${params.companyId}/dashboard`} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
