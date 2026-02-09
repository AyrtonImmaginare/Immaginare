"use client";

import { Badge, Button, Card, Input, Select } from "@/components/ui";
import { defaultCompanyConfig, matchDepartment } from "@/lib/companyConfig";
import { createEmployee, getCompanyProfile, listEmployees, loadCompanyConfig, type CompanyProfile } from "@/lib/data";
import { useI18n } from "@/lib/i18n";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

export default function EmployeesPage({
  params,
}: {
  params: { companyId: string };
}) {
  const { t } = useI18n();
  type Employee = Awaited<ReturnType<typeof listEmployees>>[number];
  const [company, setCompany] = useState<CompanyProfile | null>(null);
  const [q, setQ] = useState("");
  const [hydrated, setHydrated] = useState(false);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [companyConfig, setCompanyConfigState] = useState(() => defaultCompanyConfig(null));

  const [newNumber, setNewNumber] = useState("");
  const [newName, setNewName] = useState("");
  const [newPosition, setNewPosition] = useState("");
  const [newHousing, setNewHousing] = useState("");
  const [newIsDriver, setNewIsDriver] = useState(false);
  const [newStartDate, setNewStartDate] = useState(() => {
    const d = new Date();
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
  });

  useEffect(() => setHydrated(true), []);

  useEffect(() => {
    if (!hydrated) return;
    let cancelled = false;
    (async () => {
      try {
        const [companyProfile, cfg, emps] = await Promise.all([
          getCompanyProfile(params.companyId),
          loadCompanyConfig(params.companyId),
          listEmployees(params.companyId),
        ]);
        if (cancelled) return;
        setCompany(companyProfile);
        setCompanyConfigState(cfg ?? defaultCompanyConfig(companyProfile));
        setEmployees(emps);
      } catch (error) {
        console.error("Error loading company data:", error);
        if (cancelled) return;
        setCompany({ id: params.companyId, name: params.companyId, currency: "PLN" });
        setCompanyConfigState(defaultCompanyConfig(null));
        setEmployees([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [hydrated, params.companyId]);

  useEffect(() => {
    if (!newPosition) setNewPosition(companyConfig.departments[0]?.name ?? "Produccion");
  }, [companyConfig.departments, newPosition]);

  const rows = useMemo(() => {
    const query = q.trim().toLowerCase();
    const withPosition = employees.map((e) => ({
      ...e,
      displayPosition: matchDepartment(companyConfig.departments, e.position)?.name ?? e.position,
    }));
    if (!query) return withPosition;
    return withPosition.filter((e) => {
      return (
        e.name.toLowerCase().includes(query) ||
        String(e.number).includes(query) ||
        e.displayPosition.toLowerCase().includes(query) ||
        (e.housing ?? "").toLowerCase().includes(query)
      );
    });
  }, [companyConfig.departments, employees, q]);

  if (!company) {
    return (
      <div className="grid gap-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xl font-semibold">{t("employees")}</div>
            <div className="mt-1 text-sm text-zinc-600">{t("loadingCompany")}</div>
          </div>
        </div>
        <div className="text-center py-8 text-zinc-500">{t("loadingEmployees")}</div>
      </div>
    );
  }

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-xl font-semibold">{t("employees")}</div>
          <div className="mt-1 text-sm text-zinc-600">{company.name}</div>
        </div>
        <div className="flex items-center gap-2">
          <Link href={`/app/${params.companyId}/reports`}>
            <Button>{t("reports")}</Button>
          </Link>
        </div>
      </div>

      <Card title={t("newEmployee")}>
        <div className="grid gap-3 md:grid-cols-6">
          <Input
            label={t("number")}
            value={newNumber}
            onChange={(e) => setNewNumber(e.target.value)}
            inputMode="numeric"
            placeholder={t("auto")}
          />
          <Input
            label={t("name")}
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder={t("namePlaceholder")}
          />
          <Select
            label={t("position")}
            value={newPosition}
            onChange={(e) => setNewPosition(e.target.value)}
          >
            {companyConfig.departments.map((d) => (
              <option key={d.id} value={d.name}>
                {d.name}
              </option>
            ))}
          </Select>
          <Input
            label={t("housing")}
            value={newHousing}
            onChange={(e) => setNewHousing(e.target.value)}
            placeholder={t("housingPlaceholder")}
          />
          <Input
            label={t("startDate")}
            value={newStartDate}
            onChange={(e) => setNewStartDate(e.target.value)}
            placeholder={t("datePlaceholder")}
          />
          <label className="grid gap-1.5 text-sm">
            <span className="text-zinc-700">{t("driver")}</span>
            <div className="flex h-11 items-center rounded-xl border border-zinc-200 bg-white px-3 shadow-sm">
              <input
                type="checkbox"
                className="h-4 w-4 accent-emerald-600"
                checked={newIsDriver}
                onChange={(e) => setNewIsDriver(e.target.checked)}
              />
              <span className="ml-2 text-sm text-zinc-700">{t("drivers")}</span>
            </div>
          </label>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <Button
            onClick={() => {
              const name = newName.trim();
              if (!name) return;
              const position = newPosition.trim() || companyConfig.departments[0]?.name || "Produccion";
              const housing = newHousing.trim() || "—";
              const taken = new Set(employees.map((r) => r.number));
              const parsed = Number(newNumber);
              const desired =
                Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : Math.max(0, ...taken) + 1;
              (async () => {
                const next = await createEmployee(params.companyId, {
                  number: desired,
                  name,
                  position,
                  housing,
                  isDriver: newIsDriver,
                  startDate: newStartDate,
                });
                setEmployees(next);
                setNewNumber("");
                setNewName("");
                setNewPosition("");
                setNewHousing("");
                setNewIsDriver(false);
                setNewStartDate(() => {
                  const d = new Date();
                  const yyyy = d.getFullYear();
                  const mm = String(d.getMonth() + 1).padStart(2, "0");
                  const dd = String(d.getDate()).padStart(2, "0");
                  return `${yyyy}-${mm}-${dd}`;
                });
              })();
            }}
          >
            {t("add")}
          </Button>
        </div>
      </Card>

      <Card
        title={
          <div className="flex items-center justify-between gap-4">
            <span>
              {rows.length} · {t("employees")}
            </span>
            <div className="flex items-center gap-2">
              <Badge color="emerald">
                {t("drivers")}: {rows.filter((r) => r.isDriver).length}
              </Badge>
              <Badge color="zinc">
                {t("housing")}: {new Set(rows.map((r) => r.housing)).size}
              </Badge>
            </div>
          </div>
        }
        right={
          <div className="w-[260px]">
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={`${t("search")}...`}
            />
          </div>
        }
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="text-xs text-zinc-500">
              <tr className="[&>th]:pb-2">
                <th className="w-16">N°</th>
                <th>{t("name")}</th>
                <th>{t("position")}</th>
                <th>{t("housing")}</th>
                <th className="w-28">{t("extra")}</th>
                <th className="w-24" />
              </tr>
            </thead>
            <tbody className="align-top">
              {rows.map((e) => (
                <tr key={e.id} className="border-t border-zinc-100 [&>td]:py-3">
                  <td className="font-medium text-zinc-900">{e.number}</td>
                  <td className="font-medium text-zinc-900">{e.name}</td>
                  <td className="text-zinc-700">{e.displayPosition}</td>
                  <td className="text-zinc-700">{e.housing}</td>
                  <td className="text-right">
                    <div className="flex justify-end gap-2">
                      {e.isDriver ? <Badge color="blue">{t("driver")}</Badge> : null}
                      <Link href={`/app/${params.companyId}/employees/${e.id}`}>
                        <Button size="sm" variant="secondary">
                          {t("view")}
                        </Button>
                      </Link>
                    </div>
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
