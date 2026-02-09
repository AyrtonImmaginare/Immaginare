"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { isSupabaseEnabled, getCurrentSession } from "@/lib/supabaseClient";
import { useI18n } from "@/lib/i18n";

export function AgencyAuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { t } = useI18n();
  const [authorized, setAuthorized] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkSession = async () => {
      if (!isSupabaseEnabled()) {
        // Si Supabase no está configurado, permitir acceso (modo demo)
        setAuthorized(true); // Autorizar acceso en modo demo
        setLoading(false);
        return;
      }

      const session = await getCurrentSession();
      
      if (!session?.user) {
        // No hay sesión, redirigir a login
        router.replace("/login");
        return;
      }

      setAuthorized(true);
      setLoading(false);
    };

    checkSession();
  }, [router]);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-zinc-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-zinc-600 mx-auto mb-4"></div>
          <p className="text-zinc-500">{t("verifyingSession")}</p>
        </div>
      </div>
    );
  }

  if (!authorized) {
    return null;
  }

  return <>{children}</>;
}
