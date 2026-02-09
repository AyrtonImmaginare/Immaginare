"use client";

import { useEffect, useMemo, useState } from "react";
import { Card, Input, Button, Badge } from "@/components/ui";
import { useI18n } from "@/lib/i18n";
import { listCompanies, listEmployees } from "@/lib/data";
import Link from "next/link";

type GlobalWorker = {
  id: string;
  name: string;
  number?: string;
  companyId: string;
  companyName: string;
  passportNumber?: string;
  citizenship?: string;
  createdAt?: string;
};

export default function AgencyWorkersPage() {
  const { t } = useI18n();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [allWorkers, setAllWorkers] = useState<GlobalWorker[]>([]);
  const [q, setQ] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const companies = await listCompanies();
        if (!companies || companies.length === 0) {
          setAllWorkers([]);
          setLoading(false);
          return;
        }

        const perCompany = await Promise.all(
          companies.map(async (c) => {
            try {
              const emps = await listEmployees(c.id);
              return emps.map((e) => ({
                id: e.id,
                name: e.name,
                number: String((e as any).number ?? ""),
                companyId: c.id,
                companyName: c.name,
                passportNumber: (e as any).passport_number ?? (e as any).passportNumber ?? undefined,
                citizenship: (e as any).citizenship ?? (e as any).nationality ?? undefined,
                createdAt: (e as any).created_at ?? (e as any).startDate ?? undefined,
              }));
            } catch (err) {
              console.error(`Error loading employees for company ${c.id}:`, err);
              return []; // Return empty array for this company if error
            }
          })
        );
        setAllWorkers(perCompany.flat());
        setLoading(false);
      } catch (err) {
        console.error('Error loading workers:', err);
        setError('Error al cargar los trabajadores. Por favor, intente nuevamente.');
        setLoading(false);
      }
    };
    void load();
  }, []);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return allWorkers;
    return allWorkers.filter(
      (w) =>
        w.name.toLowerCase().includes(term) ||
        (w.number ?? "").toLowerCase().includes(term) ||
        w.companyName.toLowerCase().includes(term)
    );
  }, [q, allWorkers]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold text-gray-900">{t("agencyWorkers")}</h2>
        <div className="w-64">
          <Input
            placeholder={t("search")}
            value={q}
            onChange={(e: any) => setQ(e.target.value)}
          />
        </div>
      </div>

      <Card>
        <div className="grid gap-4">
          <div className="text-sm text-gray-600">
            {t("employees")} • {filtered.length}
          </div>
          {loading ? (
            <div className="text-gray-500">{t("loading")}</div>
          ) : (
            <div className="overflow-auto">
              <table className="min-w-full border border-zinc-200 rounded-xl overflow-hidden">
                <thead className="bg-zinc-50">
                  <tr>
                    <th className="px-3 py-2 text-left text-xs font-semibold text-zinc-700 border-b border-zinc-200">{t("name")}</th>
                    <th className="px-3 py-2 text-left text-xs font-semibold text-zinc-700 border-b border-zinc-200">{t("passportNumber")}</th>
                    <th className="px-3 py-2 text-left text-xs font-semibold text-zinc-700 border-b border-zinc-200">{t("citizenship")}</th>
                    <th className="px-3 py-2 text-left text-xs font-semibold text-zinc-700 border-b border-zinc-200">{t("company")}</th>
                    <th className="px-3 py-2 text-left text-xs font-semibold text-zinc-700 border-b border-zinc-200">{t("hireDate")}</th>
                    <th className="px-3 py-2 text-left text-xs font-semibold text-zinc-700 border-b border-zinc-200">{t("payroll")}</th>
                  </tr>
                </thead>
                <tbody className="bg-white">
                  {filtered.length === 0 ? (
                    <tr>
                      <td className="px-3 py-3 text-sm text-zinc-500 border-b border-zinc-100">-</td>
                      <td className="px-3 py-3 text-sm text-zinc-500 border-b border-zinc-100">-</td>
                      <td className="px-3 py-3 text-sm text-zinc-500 border-b border-zinc-100">-</td>
                      <td className="px-3 py-3 text-sm text-zinc-500 border-b border-zinc-100">-</td>
                      <td className="px-3 py-3 text-sm text-zinc-500 border-b border-zinc-100">-</td>
                      <td className="px-3 py-3 text-sm text-zinc-500 border-b border-zinc-100">-</td>
                    </tr>
                  ) : (
                    filtered.map((w) => (
                      <tr key={w.id} className="hover:bg-zinc-50">
                        <td className="px-3 py-2 text-sm text-zinc-900 font-medium border-b border-zinc-100">{w.name}</td>
                        <td className="px-3 py-2 text-sm text-zinc-700 border-b border-zinc-100">
                          {w.passportNumber ? <Badge color="zinc">{w.passportNumber}</Badge> : "-"}
                        </td>
                        <td className="px-3 py-2 text-sm text-zinc-700 border-b border-zinc-100">
                          {w.citizenship ?? "-"}
                        </td>
                        <td className="px-3 py-2 text-sm text-zinc-700 border-b border-zinc-100">{w.companyName}</td>
                        <td className="px-3 py-2 text-sm text-zinc-700 border-b border-zinc-100">
                          {w.createdAt ? String(w.createdAt).slice(0, 10) : "-"}
                        </td>
                        <td className="px-3 py-2 text-sm text-zinc-700 border-b border-zinc-100">
                          <Link href={`/app/${w.companyId}/payroll`}>
                            <Button size="sm" variant="secondary">{t("payroll")}</Button>
                          </Link>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
