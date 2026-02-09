"use client";

import { Button, Card, Badge } from "@/components/ui";
import { getCompanyProfile, listEmployees } from "@/lib/data";
import { useI18n } from "@/lib/i18n";
import { getWorkInvitations, setWorkInvitations, WorkInvitation } from "@/lib/demoStore";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";

export default function WorkerNotifications({ params }: { params: { companyId: string } }) {
  const { t } = useI18n();
  const searchParams = useSearchParams();
  const employeeId = searchParams.get("employeeId") ?? "";
  const isDemo = searchParams.get("demo") === "1";
  const chosenEmployeeId = employeeId || "demo-emp";

  const [company, setCompany] = useState<Awaited<ReturnType<typeof getCompanyProfile>> | null>(null);
  const [employees, setEmployees] = useState<Awaited<ReturnType<typeof listEmployees>>>([]);
  const [invitations, setInvitations] = useState<WorkInvitation[]>([]);

  // Load initial data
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
        if (cancelled) return;
        setCompany(demoCompany);
        setEmployees(demoEmployees);
      } else {
        const [profile, emps] = await Promise.all([
          getCompanyProfile(params.companyId),
          listEmployees(params.companyId),
        ]);
        if (cancelled) return;
        setCompany(profile);
        setEmployees(emps);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isDemo, params.companyId]);

  // Load invitations
  useEffect(() => {
    if (typeof window === "undefined") return;
    const items = getWorkInvitations(params.companyId);
    setInvitations(items);
  }, [params.companyId]);

  const employee = useMemo(() => employees.find((e) => e.id === chosenEmployeeId) ?? null, [employees, chosenEmployeeId]);
  
  // Filter invitations for current employee
  const myInvitations = useMemo(() => {
    return invitations.filter(i => i.employeeId === chosenEmployeeId).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [invitations, chosenEmployeeId]);

  const handleUpdateStatus = (invitationId: string, status: "accepted" | "rejected") => {
    const next = invitations.map(inv => {
      if (inv.id === invitationId) {
        return { ...inv, status };
      }
      return inv;
    });
    setWorkInvitations(params.companyId, next);
    setInvitations(next);
  };

  const handleSimulateAdminInvite = () => {
    // Create a new invitation for tomorrow or next Sunday
    const now = new Date();
    // Logic to find next Sunday or just tomorrow for demo
    const targetDate = new Date(now);
    targetDate.setDate(now.getDate() + 1); // Tomorrow
    
    const isoDate = targetDate.toISOString().slice(0, 10);
    
    const newInv: WorkInvitation = {
      id: crypto.randomUUID(),
      companyId: params.companyId,
      employeeId: chosenEmployeeId,
      date: isoDate,
      message: "Se requiere apoyo extra este día.",
      status: "pending",
      createdAt: new Date().toISOString(),
    };
    
    const next = [newInv, ...invitations];
    setWorkInvitations(params.companyId, next);
    setInvitations(next);
    alert(t("inviteSent"));
  };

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
            <Button size="sm" variant="secondary">{t("history")}</Button>
          </Link>
          <Link href={`/worker/${params.companyId}/profile?employeeId=${encodeURIComponent(chosenEmployeeId)}${isDemo ? "&demo=1" : ""}`}>
            <Button size="sm" variant="secondary">{t("profile")}</Button>
          </Link>
          <Link href={`/worker/${params.companyId}/notifications?employeeId=${encodeURIComponent(chosenEmployeeId)}${isDemo ? "&demo=1" : ""}`}>
            <Button size="sm" variant="primary">{t("notifications")}</Button>
          </Link>
        </div>
      </div>

      <Card title={t("notifications")} variant="dark">
        {myInvitations.length === 0 ? (
          <div className="text-sm text-zinc-400">{t("noInvitations")}</div>
        ) : (
          <div className="grid gap-4">
            {myInvitations.map((inv) => (
              <div key={inv.id} className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="text-xs font-semibold text-emerald-400 uppercase tracking-wider mb-1">{t("workInvitation")}</div>
                    <div className="text-lg font-medium text-zinc-100">{inv.date}</div>
                    {inv.message && <div className="mt-1 text-sm text-zinc-400">{inv.message}</div>}
                  </div>
                  <div>
                    {inv.status === "pending" ? (
                      <Badge color="amber">{t("pending")}</Badge>
                    ) : inv.status === "accepted" ? (
                      <Badge color="emerald">{t("accepted")}</Badge>
                    ) : (
                      <Badge color="rose">{t("rejected")}</Badge>
                    )}
                  </div>
                </div>
                
                {inv.status === "pending" && (
                  <div className="mt-4 flex gap-2 justify-end">
                    <Button size="sm" variant="secondary" onClick={() => handleUpdateStatus(inv.id, "rejected")}>
                      {t("reject")}
                    </Button>
                    <Button size="sm" variant="primary" onClick={() => handleUpdateStatus(inv.id, "accepted")}>
                      {t("accept")}
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Admin Simulation Section */}
      <div className="mt-8 border-t border-zinc-800 pt-8">
         <div className="text-xs text-zinc-500 mb-2 uppercase tracking-widest font-mono">{t("debugAdminSimulation")}</div>
         <Button size="sm" variant="outline" onClick={handleSimulateAdminInvite}>
           {t("simulateAdminInvite")}
         </Button>
      </div>
    </div>
  );
}
