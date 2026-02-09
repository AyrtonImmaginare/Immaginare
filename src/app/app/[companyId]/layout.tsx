import { AppShell } from "@/components/AppShell";
import { OptionalAdminGuard } from "@/components/OptionalAdminGuard";
import type { Metadata, Viewport } from "next";

export default function CompanyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <OptionalAdminGuard>
      <AppShell>{children}</AppShell>
    </OptionalAdminGuard>
  );
}

export const metadata: Metadata = {
  manifest: "/manifest-admin.webmanifest",
};

export const viewport: Viewport = {
  themeColor: "#111827",
};
