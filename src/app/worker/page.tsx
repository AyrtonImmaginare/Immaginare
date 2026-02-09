"use client";

import { Button, Card, Input, Select } from "@/components/ui";
import { listEmployees, listCompanies } from "@/lib/data";
import { useI18n } from "@/lib/i18n";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

type WorkerSession = {
  companyId: string;
  employeeId: string;
  pin: string;
};

const STORAGE_KEY = "worker_session";

export default function WorkerLanding() {
  const { t } = useI18n();
  const router = useRouter();
  const [companies, setCompanies] = useState<Awaited<ReturnType<typeof listCompanies>>>([]);
  const [companyId, setCompanyId] = useState<string>("");
  const [employees, setEmployees] = useState<Awaited<ReturnType<typeof listEmployees>>>([]);
  const [employeeNumber, setEmployeeNumber] = useState<string>("");
  const [pin, setPin] = useState<string>("");
  const [pinInput, setPinInput] = useState<string>("");
  const [hasSession, setHasSession] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const cs = await listCompanies();
      if (cancelled) return;
      setCompanies(cs);
      const stored = typeof window !== "undefined" ? window.localStorage.getItem(STORAGE_KEY) : null;
      if (stored) {
        try {
          const s = JSON.parse(stored) as WorkerSession;
          if (s?.companyId && s?.employeeId && s?.pin) {
            setHasSession(true);
            setCompanyId(s.companyId);
          }
        } catch {}
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!companyId) return;
      const emps = await listEmployees(companyId);
      if (cancelled) return;
      setEmployees(emps);
    })();
    return () => {
      cancelled = true;
    };
  }, [companyId]);

  const employee = useMemo(() => {
    const num = Number(employeeNumber);
    if (!Number.isFinite(num)) return null;
    return employees.find((e) => e.number === num) ?? null;
  }, [employeeNumber, employees]);

  const onSaveSession = () => {
    if (!companyId || !employee || !pin) return;
    const session: WorkerSession = { companyId, employeeId: employee.id, pin };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    router.push(`/worker/${companyId}/dashboard?employeeId=${encodeURIComponent(employee.id)}`);
  };

  const onUnlock = () => {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    try {
      const s = JSON.parse(raw) as WorkerSession;
      if (s.pin === pinInput) {
        router.push(`/worker/${s.companyId}/dashboard?employeeId=${encodeURIComponent(s.employeeId)}`);
      }
    } catch {}
  };

  const onClear = () => {
    window.localStorage.removeItem(STORAGE_KEY);
    setHasSession(false);
    setPinInput("");
  };

  return (
    <div className="mx-auto grid w-full max-w-3xl gap-6 px-4 py-10">
      <Card title={hasSession ? t("continue") : t("workerDashboardTitle")}>
        <div className="grid gap-4">
          {hasSession ? (
            <>
              <Input label={t("password")} value={pinInput} onChange={(e) => setPinInput(e.target.value)} placeholder={t("pin")} />
              <div className="flex gap-2">
                <Button onClick={onUnlock} variant="primary">{t("enter")}</Button>
                <Button onClick={onClear} variant="secondary">{t("delete")}</Button>
              </div>
            </>
          ) : (
            <>
              <Select value={companyId} onChange={(e) => setCompanyId(e.target.value)} aria-label={t("company")}>
                <option value="">{t("company")}</option>
                {companies.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </Select>
              <Input label={t("employee")} value={employeeNumber} onChange={(e) => setEmployeeNumber(e.target.value)} placeholder={t("namePlaceholder")} />
              <Input label={t("password")} value={pin} onChange={(e) => setPin(e.target.value)} placeholder={t("pin")} />
              <Button onClick={onSaveSession} variant="primary" disabled={!companyId || !employee || !pin}>{t("save")}</Button>
            </>
          )}
        </div>
      </Card>
    </div>
  );
}
