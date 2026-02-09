"use client";

import { Badge, Button, Card, Input, Select, Modal } from "@/components/ui";
import { listAttendanceLogs, listEmployees, getCompanyProfile } from "@/lib/data";
import { getSupabaseClient } from "@/lib/supabaseClient";
import { formatDate, formatTime } from "@/lib/calc";
import { useI18n } from "@/lib/i18n";
import { Video } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

function VideoBtn({ path, onClick }: { path: string; onClick: (path: string) => void }) {
  return (
    <button
      onClick={() => onClick(path)}
      className="text-emerald-600 hover:text-emerald-700"
      title="Ver video"
    >
      <Video className="h-4 w-4" />
    </button>
  );
}

function downloadCsv(filename: string, rows: Array<Record<string, string | number>>) {
  const headers = Object.keys(rows[0] ?? {});
  const escape = (v: string) => `"${v.replaceAll('"', '""')}"`;
  const lines = [
    headers.join(","),
    ...rows.map((r) => headers.map((h) => escape(String(r[h] ?? ""))).join(",")),
  ];
  const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function AttendanceLogsPage({
  params,
}: {
  params: { companyId: string };
}) {
  const { t } = useI18n();
  const [company, setCompany] = useState<{ id: string; name: string; currency: string } | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [employees, setEmployees] = useState<Awaited<ReturnType<typeof listEmployees>>>([]);

  const [employeeId, setEmployeeId] = useState<string>("all");
  const [qDate, setQDate] = useState("");
  const [logs, setLogs] = useState<Awaited<ReturnType<typeof listAttendanceLogs>>>([]);

  const [videoModalUrl, setVideoModalUrl] = useState<string | null>(null);
  const isVideoType = useMemo(() => {
    if (!videoModalUrl) return false;
    const lower = videoModalUrl.toLowerCase();
    // Check if url contains video extension or if it came from a path ending in webm/mp4
    // Since signedUrl might not have extension at the end of path, we rely on what we know.
    // But usually signed urls preserve path or we can just check if it NOT image.
    // For simplicity, let's assume if it contains ".webm" or ".mp4" or "scan-video"
    return lower.includes(".webm") || lower.includes(".mp4");
  }, [videoModalUrl]);

  useEffect(() => setHydrated(true), []);

  const openVideo = async (path: string) => {
    try {
      const supabase = getSupabaseClient();
      const { data, error } = await supabase.storage
        .from("attendance_videos")
        .createSignedUrl(path, 3600);
      if (data?.signedUrl) {
        setVideoModalUrl(data.signedUrl);
      } else {
        console.error("Error signing URL:", error);
      }
    } catch (e) {
      console.error("Error opening video:", e);
    }
  };

  useEffect(() => {
    if (!hydrated) return;
    let cancelled = false;
    (async () => {
      try {
        const [companyProfile, emps, l] = await Promise.all([
          getCompanyProfile(params.companyId),
          listEmployees(params.companyId),
          listAttendanceLogs(params.companyId),
        ]);
        if (cancelled) return;
        setCompany(companyProfile);
        setEmployees(emps);
        setLogs(l.sort((a, b) => (a.ts < b.ts ? 1 : -1)));
      } catch (error) {
        console.error("Error loading attendance logs:", error);
        if (cancelled) return;
        setCompany({ id: params.companyId, name: params.companyId, currency: "PLN" });
        setEmployees([]);
        setLogs([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [hydrated, params.companyId]);

  const filtered = useMemo(() => {
    return logs.filter((l) => {
      if (employeeId !== "all" && l.employeeId !== employeeId) return false;
      if (qDate.trim() && !l.ts.startsWith(qDate.trim())) return false;
      return true;
    });
  }, [employeeId, logs, qDate]);

  const exportRows = () => {
    const rows = filtered.map((l) => {
      const emp = employees.find((e) => e.id === l.employeeId);
      return {
        company: company?.name ?? params.companyId,
        employee_number: emp?.number ?? "",
        employee_name: emp?.name ?? "",
        type: l.type,
        date: l.ts.slice(0, 10),
        time: l.ts.slice(11, 16),
        source: l.source,
      };
    });
    downloadCsv(`attendance_${params.companyId}.csv`, rows);
  };

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-xl font-semibold">{t("attendanceLogs")}</div>
          <div className="mt-1 text-sm text-zinc-600">{company?.name ?? params.companyId}</div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" onClick={exportRows}>
            {t("exportCsv")}
          </Button>
        </div>
      </div>

      <Card
        title={
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span>
              {filtered.length} · {t("attendanceLogs")}
            </span>
            <div className="flex items-center gap-2" />
          </div>
        }
      >
        <div className="grid gap-3 md:grid-cols-3">
          <Select
            label={t("employees")}
            value={employeeId}
            onChange={(e) => setEmployeeId(e.target.value)}
          >
            <option value="all">—</option>
            {employees.map((e) => (
              <option key={e.id} value={e.id}>
                #{e.number} · {e.name}
              </option>
            ))}
          </Select>
          <Input
            label={t("datePlaceholder")}
            value={qDate}
            onChange={(e) => setQDate(e.target.value)}
            placeholder="2026-01-24"
          />
          <div className="grid content-end">
            <Button variant="secondary" onClick={() => window.print()}>
              {t("print")}
            </Button>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead className="text-xs text-zinc-500">
              <tr className="[&>th]:pb-2">
                <th>{t("employee")}</th>
                <th>{t("date")}</th>
                <th>{t("time")}</th>
                <th>{t("type")}</th>
                <th>{t("video")}</th>
                <th>{t("source")}</th>
              </tr>
            </thead>
            <tbody className="align-top">
              {filtered.slice(0, 250).map((l) => {
                const emp = employees.find((e) => e.id === l.employeeId);
                return (
                  <tr key={l.id} className="border-t border-zinc-100 [&>td]:py-3">
                    <td className="font-medium text-zinc-900">
                      #{emp?.number ?? "?"} · {emp?.name ?? l.employeeId}
                    </td>
                    <td className="text-zinc-700">{formatDate(l.ts)}</td>
                    <td className="font-medium text-zinc-900">{formatTime(l.ts)}</td>
                    <td>
                      {l.type === "IN" ? (
                        <Badge color="emerald">{t("entry")}</Badge>
                      ) : (
                        <Badge color="amber">{t("exit")}</Badge>
                      )}
                    </td>
                    <td>
                      {l.videoPath ? <VideoBtn path={l.videoPath} onClick={openVideo} /> : null}
                    </td>
                    <td className="text-zinc-700">{l.source}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {filtered.length > 250 ? (
            <div className="mt-3 text-xs text-zinc-500">
              {t("showing")} 250 {t("of")} {filtered.length}
            </div>
          ) : null}
        </div>
      </Card>

      <Modal
        isOpen={!!videoModalUrl}
        onClose={() => setVideoModalUrl(null)}
        title={t("attendanceVideo") ?? "Video"}
      >
        {videoModalUrl ? (
          <div className="flex justify-center bg-black">
            {isVideoType ? (
              <video
                src={videoModalUrl}
                controls
                autoPlay
                className="max-h-[80vh] w-full"
                style={{ maxWidth: "100%" }}
              />
            ) : (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={videoModalUrl}
                alt={t("evidence")}
                className="max-h-[80vh] w-full object-contain"
              />
            )}
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
