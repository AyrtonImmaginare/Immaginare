"use client";

import { Logo } from "@/components/Logo";
import { Button, Card, Input } from "@/components/ui";
import { useI18n } from "@/lib/i18n";
import { getSupabaseClient, isSupabaseEnabled } from "@/lib/supabaseClient";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function QuickDemoLoginPage() {
  const router = useRouter();
  const { t } = useI18n();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);
  const supabaseEnabled = isSupabaseEnabled();

  const handleDemoLogin = async () => {
    if (!supabaseEnabled) {
      // Modo demo sin Supabase
      router.push("/app/demo_company_001/dashboard");
      return;
    }

    setIsLoading(true);
    setAuthError("");

    try {
      const supabase = getSupabaseClient();
      
      // Intentar login con credenciales demo
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim() || "admin@demo.com",
        password: password || "Demo123456!",
      });

      if (error) {
        // Si falla, intentar crear el usuario demo
        if (error.message.includes("Invalid login credentials")) {
          const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
            email: email.trim() || "admin@demo.com",
            password: password || "Demo123456!",
          });

          if (signUpError) {
            setAuthError(signUpError.message);
            return;
          }

          // Si el registro fue exitoso, intentar login de nuevo
          const { data: loginData, error: loginError } = await supabase.auth.signInWithPassword({
            email: email.trim() || "admin@demo.com",
            password: password || "Demo123456!",
          });

          if (loginError) {
            setAuthError(loginError.message);
            return;
          }

          // Crear perfil y asignación a empresa demo
          if (loginData.user) {
            await createDemoUserData(loginData.user.id);
          }
          
          router.push("/app/demo_company_001/dashboard");
          return;
        }
        
        setAuthError(error.message);
        return;
      }

      // Login exitoso
      const cid = (data.user?.user_metadata as { company_id?: string } | undefined)?.company_id;
      if (cid) {
        router.push(`/app/${cid}/dashboard`);
      } else {
        router.push("/app/demo_company_001/dashboard");
      }
      
    } catch (error) {
      setAuthError("Error de conexión. Intenta de nuevo.");
    } finally {
      setIsLoading(false);
    }
  };

  const createDemoUserData = async (userId: string) => {
    try {
      const supabase = getSupabaseClient();
      
      // Crear perfil de usuario
      await supabase.from('user_profiles').insert({
        id: userId,
        email: "admin@demo.com",
        full_name: "Administrador Demo",
        role: "company_admin",
        is_active: true
      });

      // Asignar a empresa demo
      await supabase.from('user_company_assignments').insert({
        user_id: userId,
        company_id: "demo_company_001",
        role: "admin",
        is_active: true
      });

    } catch (error) {
      console.error("Error creando datos demo:", error);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 px-4 py-10 text-zinc-900">
      <div className="mx-auto grid w-full max-w-md gap-6">
        <div className="text-center">
          <Logo />
          <h1 className="mt-4 text-2xl font-bold text-zinc-900">Demo Rápida</h1>
          <p className="mt-2 text-sm text-zinc-600">
            Acceso instantáneo para demostrar el sistema
          </p>
        </div>

        <Card title="Acceso Demo">
          <div className="grid gap-4">
            <div className="rounded-lg bg-blue-50 p-4 text-sm text-blue-800">
              <p className="font-medium">🎯 Demo lista para presentar:</p>
              <ul className="mt-2 list-disc pl-5 space-y-1">
                <li>5 empleados demo cargados</li>
                <li>3 incidencias de ejemplo</li>
                <li>Vivienda demo "Residencia Central"</li>
                <li>Predictor inteligente activo</li>
              </ul>
            </div>

            {!supabaseEnabled ? (
              <Button 
                onClick={handleDemoLogin}
                disabled={isLoading}
                className="bg-blue-600 hover:bg-blue-700"
              >
                {isLoading ? "Cargando..." : "Entrar al Demo"}
              </Button>
            ) : (
              <div className="grid gap-3">
                <Input
                  label="Email (opcional)"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@demo.com"
                  disabled={isLoading}
                />
                <Input
                  label="Contraseña (opcional)"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  type="password"
                  placeholder="Demo123456!"
                  disabled={isLoading}
                />
                {authError ? (
                  <div className="text-xs text-rose-700 bg-rose-50 p-2 rounded border border-rose-200">
                    {authError}
                  </div>
                ) : null}
                <Button 
                  onClick={handleDemoLogin}
                  disabled={isLoading}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  {isLoading ? "Conectando..." : "Entrar al Demo"}
                </Button>
              </div>
            )}

            <div className="text-center text-xs text-zinc-500">
              <p>💡 Consejo: Deja los campos vacíos para usar las credenciales demo</p>
            </div>
          </div>
        </Card>

        <div className="text-center text-sm text-zinc-600">
          <p>🚀 Sistema listo para presentar a los jefes</p>
          <p className="mt-1">✅ Multi-empresa • ✅ Offline • ✅ Predicciones IA</p>
        </div>
      </div>
    </div>
  );
}