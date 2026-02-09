"use client";

import { useI18n } from "@/lib/i18n";
import {
  BarChart3,
  Building,
  ClipboardList,
  Users,
  Briefcase,
  LayoutDashboard,
  LogOut,
  Home,
  Brain,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import React from "react";
import { Button } from "./ui";
import { Logo } from "./Logo";
import { getSupabaseClient } from "@/lib/supabaseClient";

type NavItem = {
  key: "dashboard" | "viviendas" | "incidents" | "projects" | "workers" | "predictor";
  href: string;
  icon: React.ReactNode;
  label: string;
};

const NAV: NavItem[] = [
  {
    key: "dashboard",
    href: "/agency/dashboard",
    icon: <LayoutDashboard className="h-4 w-4" />,
    label: "Agency Dashboard",
  },
  {
    key: "predictor",
    href: "/agency/predictor",
    icon: <Brain className="h-4 w-4" />,
    label: "Predictor Inteligente",
  },
  {
    key: "viviendas",
    href: "/agency/viviendas",
    icon: <Home className="h-4 w-4" />,
    label: "Viviendas y Alojamientos",
  },
  {
    key: "incidents",
    href: "/agency/incidents",
    icon: <ClipboardList className="h-4 w-4" />,
    label: "Incidencias y Problemas",
  },
  {
    key: "projects",
    href: "/agency/projects",
    icon: <Briefcase className="h-4 w-4" />,
    label: "Proyectos de Agencia",
  },
  {
    key: "workers",
    href: "/agency/workers",
    icon: <Users className="h-4 w-4" />,
    label: "Todos los Trabajadores",
  },
];

export function AgencyShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { lang, setLang, t } = useI18n();

  const handleLogout = async () => {
    try {
      const supabase = getSupabaseClient();
      await supabase.auth.signOut();
      router.push("/login");
    } catch (error) {
      console.error("Error signing out:", error);
    }
  };

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200 flex flex-col">
        <div className="p-4 border-b border-gray-100 flex items-center justify-center">
          <Logo />
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {NAV.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.key}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-emerald-50 text-emerald-700"
                    : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                }`}
              >
                {item.icon}
                {t(item.label as any)}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-gray-100 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-500">{t("language")}</span>
            <div className="flex gap-1">
              {(["es", "pl", "en", "uk"] as const).map((l) => (
                <button
                  key={l}
                  onClick={() => setLang(l)}
                  className={`px-2 py-1 text-xs rounded ${
                    lang === l
                      ? "bg-emerald-100 text-emerald-800 font-bold"
                      : "text-gray-500 hover:bg-gray-100"
                  }`}
                >
                  {l.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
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

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-8">
          <h1 className="text-xl font-semibold text-gray-800">
            {t((NAV.find((n) => pathname.startsWith(n.href))?.label as any) ?? "agencyDashboard")}
          </h1>
          <div className="flex items-center gap-4">
            {/* User profile or other header items can go here */}
            <div className="h-8 w-8 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-700 font-bold">
              A
            </div>
          </div>
        </header>
        <div className="p-8 max-w-7xl mx-auto">{children}</div>
      </main>
    </div>
  );
}
