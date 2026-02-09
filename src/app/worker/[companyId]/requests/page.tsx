"use client";

import { Badge, Button, Card, Input, Select } from "@/components/ui";
import { getCompanyProfile, listEmployees, createRequest, listRequests } from "@/lib/data";
import { useI18n } from "@/lib/i18n";
import { formatDate } from "@/lib/calc";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";

export default function WorkerRequests({ params }: { params: { companyId: string } }) {
  const { t } = useI18n();
  const searchParams = useSearchParams();
  const employeeId = searchParams.get("employeeId") ?? "";
  const isDemo = searchParams.get("demo") === "1";
  const chosenEmployeeId = employeeId || "demo-emp";

  const [company, setCompany] = useState<Awaited<ReturnType<typeof getCompanyProfile>> | null>(null);
  const [employees, setEmployees] = useState<Awaited<ReturnType<typeof listEmployees>>>([]);
  const [requests, setRequests] = useState<Awaited<ReturnType<typeof listRequests>>>([]);
  const [loading, setLoading] = useState(false);

  // Form state
  const [type, setType] = useState("vacation");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [reason, setReason] = useState("");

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
        const demoRequests = [
            {
                id: "req-1",
                companyId: params.companyId,
                employeeId: "demo-emp",
                type: "vacation" as const,
                startDate: "2024-06-01",
                endDate: "2024-06-15",
                reason: "Vacaciones de verano",
                status: "approved" as const,
                createdAt: new Date().toISOString(),
            }
        ];
        
        if (cancelled) return;
        setCompany(demoCompany);
        setEmployees(demoEmployees);
        setRequests(demoRequests);
      } else {
        const [profile, emps, reqs] = await Promise.all([
          getCompanyProfile(params.companyId),
          listEmployees(params.companyId),
          listRequests(params.companyId),
        ]);
        if (cancelled) return;
        setCompany(profile);
        setEmployees(emps);
        setRequests(reqs);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isDemo, params.companyId]);

  const employee = useMemo(() => employees.find((e) => e.id === chosenEmployeeId) ?? null, [employees, chosenEmployeeId]);
  const empRequests = useMemo(() => requests.filter((r) => r.employeeId === chosenEmployeeId), [requests, chosenEmployeeId]);

  const onSubmit = async () => {
    if (!startDate || !endDate) return;
    setLoading(true);
    try {
        if (isDemo) {
            // Demo mode simulation
            const newReq = {
                id: `req-${Date.now()}`,
                companyId: params.companyId,
                employeeId: chosenEmployeeId,
                type: type as any,
                startDate,
                endDate,
                reason,
                status: "pending" as const,
                createdAt: new Date().toISOString(),
            };
            setRequests([newReq, ...requests]);
            setStartDate("");
            setEndDate("");
            setReason("");
        } else {
            const next = await createRequest(params.companyId, {
                employeeId: chosenEmployeeId,
                type: type as any,
                startDate,
                endDate,
                reason,
            });
            setRequests(next);
            setStartDate("");
            setEndDate("");
            setReason("");
        }
    } catch (e) {
        console.error(e);
    } finally {
        setLoading(false);
    }
  };

  return (
    <div className="mx-auto grid w-full max-w-3xl gap-6 px-4 py-10 bg-zinc-950 text-zinc-50 min-h-screen">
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
            <Button size="sm" variant="secondary">{t("history")}</Button>
          </Link>
          <Link href={`/worker/${params.companyId}/profile?employeeId=${encodeURIComponent(chosenEmployeeId)}${isDemo ? "&demo=1" : ""}`}>
            <Button size="sm" variant="secondary">{t("profile")}</Button>
          </Link>
        </div>
      </div>

      <Card title={t("requests")} variant="dark">
        <div className="grid gap-6">
            <div className="rounded-2xl border border-emerald-900/30 bg-zinc-900 p-4">
                <h3 className="text-lg font-medium text-zinc-50 mb-4">{t("newRequest")}</h3>
                <div className="grid gap-4">
                    <Select label={t("type")} value={type} onChange={(e) => setType(e.target.value)}>
                        <option value="vacation">{t("vacation")}</option>
                        <option value="sick">{t("sickLeave")}</option>
                        <option value="personal">{t("personal")}</option>
                        <option value="other">{t("other")}</option>
                    </Select>
                    <div className="grid grid-cols-2 gap-4">
                        <Input 
                            label={t("from")}
                            type="date" 
                            value={startDate} 
                            onChange={(e) => setStartDate(e.target.value)} 
                            className="bg-zinc-800 border-zinc-700 text-zinc-50"
                        />
                        <Input 
                            label={t("to")}
                            type="date" 
                            value={endDate} 
                            onChange={(e) => setEndDate(e.target.value)} 
                            className="bg-zinc-800 border-zinc-700 text-zinc-50"
                        />
                    </div>
                    <Input 
                        label={t("reasonOptional")}
                        value={reason} 
                        onChange={(e) => setReason(e.target.value)} 
                        className="bg-zinc-800 border-zinc-700 text-zinc-50"
                    />
                    <Button 
                        variant="primary" 
                        onClick={onSubmit} 
                        disabled={loading || !startDate || !endDate}
                        className="w-full sm:w-auto"
                    >
                        {loading ? t("sending") : t("sendRequest")}
                    </Button>
                </div>
            </div>

            <div className="space-y-4">
                <h3 className="text-lg font-medium text-zinc-50">{t("history")}</h3>
                {empRequests.length === 0 ? (
                    <div className="text-zinc-400 text-sm">{t("noRequests")}</div>
                ) : (
                    empRequests.map((req) => (
                        <div key={req.id} className="rounded-xl border border-emerald-900/30 bg-zinc-900 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div>
                                <div className="flex items-center gap-2 mb-1">
                                    <span className="font-medium text-zinc-50">
                                        {req.type === 'vacation' ? t("vacation") : 
                                         req.type === 'sick' ? t("sickLeave") : 
                                         req.type === 'personal' ? t("personal") : t("other")}
                                    </span>
                                    <Badge color={req.status === 'approved' ? 'emerald' : req.status === 'rejected' ? 'rose' : 'amber'}>
                                        {req.status === 'approved' ? t("approved") : req.status === 'rejected' ? t("rejected") : t("pending")}
                                    </Badge>
                                </div>
                                <div className="text-sm text-zinc-400">
                                    {formatDate(req.startDate)} — {formatDate(req.endDate)}
                                </div>
                                {req.reason && <div className="text-xs text-zinc-500 mt-1">{req.reason}</div>}
                            </div>
                            <div className="text-xs text-zinc-600 text-right">
                                {t("sentOn")} {formatDate(req.createdAt)}
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
      </Card>
    </div>
  );
}
