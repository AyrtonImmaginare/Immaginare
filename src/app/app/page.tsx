"use client";

import { useEffect, useState } from "react";
import { Card, Button } from "@/components/ui";
import { useI18n } from "@/lib/i18n";
import Link from "next/link";
import { Building2, Plus } from "lucide-react";
import { listCompanies } from "@/lib/data";
import type { Company } from "@/lib/data";

export default function AdminLanding() {
  const { t } = useI18n();
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await listCompanies();
        setCompanies(data);
      } catch (err) {
        console.error("Error loading companies:", err);
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-zinc-600 mx-auto mb-4"></div>
          <p className="text-zinc-600">{t("loading")}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold text-gray-900">{t("agencyProjects")}</h2>
        <Link href="/app/new-company">
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            {t("createNewProject")}
          </Button>
        </Link>
      </div>

      {companies.length === 0 ? (
        <Card className="p-10 text-center">
          <Building2 className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">{t("noCompanies")}</h3>
          <p className="text-gray-500 mb-4">{t("noCompaniesMessage")}</p>
          <Link href="/app/new-company">
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              {t("createFirstCompany")}
            </Button>
          </Link>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {companies.map((company) => (
            <Link key={company.id} href={`/app/${company.id}/dashboard`}>
              <Card className="p-5 hover:shadow-lg transition-shadow cursor-pointer h-full">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 bg-emerald-50 rounded-lg">
                    <Building2 className="h-5 w-5 text-emerald-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900">{company.name}</h3>
                </div>
                {company.city && (
                  <p className="text-sm text-gray-500">{company.city}</p>
                )}
                <div className="mt-4">
                  <Button variant="secondary" className="w-full">
                    {t("manageCompany")}
                  </Button>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
