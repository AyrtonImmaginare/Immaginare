"use client";

import { useEffect, useState } from "react";
import { Card, Button, Input, Badge, Modal } from "@/components/ui";
import { useI18n } from "@/lib/i18n";
import Link from "next/link";
import { saveCompanyProfile } from "@/lib/data";
import {
  AgencyProject,
  AgencyProjectStatus,
  listAgencyProjects,
  createAgencyProject,
  updateAgencyProject,
  deleteAgencyProject,
} from "@/lib/agencyData";
import { getDashboardMetrics, type DashboardMetrics } from "@/lib/agencyData";
import { Building2, Users, UserCheck, UserX, MapPin, Plus } from "lucide-react";

export default function ProjectsPage() {
  const { t } = useI18n();
  const [projects, setProjects] = useState<AgencyProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);

  const [formName, setFormName] = useState<string>("");
  const [formAddress, setFormAddress] = useState<string>("");
  const [formDesc, setFormDesc] = useState<string>("");
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const [ps, m] = await Promise.all([
          listAgencyProjects(), 
          getDashboardMetrics()
        ]);
        setProjects(ps);
        setMetrics(m);
        setLoading(false);
      } catch (err) {
        console.error('Error loading companies:', err);
        setError(t('errorLoadingMessage'));
        setLoading(false);
      }
    };
    void load();
  }, []);

  const canCreate = formName.trim().length > 1 && formAddress.trim().length > 1;

  const onCreate = async () => {
    if (!canCreate) return;
    
    setIsCreating(true);
    try {
      const companyId = formName.toLowerCase().replace(/\s+/g, "-").slice(0, 32);
      await saveCompanyProfile(companyId, { 
        name: formName.trim(), 
        city: formAddress.trim(), 
        currency: "PLN" 
      });
      
      const p = await createAgencyProject({ 
        companyId: companyId, 
        name: formName.trim(), 
        description: formDesc.trim() || undefined 
      });
      
      setProjects(prev => [p, ...prev]);
      setFormName("");
      setFormAddress("");
      setFormDesc("");
      setIsCreateOpen(false);
      
      const m = await getDashboardMetrics();
      setMetrics(m);
    } catch (err) {
      console.error('Error creating company:', err);
      setError(t('createCompanyError'));
    } finally {
      setIsCreating(false);
    }
  };

  const onStatusChange = async (id: string, status: AgencyProjectStatus) => {
    const updated = await updateAgencyProject(id, { status });
    if (updated) {
      setProjects(prev => prev.map(p => (p.id === id ? updated : p)));
    }
  };

  const onDelete = async (id: string) => {
    const ok = await deleteAgencyProject(id);
    if (ok) {
      setProjects(prev => prev.filter(p => p.id !== id));
      const m = await getDashboardMetrics();
      setMetrics(m);
    }
  };

  const statusLabel = (s: AgencyProjectStatus) =>
    s === "activo" ? t("projectStatusActive") : s === "pausado" ? t("projectStatusPaused") : t("projectStatusFinished");

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold text-gray-900">{t("agencyProjects")}</h2>
        <Button onClick={() => setIsCreateOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          {t("createNewProject")}
        </Button>
      </div>

      <Modal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} title={t("createNewProject")}>
        <div className="grid gap-4">
          <Input 
            label={t("companyName")} 
            value={formName} 
            onChange={(e: any) => setFormName(e.target.value)} 
            placeholder={t("companyNamePlaceholder")} 
          />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t("housingAddress")}</label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input 
                type="text"
                value={formAddress} 
                onChange={(e: any) => setFormAddress(e.target.value)} 
                placeholder={t("addressPlaceholder")}
                className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
          <Input 
            label={t("descriptionLabel")} 
            value={formDesc} 
            onChange={(e: any) => setFormDesc(e.target.value)} 
            placeholder={t("descriptionLabel")} 
          />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setIsCreateOpen(false)}>{t("cancel")}</Button>
            <Button onClick={onCreate} disabled={!canCreate || isCreating}>
              {isCreating ? t("creating") : t("create")}
            </Button>
          </div>
        </div>
      </Modal>

      {loading ? (
        <div className="text-center py-10 text-gray-500">{t("loading")}</div>
      ) : !metrics || metrics.companies.length === 0 ? (
        <Card className="p-10 text-center">
          <Building2 className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">{t("noCompanies")}</h3>
          <p className="text-gray-500 mb-4">{t("noCompaniesMessage")}</p>
          <Button onClick={() => setIsCreateOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            {t("createFirstCompany")}
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {metrics.companies.map((c) => (
            <Card key={c.companyId} className="p-5">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-emerald-50 rounded-lg">
                    <Building2 className="h-5 w-5 text-emerald-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{c.companyName}</h3>
                    <Badge color={c.status === 'activo' ? 'emerald' : c.status === 'pausado' ? 'amber' : 'zinc'}>
                      {statusLabel(c.status)}
                    </Badge>
                  </div>
                </div>
              </div>
              
              <div className="mb-4">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Users className="h-4 w-4 text-zinc-500" />
                  <span className="font-medium">{t("workersLabel")}: {c.totalWorkers}</span>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <Link href={`/app/${c.companyId}/dashboard`} className="w-full">
                  <Button variant="secondary" className="w-full">{t("manageCompany")}</Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
