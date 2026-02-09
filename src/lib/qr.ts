"use client";

export type AttendanceQrPayload = {
  v?: number;
  companyId?: string;
  employeeId?: string;
  type?: string;
};

export function buildEmployeeAttendanceUrl(origin: string, companyId: string, employeeId: string) {
  const base = origin.replace(/\/$/, "");
  const url = new URL(`${base}/terminal/${encodeURIComponent(companyId)}`);
  url.searchParams.set("employeeId", employeeId);
  return url.toString();
}

export function parseAttendanceQr(raw: string): { companyId?: string; employeeId?: string } | null {
  const text = raw.trim();
  if (!text) return null;

  if (text.startsWith("{") && text.endsWith("}")) {
    try {
      const parsed = JSON.parse(text) as AttendanceQrPayload;
      const employeeId = typeof parsed.employeeId === "string" ? parsed.employeeId : undefined;
      const companyId = typeof parsed.companyId === "string" ? parsed.companyId : undefined;
      if (!employeeId && !companyId) return null;
      return { companyId, employeeId };
    } catch {
      return null;
    }
  }

  if (text.includes("://")) {
    try {
      const u = new URL(text);
      const employeeId = u.searchParams.get("employeeId") ?? undefined;
      const parts = u.pathname.split("/").filter(Boolean);
      const terminalIdx = parts.indexOf("terminal");
      const workerIdx = parts.indexOf("worker");
      const companyId =
        terminalIdx >= 0
          ? (parts[terminalIdx + 1] ?? undefined)
          : workerIdx >= 0
            ? (parts[workerIdx + 1] ?? undefined)
            : undefined;
      if (!employeeId && !companyId) return null;
      return { companyId, employeeId };
    } catch {
      return null;
    }
  }

  if (text.startsWith("employeeId=")) return { employeeId: text.slice("employeeId=".length) };

  return null;
}
