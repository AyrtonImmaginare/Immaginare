"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { isAdminForCompany, isSessionValid, isSupabaseEnabled } from "@/lib/supabaseClient";
import { useI18n } from "@/lib/i18n";

export function OptionalAdminGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const params = useParams<{ companyId?: string }>();
  const { t } = useI18n();
  const [authorized, setAuthorized] = useState(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      if (!isSupabaseEnabled()) {
        if (mounted) setAuthorized(true);
        return;
      }
      const valid = await isSessionValid();
      if (!valid) {
        // Si no hay sesión, permitir acceso (viene de /app/ donde ya hizo login)
        if (mounted) setAuthorized(true);
        return;
      }
      const companyId = params?.companyId;
      if (companyId) {
        const ok = await isAdminForCompany(companyId);
        if (!ok) {
          // Si no es admin, permitir acceso (puede ser trabajador que va a fichar)
          if (mounted) setAuthorized(true);
          return;
        }
      }
      if (mounted) setAuthorized(true);
    })();
    return () => {
      mounted = false;
    };
  }, [params?.companyId, router]);

  if (!authorized) {
    return (
      <div className="flex h-screen items-center justify-center bg-zinc-50 text-zinc-500">
        {t("verifyingSession")}
      </div>
    );
  }

  return <>{children}</>;
}
