"use client";

import { 
  LayoutDashboard, 
  Home, 
  Users,
  ClipboardList, 
  Briefcase,
  LogOut,
  Globe,
  ChevronDown,
  UserPlus
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import React, { useEffect, useState, useRef } from "react";
import { Button } from "@/components/ui";
import { Logo } from "@/components/Logo";
import { useI18n } from "@/lib/i18n";
import { getSupabaseClient, isSupabaseEnabled, getCurrentSession } from "@/lib/supabaseClient";

type NavItem = {
  key: string;
  href: string;
  icon: React.ReactNode;
  label: string;
};

const getNavItems = (t: (key: string) => string): NavItem[] => [
  {
    key: "dashboard",
    href: "/agency/dashboard",
    icon: <LayoutDashboard className="h-4 w-4" />,
    label: t("agencyDashboard"),
  },
  {
    key: "viviendas",
    href: "/agency/viviendas",
    icon: <Home className="h-4 w-4" />,
    label: t("agencyApartments"),
  },
  {
    key: "incidents",
    href: "/agency/incidents",
    icon: <ClipboardList className="h-4 w-4" />,
    label: t("agencyIncidents"),
  },
  {
    key: "projects",
    href: "/agency/projects",
    icon: <Briefcase className="h-4 w-4" />,
    label: t("agencyProjects"),
  },
  {
    key: "workers",
    href: "/agency/workers",
    icon: <Users className="h-4 w-4" />,
    label: t("agencyWorkers"),
  },
  {
    key: "recruitment",
    href: "/agency/recruitment",
    icon: <UserPlus className="h-4 w-4" />,
    label: t("agencyRecruitment"),
  },
];

type UserSession = {
  email?: string;
  full_name?: string;
  avatar_url?: string;
};

export function AgencyShellDemo({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { lang, setLang, t } = useI18n();
  const [user, setUser] = useState<UserSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const checkSession = async () => {
      if (!isSupabaseEnabled()) {
        setLoading(false);
        return;
      }
      const session = await getCurrentSession();
      if (session?.user) {
        const metadata = session.user.user_metadata as UserSession;
        setUser({
          email: session.user.email,
          full_name: metadata?.full_name,
          avatar_url: metadata?.avatar_url
        });
      }
      setLoading(false);
    };
    checkSession();
  }, []);

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    try {
      const supabase = getSupabaseClient();
      await supabase.auth.signOut();
      router.push("/login");
    } catch (error) {
      console.error("Error signing out:", error);
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-zinc-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-zinc-600 mx-auto mb-4"></div>
          <p className="text-zinc-500">{t("loading")}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-zinc-50">
      {/* Sidebar */}
      <div className="w-64 bg-white border-r border-zinc-200 flex flex-col">
        <div className="p-4 border-b border-zinc-200 flex justify-center">
          <Logo />
        </div>
        
        <nav className="flex-1 p-4">
          <ul className="space-y-2">
            {getNavItems(t).map((item) => {
              const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
              return (
                <li key={item.key}>
                  <Link
                    href={item.href}
                    className={`flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                      isActive
                        ? "bg-blue-100 text-blue-700 border border-blue-200"
                        : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
                    }`}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Language Selector en sidebar */}
        <div className="p-4 border-t border-zinc-200">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-zinc-500 flex items-center gap-2">
              <Globe className="h-4 w-4" />
              {t("language")}
            </span>
            <div className="flex gap-1">
              {(["es", "pl", "en", "uk"] as const).map((l) => (
                <button
                  key={l}
                  onClick={() => setLang(l)}
                  className={`px-2 py-1 text-xs rounded ${
                    lang === l
                      ? "bg-blue-100 text-blue-800 font-bold"
                      : "text-zinc-500 hover:bg-zinc-100"
                  }`}
                >
                  {l.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="bg-white border-b border-zinc-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-semibold text-zinc-900">
              {t("appName")}
            </h1>
            
            <div className="flex items-center gap-4">
              {/* User Avatar dropdown */}
              <div className="relative" ref={menuRef}>
                <button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="flex items-center gap-2 p-1 rounded-lg hover:bg-zinc-100 transition-colors"
                >
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-700 font-medium text-sm">
                    {user?.full_name ? user.full_name.charAt(0).toUpperCase() : user?.email?.charAt(0).toUpperCase()}
                  </div>
                  <ChevronDown className={`h-4 w-4 text-zinc-400 transition-transform ${showUserMenu ? 'rotate-180' : ''}`} />
                </button>

                {/* Dropdown menu */}
                {showUserMenu && (
                  <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-lg border border-zinc-200 py-2 z-50">
                    <div className="px-4 py-3 border-b border-zinc-100">
                      <p className="text-sm font-medium text-zinc-900">{user?.full_name || "Usuario"}</p>
                      <p className="text-xs text-zinc-500">{user?.email}</p>
                    </div>
                    <div className="py-1">
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                      >
                        <LogOut className="h-4 w-4" />
                        {t("logout")}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-auto p-6">{children}</main>
      </div>
    </div>
  );
}
