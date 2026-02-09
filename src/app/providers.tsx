"use client";

import { LanguageProvider } from "@/lib/i18n";
import { useEffect } from "react";

export function Providers({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker
      .register("/sw.js")
      .catch(() => {});
  }, []);
  return <LanguageProvider>{children}</LanguageProvider>;
}
