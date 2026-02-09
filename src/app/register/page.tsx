"use client";

import { Logo } from "@/components/Logo";
import { Button, Card, Input } from "@/components/ui";
import { useI18n } from "@/lib/i18n";
import { getSupabaseClient, isSupabaseEnabled } from "@/lib/supabaseClient";
import { Globe } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function RegisterPage() {
  const router = useRouter();
  const { lang, setLang, t } = useI18n();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [authError, setAuthError] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);
  const supabaseEnabled = isSupabaseEnabled();

  const handleRegister = async () => {
    if (!supabaseEnabled) {
      setAuthError("Supabase no está configurado");
      return;
    }

    if (password !== confirmPassword) {
      setAuthError("Las contraseñas no coinciden");
      return;
    }

    if (password.length < 6) {
      setAuthError("La contraseña debe tener al menos 6 caracteres");
      return;
    }

    setIsLoading(true);
    setAuthError("");

    try {
      const supabase = getSupabaseClient();
      
      // Crear usuario en Supabase Auth
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
      });

      if (error) {
        setAuthError(error.message);
        return;
      }

      if (data.user) {
        // Crear perfil de usuario
        await supabase.from('user_profiles').insert({
          id: data.user.id,
          email: email.trim(),
          full_name: fullName.trim(),
          role: 'company_admin',
          is_active: true
        });

        // Asignar a empresa demo
        await supabase.from('user_company_assignments').insert({
          user_id: data.user.id,
          company_id: 'demo_company_001',
          role: 'admin',
          is_active: true
        });

        // Redirigir al dashboard
        router.push("/app/demo_company_001/dashboard");
      }
      
    } catch (error) {
      setAuthError("Error de conexión. Intenta de nuevo.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900">
      {/* Header with Language Selector */}
      <header className="bg-white border-b border-zinc-200 px-4 py-3">
        <div className="max-w-md mx-auto flex items-center justify-between">
          <Logo />
          <div className="flex items-center gap-2">
            <Globe className="h-4 w-4 text-zinc-500" />
            <div className="flex gap-1">
              {(["es", "pl", "en", "uk"] as const).map((l) => (
                <button
                  key={l}
                  onClick={() => setLang(l)}
                  className={`px-2 py-1 text-xs rounded ${
                    lang === l
                      ? "bg-blue-100 text-blue-800 font-bold"
                      : "text-zinc-500 hover:bg-zinc-100"
                  }`}
                >
                  {l.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      <div className="px-4 py-10">
        <div className="mx-auto grid w-full max-w-md gap-6">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-zinc-900">Crear Cuenta Demo</h1>
            <p className="mt-2 text-sm text-zinc-600">
              Regístrate para acceder al sistema completo
            </p>
          </div>

        <Card title="Registro Rápido">
          <div className="grid gap-4">
            {!supabaseEnabled ? (
              <div className="rounded-lg bg-amber-50 p-4 text-sm text-amber-800 border border-amber-200">
                <p className="font-medium">⚠️ Supabase no está configurado</p>
                <p className="mt-1">El sistema está en modo demo sin autenticación real.</p>
              </div>
            ) : null}

            <Input
              label="Nombre Completo"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Juan Pérez García"
              disabled={isLoading}
            />

            <Input
              label="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              inputMode="email"
              placeholder="admin@demo.com"
              disabled={isLoading}
            />

            <Input
              label="Contraseña"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type="password"
              placeholder="Mínimo 6 caracteres"
              disabled={isLoading}
            />

            <Input
              label="Confirmar Contraseña"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              type="password"
              placeholder="Repite la contraseña"
              disabled={isLoading}
            />

            {authError ? (
              <div className="text-xs text-rose-700 bg-rose-50 p-2 rounded border border-rose-200">
                {authError}
              </div>
            ) : null}

            <Button 
              onClick={handleRegister}
              disabled={isLoading || !supabaseEnabled}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {isLoading ? "Creando cuenta..." : "Crear Cuenta Demo"}
            </Button>

            <div className="text-center text-xs text-zinc-500">
              <p>💡 Esta cuenta tendrá acceso completo al sistema demo</p>
            </div>
          </div>
        </Card>

        <div className="text-center">
          <Button
            variant="ghost"
            onClick={() => router.push("/login")}
          >
            ¿Ya tienes cuenta? Inicia sesión
          </Button>
        </div>

        <div className="text-center text-sm text-zinc-600">
          <p>🚀 Sistema listo para presentar a los jefes</p>
          <p className="mt-1">✅ Multi-empresa • ✅ Offline • ✅ Predicciones IA</p>
        </div>
      </div>
      </div>
    </div>
  );
}