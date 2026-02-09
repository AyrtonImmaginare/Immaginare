"use client";

import { useI18n } from "@/lib/i18n";
import { getSupabaseClient, isSupabaseEnabled } from "@/lib/supabaseClient";
import { listCompanies } from "@/lib/data";
import {
  BarChart3,
  Building2,
  Calendar,
  CalendarCheck2,
  CreditCard,
  FileDown,
  LogOut,
  Settings,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useParams, usePathname, useRouter } from "next/navigation";
import React from "react";
import { Button, Select } from "./ui";
import { Logo } from "./Logo";

type NavItem = {
  key:
    | "dashboard"
    | "calendar"
    | "employees"
    | "logs"
    | "payroll"
    | "advances"
    | "reports"
    | "settings";
  href: (companyId: string) => string;
  icon: React.ReactNode;
};

const NAV: NavItem[] = [
  {
    key: "dashboard",
    href: (c) => `/app/${c}/dashboard`,
    icon: <BarChart3 className="h-4 w-4" />,
  },
  {
    key: "calendar",
    href: (c) => `/app/${c}/calendar`,
    icon: <Calendar className="h-4 w-4" />,
  },
  {
    key: "employees",
    href: (c) => `/app/${c}/employees`,
    icon: <Users className="h-4 w-4" />,
  },
  {
    key: "logs",
    href: (c) => `/app/${c}/attendance/logs`,
    icon: <CalendarCheck2 className="h-4 w-4" />,
  },
  {
    key: "payroll",
    href: (c) => `/app/${c}/payroll`,
    icon: <CreditCard className="h-4 w-4" />,
  },
  {
    key: "advances",
    href: (c) => `/app/${c}/advances`,
    icon: <Building2 className="h-4 w-4" />,
  },
  {
    key: "reports",
    href: (c) => `/app/${c}/reports`,
    icon: <FileDown className="h-4 w-4" />,
  },
  {
    key: "settings",
    href: (c) => `/app/${c}/settings`,
    icon: <Settings className="h-4 w-4" />,
  },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const params = useParams<{ companyId: string }>();
  const router = useRouter();
  const { lang, setLang, t } = useI18n();

  const [companies, setCompanies] = React.useState<Awaited<ReturnType<typeof listCompanies>>>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const companiesData = await listCompanies();
        if (!cancelled) {
          setCompanies(companiesData);
        }
      } catch (error) {
        console.error('Error loading companies:', error);
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const companyId = params.companyId ?? companies[0]?.id;
  const handleCompanyChange = React.useCallback(
    async (nextCompanyId: string) => {
      if (isSupabaseEnabled()) {
        const supabase = getSupabaseClient();
        const { data } = await supabase.auth.getUser();
        const current = (data.user?.user_metadata as { company_id?: string } | undefined)?.company_id;
        const isSuperAdmin = Boolean(
          (data.user?.app_metadata as { super_admin?: boolean } | undefined)?.super_admin,
        );
        if (!isSuperAdmin && current !== nextCompanyId) {
          await supabase.auth.updateUser({ data: { company_id: nextCompanyId } });
        }
      }
      router.push(`/app/${nextCompanyId}/dashboard`);
    },
    [router],
  );

  const handleLogout = async () => {
    try {
      const supabase = getSupabaseClient();
      await supabase.auth.signOut();
      router.push("/login");
    } catch (error) {
      console.error("Error signing out:", error);
    }
  };

  const company = companies.find((c) => c.id === companyId) ?? null;

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900">
      <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-0 px-4 py-4 md:grid-cols-[280px_1fr]">
        <aside className="sticky top-4 hidden h-[calc(100vh-2rem)] flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm md:flex">
          <div className="grid gap-4">
            <div className="flex items-center justify-center">
              <Logo href={`/app/${companyId}/dashboard`} />
            </div>

            <div className="grid gap-2">
              <Select
                aria-label={t("company")}
                value={companyId}
                onChange={(e) => {
                  void handleCompanyChange(e.target.value);
                }}
                disabled={loading}
              >
                {companies.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </Select>
            </div>

            <nav className="grid gap-1">
              {NAV.map((item) => {
                const href = item.href(companyId);
                const active =
                  pathname === href || (pathname?.startsWith(href) ?? false);
                return (
                  <Link
                    key={item.key}
                    href={href}
                    className={[
                      "flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition-colors",
                      active
                        ? "bg-emerald-50 text-emerald-800"
                        : "text-zinc-700 hover:bg-zinc-100 hover:text-zinc-900",
                    ].join(" ")}
                  >
                    {item.icon}
                    <span>
                      {item.key === "dashboard"
                        ? t("dashboard")
                        : item.key === "calendar"
                          ? t("calendar")
                          : item.key === "employees"
                            ? t("employees")
                            : item.key === "logs"
                              ? t("attendanceLogs")
                              : item.key === "payroll"
                              ? t("payroll")
                              : item.key === "advances"
                                ? t("advances")
                                : item.key === "reports"
                                  ? t("reports")
                                  : t("settings")}
                    </span>
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="grid gap-3">

            <div className="flex items-center justify-between gap-3">
              <div className="text-xs font-medium text-zinc-600">{t("language")}</div>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant={lang === "es" ? "primary" : "secondary"}
                  onClick={() => setLang("es")}
                >
                  ES
                </Button>
                <Button
                  size="sm"
                  variant={lang === "pl" ? "primary" : "secondary"}
                  onClick={() => setLang("pl")}
                >
                  PL
                </Button>
                <Button
                  size="sm"
                  variant={lang === "en" ? "primary" : "secondary"}
                  onClick={() => setLang("en")}
                >
                  EN
                </Button>
                <Button
                  size="sm"
                  variant={lang === "uk" ? "primary" : "secondary"}
                  onClick={() => setLang("uk")}
                >
                  UK
                </Button>
              </div>
            </div>

            {/* Logout Button */}
            <Button
              variant="ghost"
              className="w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50"
              onClick={handleLogout}
            >
              <LogOut className="h-4 w-4 mr-2" />
              {t("logout")}
            </Button>
          </div>
        </aside>

        <main className="min-w-0 md:pl-6">
          <div className="mb-4 flex items-center justify-between gap-4 md:hidden">
            <Logo href={`/app/${companyId}/dashboard`} />
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant={lang === "es" ? "primary" : "secondary"}
                onClick={() => setLang("es")}
              >
                ES
              </Button>
              <Button
                size="sm"
                variant={lang === "pl" ? "primary" : "secondary"}
                onClick={() => setLang("pl")}
              >
                PL
              </Button>
              <Button
                size="sm"
                variant={lang === "en" ? "primary" : "secondary"}
                onClick={() => setLang("en")}
              >
                EN
              </Button>
              <Button
                size="sm"
                variant={lang === "uk" ? "primary" : "secondary"}
                onClick={() => setLang("uk")}
              >
                UK
              </Button>
            </div>
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}
