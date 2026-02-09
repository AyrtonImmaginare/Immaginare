"use client";

import { WorkerGuard } from "@/components/WorkerGuard";
import { WorkerShell } from "@/components/WorkerShell";
import { usePathname } from "next/navigation";

export function WorkerLayoutClient({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  
  // Check if we're on the login page (root of [companyId])
  const isLoginPage = pathname?.split('/').length === 3; // /worker/[companyId]
  
  return (
    <WorkerGuard>
      {isLoginPage ? (
        // Login page doesn't use the shell, just the guard
        children
      ) : (
        // Authenticated pages use the shell with navigation
        <WorkerShell>{children}</WorkerShell>
      )}
    </WorkerGuard>
  );
}
