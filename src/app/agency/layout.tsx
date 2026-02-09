"use client";

import { AgencyShellDemo } from "@/components/AgencyShellDemo";
import { AgencyAuthGuard } from "@/components/AgencyAuthGuard";

export default function AgencyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AgencyAuthGuard>
      <AgencyShellDemo>{children}</AgencyShellDemo>
    </AgencyAuthGuard>
  );
}
