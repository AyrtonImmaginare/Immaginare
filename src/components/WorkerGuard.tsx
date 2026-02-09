"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { isSessionValid, isSupabaseEnabled, isWorkerForCompany } from "@/lib/supabaseClient";
import { useI18n } from "@/lib/i18n";

export function WorkerGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const params = useParams<{ companyId?: string }>();
  const { t } = useI18n();
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    let mounted = true;
    (async () => {
      if (!isSupabaseEnabled()) {
        if (mounted) setAuthorized(true);
        return;
      }
      const valid = await isSessionValid();
      if (!valid) {
        router.replace("/login");
        return;
      }
      const companyId = params?.companyId;
      if (companyId) {
        const ok = await isWorkerForCompany(companyId);
        if (!ok) {
          router.replace("/login");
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
