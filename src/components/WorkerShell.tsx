"use client";

import { useI18n } from "@/lib/i18n";
import { getSupabaseClient } from "@/lib/supabaseClient";
import {
  LayoutDashboard,
  History,
  User,
  Bell,
  FileText,
  LogOut,
  Globe,
  Menu,
  X
} from "lucide-react";
import Link from "next/link";
import { useParams, usePathname, useRouter } from "next/navigation";
import React, { useState } from "react";
import { Button } from "./ui";
import { Logo } from "./Logo";

type NavItem = {
  key: string;
  href: (companyId: string) => string;
  icon: React.ReactNode;
  label: string;
};

const getNavItems = (t: (key: string) => string): NavItem[] => [
  {
    key: "dashboard",
    href: (c) => `/worker/${c}/dashboard`,
    icon: <LayoutDashboard className="h-4 w-4" />,
    label: t("dashboard"),
  },
  {
    key: "history",
    href: (c) => `/worker/${c}/history`,
    icon: <History className="h-4 w-4" />,
    label: t("history"),
  },
  {
    key: "requests",
    href: (c) => `/worker/${c}/requests`,
    icon: <FileText className="h-4 w-4" />,
    label: t("requests"),
  },
  {
    key: "notifications",
    href: (c) => `/worker/${c}/notifications`,
    icon: <Bell className="h-4 w-4" />,
    label: t("notifications"),
  },
  {
    key: "profile",
    href: (c) => `/worker/${c}/profile`,
    icon: <User className="h-4 w-4" />,
    label: t("profile"),
  },
];

export function WorkerShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const params = useParams<{ companyId: string }>();
  const router = useRouter();
  const { lang, setLang, t } = useI18n();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const companyId = params.companyId;

  const handleLogout = async () => {
    try {
      const supabase = getSupabaseClient();
      await supabase.auth.signOut();
      router.push(`/worker/${companyId}`);
    } catch (error) {
      console.error("Error signing out:", error);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900">
      <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-0 px-4 py-4 md:grid-cols-[280px_1fr]">
        <aside className="sticky top-4 hidden h-[calc(100vh-2rem)] flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm md:flex">
          <div className="grid gap-4">
            <div className="flex items-center justify-center">
              <Logo href={`/worker/${companyId}/dashboard`} />
            </div>

            <nav className="grid gap-1">
              {getNavItems(t).map((item) => {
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
                        ? "bg-sky-50 text-sky-800"
                        : "text-zinc-700 hover:bg-zinc-100 hover:text-zinc-900",
                    ].join(" ")}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="grid gap-3">
            {/* Language Selector */}
            <div className="flex items-center justify-between gap-3">
              <div className="text-xs font-medium text-zinc-600 flex items-center gap-1">
                <Globe className="h-3 w-3" />
                {t("language")}
              </div>
              <div className="flex gap-1">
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
          {/* Mobile Header */}
          <div className="mb-4 flex items-center justify-between gap-4 md:hidden">
            <Logo href={`/worker/${companyId}/dashboard`} />
            <div className="flex items-center gap-2">
              {/* Mobile Language Selector */}
              <div className="flex items-center gap-1">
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
              </div>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </Button>
            </div>
          </div>

          {/* Mobile Menu */}
          {mobileMenuOpen && (
            <div className="md:hidden mb-4 p-4 bg-white rounded-xl border border-zinc-200 space-y-2">
              {getNavItems(t).map((item) => {
                const href = item.href(companyId);
                const active =
                  pathname === href || (pathname?.startsWith(href) ?? false);
                return (
                  <Link
                    key={item.key}
                    href={href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={[
                      "flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition-colors",
                      active
                        ? "bg-sky-50 text-sky-800"
                        : "text-zinc-700 hover:bg-zinc-100 hover:text-zinc-900",
                    ].join(" ")}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </Link>
                );
              })}
              <div className="pt-2 border-t border-zinc-200">
                <Button
                  variant="ghost"
                  className="w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50"
                  onClick={handleLogout}
                >
                  <LogOut className="h-4 w-4 mr-2" />
                  {t("logout")}
                </Button>
              </div>
            </div>
          )}

          {children}
        </main>
      </div>
    </div>
  );
}
