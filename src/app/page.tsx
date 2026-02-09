"use client";

import { Logo } from "@/components/Logo";
import { Button, Card } from "@/components/ui";
import { useI18n } from "@/lib/i18n";
import { parseAttendanceQr } from "@/lib/qr";
import jsQR from "jsqr";
import { QrCode } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

type ScanState = "starting" | "ready" | "error";

export default function Home() {
  const router = useRouter();
  const { lang, setLang, t } = useI18n();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const navigatingRef = useRef(false);

  const [tick, setTick] = useState<Date | null>(null);
  const [state, setState] = useState<ScanState>("starting");
  const [error, setError] = useState<string>("");
  const [mottoIndex, setMottoIndex] = useState(0);

  useEffect(() => {
    setTick(new Date());
    const id = window.setInterval(() => setTick(new Date()), 1000);
    setMottoIndex(Math.floor(Math.random() * 100));
    return () => window.clearInterval(id);
  }, []);

  const motto = useMemo(() => {
    const byLang: Record<"es" | "pl" | "en" | "uk", string[]> = {
      es: [
        "Cada hora que trabajas aquí también es para ellos, tu familia está orgullosa.",
        "Lejos de casa, cerca de tus metas. Lo que haces hoy construye el futuro de los que amas.",
        "Tu esfuerzo hoy hace sonreír a los que quieres mañana.",
        "Aunque estés lejos, tu dedicación llega a tu familia cada día.",
        "Lo estás haciendo increíble. Cada día demuestras tu fuerza y compromiso.",
        "Tu esfuerzo no pasa desapercibido. Sigue así, estás logrando mucho.",
        "Paso a paso avanzas, y cada paso que das vale oro.",
        "Eres fuerte, constante y capaz. Hoy hiciste un gran trabajo.",
        "Cada tarea que completas muestra tu dedicación. Felicidades por tu esfuerzo.",
      ],
      pl: [
        "Każda godzina Twojej pracy tutaj jest także dla nich — Twoja rodzina jest z Ciebie dumna.",
        "Daleko od domu, blisko celów. To, co robisz dzisiaj, buduje przyszłość tych, których kochasz.",
        "Twój dzisiejszy wysiłek wywoła uśmiech u Twoich bliskich jutro.",
        "Choć jesteś daleko, Twoje oddanie dociera do rodziny każdego dnia.",
        "Świetnie sobie radzisz. Każdego dnia udowadniasz swoją siłę i zaangażowanie.",
        "Twój wysiłek nie pozostaje niezauważony. Tak trzymaj, osiągasz bardzo wiele.",
        "Krok po kroku idziesz naprzód, a każdy Twój krok jest na wagę złota.",
        "Jesteś silny, wytrwały i zdolny. Wykonałeś dziś kawał dobrej roboty.",
        "Każde wykonane zadanie pokazuje Twoje oddanie. Gratulacje za Twój wysiłek.",
      ],
      en: [
        "Every hour you work here is also for them, your family is proud.",
        "Far from home, close to your goals. What you do today builds the future for those you love.",
        "Your effort today brings smiles to your loved ones tomorrow.",
        "Even though you are far away, your dedication reaches your family every day.",
        "You are doing amazing. Every day you prove your strength and commitment.",
        "Your effort does not go unnoticed. Keep it up, you are achieving a lot.",
        "Step by step you advance, and every step you take is worth gold.",
        "You are strong, consistent, and capable. You did a great job today.",
        "Every task you complete shows your dedication. Congratulations on your effort.",
      ],
      uk: [
        "Кожна година вашої роботи тут також для них, ваша родина пишається вами.",
        "Далеко від дому, близько до цілей. Те, що ви робите сьогодні, будує майбутнє тих, кого ви любите.",
        "Ваші зусилля сьогодні принесуть усмішку вашим близьким завтра.",
        "Хоча ви далеко, ваша відданість доходить до вашої родини щодня.",
        "Ви справляєтесь чудово. Кожен день ви доводите свою силу та відданість.",
        "Ваші зусилля не залишаються непоміченими. Так тримати, ви багато чого досягаєте.",
        "Крок за кроком ви рухаєтесь вперед, і кожен ваш крок на вагу золота.",
        "Ви сильні, постійні та здатні. Сьогодні ви зробили чудову роботу.",
        "Кожне виконане завдання показує вашу відданість. Вітаємо з вашими зусиллями.",
      ],
    };
    const list = byLang[lang];
    return list[mottoIndex % list.length] ?? "";
  }, [lang, mottoIndex]);

  const detector = useMemo(() => {
    if (typeof window === "undefined") return null;
    const BD = (window as unknown as { BarcodeDetector?: unknown }).BarcodeDetector as
      | (new (init: { formats: string[] }) => { detect: (source: unknown) => Promise<Array<{ rawValue?: string }>> })
      | undefined;
    if (!BD) return null;
    return new BD({ formats: ["qr_code"] });
  }, []);

  const navigateFromRaw = useCallback(
    (raw: string) => {
      if (navigatingRef.current) return;
      const parsed = parseAttendanceQr(raw);
      if (!parsed?.companyId || !parsed.employeeId) {
        setError(t("qrInvalid"));
        return;
      }
      navigatingRef.current = true;
      router.push(
        `/terminal/${encodeURIComponent(parsed.companyId!)}?employeeId=${encodeURIComponent(parsed.employeeId!)}`,
      );
    },
    [router, t],
  );

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        if (!navigator?.mediaDevices?.getUserMedia) {
          setState("error");
          setError(t("cameraNotSupported"));
          return;
        }
        const baseVideo = {
          width: { ideal: 720 },
          height: { ideal: 720 },
        } as const;

        const stream = await navigator.mediaDevices
          .getUserMedia({
            audio: false,
            video: { ...baseVideo, facingMode: { exact: "user" } },
          })
          .catch(() =>
            navigator.mediaDevices.getUserMedia({
              audio: false,
              video: { ...baseVideo, facingMode: { ideal: "user" } },
            }),
          );
        if (!mounted) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        const video = videoRef.current;
        if (video) {
          video.srcObject = stream;
          await video.play();
        }
        setState("ready");
      } catch (e) {
        setState("error");
        setError(e instanceof Error ? e.message : "No se pudo acceder a la cámara.");
      }
    })();

    return () => {
      mounted = false;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
    };
  }, [t]);

  useEffect(() => {
    if (state !== "ready") return;
    let raf = 0;
    const loop = async () => {
      if (navigatingRef.current) return;
      const video = videoRef.current;
      if (!video || video.readyState < 2) {
        raf = window.requestAnimationFrame(loop);
        return;
      }
      if (detector) {
        try {
          const results = await detector.detect(video);
          const value = results[0]?.rawValue ?? "";
          if (value) navigateFromRaw(value);
        } catch {
        } finally {
          raf = window.requestAnimationFrame(loop);
        }
        return;
      }

      const canvas = canvasRef.current;
      const ctx = canvas?.getContext("2d", { willReadFrequently: true }) ?? null;
      if (!canvas || !ctx) {
        raf = window.requestAnimationFrame(loop);
        return;
      }

      const size = Math.min(video.videoWidth || 720, video.videoHeight || 720, 720);
      canvas.width = size;
      canvas.height = size;
      ctx.drawImage(video, 0, 0, size, size);
      const img = ctx.getImageData(0, 0, size, size);
      const code = jsQR(img.data, size, size);
      if (code?.data) navigateFromRaw(code.data);

      raf = window.requestAnimationFrame(loop);
    };
    raf = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(raf);
  }, [detector, navigateFromRaw, state]);

  return (
    <div className="min-h-screen bg-zinc-50 px-4 py-10 text-zinc-900">
      <div className="mx-auto grid w-full max-w-3xl gap-6">
        <div className="flex items-center justify-between">
          <Logo href="/" />
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant={lang === "es" ? "primary" : "secondary"}
              onClick={() => setLang("es")}
            >
              ES
            </Button>
            <Button
              size="sm"
              variant={lang === "pl" ? "primary" : "secondary"}
              onClick={() => setLang("pl")}
            >
              PL
            </Button>
            <Button
              size="sm"
              variant={lang === "en" ? "primary" : "secondary"}
              onClick={() => setLang("en")}
            >
              EN
            </Button>
            <Button
              size="sm"
              variant={lang === "uk" ? "primary" : "secondary"}
              onClick={() => setLang("uk")}
            >
              UK
            </Button>
          </div>
        </div>

        <div className="text-center">
          <div className="mt-3 text-6xl font-semibold tracking-tight text-zinc-900">
            {tick
              ? new Intl.DateTimeFormat(undefined, {
                  hour: "2-digit",
                  minute: "2-digit",
                  second: "2-digit",
                  hour12: false,
                }).format(tick)
              : ""}
          </div>
          <div className="mt-2 text-sm text-zinc-600">
            {tick
              ? new Intl.DateTimeFormat(undefined, {
                  year: "numeric",
                  month: "2-digit",
                  day: "2-digit",
                }).format(tick)
              : ""}
          </div>
          {motto ? (
            <div className="mt-8 text-2xl font-light italic text-zinc-500 font-serif max-w-lg mx-auto leading-relaxed">
              &ldquo;{motto}&rdquo;
            </div>
          ) : null}
        </div>

        <Card>
          <div className="grid gap-4">
            <video
              ref={videoRef}
              playsInline
              muted
              className="fixed left-[-10000px] top-0 h-px w-px opacity-0"
              aria-hidden
            />
            <canvas ref={canvasRef} className="fixed left-[-10000px] top-0 h-px w-px opacity-0" aria-hidden />

            <div className="flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-2xl bg-emerald-600 text-white">
                <QrCode className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-semibold text-zinc-900">{t("scanInstruction")}</div>
                <div className="text-sm text-zinc-600">{t("scanInstructionDetail")}</div>
              </div>
            </div>

            {state === "starting" ? (
              <div className="rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-sm text-zinc-700">
                {t("startingCamera")}
              </div>
            ) : null}

            {state === "error" ? (
              <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
                {error || t("cameraError")}
              </div>
            ) : null}
          </div>
        </Card>
      </div>
    </div>
  );
}
