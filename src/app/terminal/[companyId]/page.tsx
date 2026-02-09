"use client";

import { Button, Card } from "@/components/ui";
import { createAttendanceLog, getCompanyProfile, listAttendanceLogs, listEmployees, uploadScanClip } from "@/lib/data";
import { useI18n } from "@/lib/i18n";
import { saveOfflineLog, getOfflineLogs, removeOfflineLog, countOfflineLogs } from "@/lib/offlineStore";
import { useEffect, useMemo, useState, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Wifi, WifiOff, RefreshCw } from "lucide-react";

function nowIsoLocal() {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  const hh = String(d.getHours()).padStart(2, "0");
  const mi = String(d.getMinutes()).padStart(2, "0");
  const ss = String(d.getSeconds()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}T${hh}:${mi}:${ss}`;
}

export default function TerminalConfirmPage({ params }: { params: { companyId: string } }) {
  const { t, lang, setLang } = useI18n();
  const router = useRouter();
  const searchParams = useSearchParams();
  const employeeId = searchParams.get("employeeId") ?? "";

  const [company, setCompany] = useState<Awaited<ReturnType<typeof getCompanyProfile>> | null>(null);
  const [employees, setEmployees] = useState<Awaited<ReturnType<typeof listEmployees>>>([]);
  const [logs, setLogs] = useState<Awaited<ReturnType<typeof listAttendanceLogs>>>([]);
  const [nextType, setNextType] = useState<"IN" | "OUT">("IN");
  const [confirmMsg, setConfirmMsg] = useState<string>("");
  const [isProcessing, setIsProcessing] = useState(false);
  
  const [isOnline, setIsOnline] = useState(true);
  const [offlineCount, setOfflineCount] = useState(0);
  const [isSyncing, setIsSyncing] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Check online status and pending logs
  useEffect(() => {
    setIsOnline(navigator.onLine);
    
    const updateCount = () => countOfflineLogs().then(setOfflineCount);
    updateCount();

    const handleOnline = () => {
      setIsOnline(true);
      syncLogs();
    };
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const syncLogs = async () => {
    if (isSyncing || !navigator.onLine) return;
    try {
      setIsSyncing(true);
      const pending = await getOfflineLogs();
      for (const log of pending) {
        try {
          let videoPath: string | undefined;
          if (log.blob) {
            const { path } = await uploadScanClip(
              log.companyId, 
              log.employeeId, 
              log.blob, 
              { filenamePrefix: "scan", contentType: log.blobContentType || "video/webm" }
            );
            videoPath = path;
          }
          
          await createAttendanceLog(log.companyId, {
            ...log.data,
            videoPath: videoPath ?? log.data.videoPath,
          });
          
          await removeOfflineLog(log.id);
        } catch (e) {
          console.error("Failed to sync log", log.id, e);
        }
      }
      const cnt = await countOfflineLogs();
      setOfflineCount(cnt);
      // Refresh logs
      const l = await listAttendanceLogs(params.companyId);
      setLogs(l);
    } finally {
      setIsSyncing(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [profile, emps, l] = await Promise.all([
          getCompanyProfile(params.companyId),
          listEmployees(params.companyId),
          listAttendanceLogs(params.companyId),
        ]);
        if (cancelled) return;
        setCompany(profile);
        setEmployees(emps);
        setLogs(l);
      } catch (e) {
        console.error("Failed to load initial data", e);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [params.companyId]);

  useEffect(() => {
    // Start camera stream for recording
    let mounted = true;
    (async () => {
      try {
        if (!navigator?.mediaDevices?.getUserMedia) return;
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: { 
            width: { ideal: 180 }, 
            height: { ideal: 180 }, 
            frameRate: { ideal: 15, max: 15 },
            facingMode: { ideal: "user" } 
          },
        });
        if (!mounted) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
      } catch (e) {
        console.error("Camera access failed", e);
      }
    })();
    return () => {
      mounted = false;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
    };
  }, []);

  const employee = useMemo(() => employees.find((e) => e.id === employeeId) ?? null, [employees, employeeId]);

  useEffect(() => {
    if (!employeeId) return;
    const last = logs
      .filter((l) => l.employeeId === employeeId)
      .sort((a, b) => (a.ts < b.ts ? 1 : -1))[0];
    setNextType(!last ? "IN" : last.type === "IN" ? "OUT" : "IN");
  }, [employeeId, logs]);

  useEffect(() => {
    if (!confirmMsg) return;
    const id = window.setTimeout(() => {
      router.replace("/");
    }, 1800);
    return () => window.clearTimeout(id);
  }, [confirmMsg, router]);

  const recordClip = async (): Promise<{ blob: Blob, type: string } | undefined> => {
    const stream = streamRef.current;
    if (!stream) return undefined;

    const supportsRecorder = typeof window !== "undefined" && "MediaRecorder" in window;
    const recordSeconds = 3;

    try {
      if (supportsRecorder) {
        const rec = new MediaRecorder(stream, { 
          mimeType: "video/webm;codecs=vp8",
          videoBitsPerSecond: 100000 
        });
        const chunks: BlobPart[] = [];
        rec.ondataavailable = (e) => e.data && chunks.push(e.data);
        const done = new Promise<Blob>((resolve) => {
          rec.onstop = () => resolve(new Blob(chunks, { type: "video/webm" }));
        });
        rec.start();
        await new Promise((r) => setTimeout(r, recordSeconds * 1000));
        rec.stop();
        const blob = await done;
        return { blob, type: "video/webm" };
      } else {
        const canvas = canvasRef.current;
        const video = videoRef.current;
        const ctx = canvas?.getContext("2d", { willReadFrequently: true }) ?? null;
        if (canvas && ctx && video && video.readyState >= 2) {
          const size = Math.min(video.videoWidth || 240, video.videoHeight || 240, 240);
          canvas.width = size;
          canvas.height = size;
          ctx.drawImage(video, 0, 0, size, size);
          const blob = await new Promise<Blob | null>((resolve) =>
            canvas.toBlob(resolve, "image/jpeg", 0.6)
          );
          return blob ? { blob, type: "image/jpeg" } : undefined;
        }
      }
    } catch {
      return undefined;
    }
  };

  const onRegister = async () => {
    if (!employeeId || isProcessing) return;
    setIsProcessing(true);

    try {
      // Record only for IN
      let evidence: { blob: Blob, type: string } | undefined;
      if (nextType === "IN") {
        evidence = await recordClip();
      }
      
      const ts = nowIsoLocal();
      const logId = `${params.companyId}-${employeeId}-${nextType}-${ts}`;
      const logData = {
        id: logId,
        companyId: params.companyId,
        employeeId,
        type: nextType,
        ts,
        source: "qr",
        videoPath: undefined as string | undefined, // will be filled after upload
      };

      if (navigator.onLine) {
        // Online: Upload then create
        let videoPath: string | undefined;
        if (evidence) {
           const { path } = await uploadScanClip(
             params.companyId, 
             employeeId, 
             evidence.blob, 
             { filenamePrefix: "scan", contentType: evidence.type }
           );
           videoPath = path;
        }
        await createAttendanceLog(params.companyId, { ...logData, videoPath });
        
        // Refresh logs immediately
        const updated = await listAttendanceLogs(params.companyId);
        setLogs(updated);
      } else {
        // Offline: Save to IndexedDB
        await saveOfflineLog({
            id: logId,
            companyId: params.companyId,
            employeeId,
            data: logData,
            blob: evidence?.blob,
            blobContentType: evidence?.type,
            timestamp: Date.now()
        });
        
        // Optimistic update for UI
        setOfflineCount(prev => prev + 1);
        // We can optionally add this log to local `logs` state if we want to show it immediately
        // But since `listAttendanceLogs` pulls from backend, it might be confusing if we mix sources.
        // However, for correct IN/OUT toggling, we SHOULD update local state.
        setLogs(prev => [{
            ...logData,
            videoPath: undefined
        }, ...prev]);
      }

      setNextType(nextType === "IN" ? "OUT" : "IN");
      setConfirmMsg(nextType === "IN" ? `${t("entryRegistered")} ${ts.slice(11, 16)}` : `${t("exitRegistered")} ${ts.slice(11, 16)}`);
    } catch (e) {
      console.error(e);
      // If error occurs (e.g. upload failed even if navigator says online), we could try saving offline
      // For now, just logging.
    } finally {
      setIsProcessing(false);
    }
  };

  const onReset = () => {
    router.replace("/");
  };

  return (
    <div className="mx-auto grid w-full max-w-3xl gap-6 px-4 py-10">
      <div className="flex items-center justify-between">
        <div className="text-sm font-medium text-zinc-600">{company?.name ?? params.companyId}</div>
        <div className="flex items-center gap-2 text-xs">
            <div className="flex gap-1 mr-2">
                <Button size="sm" variant={lang === "es" ? "primary" : "secondary"} onClick={() => setLang("es")}>ES</Button>
                <Button size="sm" variant={lang === "pl" ? "primary" : "secondary"} onClick={() => setLang("pl")}>PL</Button>
                <Button size="sm" variant={lang === "en" ? "primary" : "secondary"} onClick={() => setLang("en")}>EN</Button>
                <Button size="sm" variant={lang === "uk" ? "primary" : "secondary"} onClick={() => setLang("uk")}>UK</Button>
            </div>
            {isOnline ? (
                <div className="flex items-center gap-1 text-emerald-600">
                    <Wifi className="h-4 w-4" />
                    <span>{t("online")}</span>
                </div>
            ) : (
                <div className="flex items-center gap-1 text-amber-600">
                    <WifiOff className="h-4 w-4" />
                    <span>{t("offline")}</span>
                </div>
            )}
            {offlineCount > 0 && (
                <div className="flex items-center gap-1 rounded-full bg-amber-100 px-2 py-1 text-amber-700">
                    <RefreshCw className={`h-3 w-3 ${isSyncing ? "animate-spin" : ""}`} />
                    <span>{offlineCount} {t("pending")}</span>
                </div>
            )}
        </div>
      </div>

      <Card title={t("scanResult")}>
        <div className="grid gap-4">
          <div className="rounded-2xl border border-zinc-200 bg-white p-4">
            <div className="text-xs font-semibold text-zinc-500">{t("employee")}</div>
            <div className="mt-1 text-xl font-semibold text-zinc-900">
              {employee?.name ?? t("employeeNotFound")}
            </div>
          </div>

          <video
            ref={videoRef}
            playsInline
            muted
            className="fixed left-[-10000px] top-0 h-px w-px opacity-0"
            aria-hidden
          />
          <canvas ref={canvasRef} className="fixed left-[-10000px] top-0 h-px w-px opacity-0" aria-hidden />

          <div className="grid gap-2 sm:grid-cols-2">
            <Button onClick={onRegister} variant={nextType === "OUT" ? "danger" : "primary"} disabled={!employee || isProcessing}>
              {isProcessing ? t("processing") : nextType === "IN" ? t("registerEntry") : t("registerExit")}
            </Button>
            <Button onClick={onReset} variant="secondary" disabled={isProcessing}>
              {t("cancel")}
            </Button>
          </div>
        </div>
      </Card>

      {confirmMsg ? (
        <Card title={t("confirmed")}>
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-900">
            <div className="text-sm font-semibold">{confirmMsg}</div>
            <div className="mt-1 text-xs text-emerald-800">{t("returningToClock")}</div>
          </div>
        </Card>
      ) : null}
    </div>
  );
}
