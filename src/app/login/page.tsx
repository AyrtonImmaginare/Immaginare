"use client";

import { Logo } from "@/components/Logo";
import { Button, Input } from "@/components/ui";
import { useI18n } from "@/lib/i18n";
import { listCompanies } from "@/lib/data";
import { getSupabaseClient, isSupabaseEnabled } from "@/lib/supabaseClient";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function LoginPage() {
  const router = useRouter();
  const { lang, setLang, t } = useI18n();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState<string>("");
  const supabaseEnabled = isSupabaseEnabled();

  const handleLogin = async () => {
    setAuthError("");
    if (!supabaseEnabled) {
      router.push("/app/prosper/dashboard");
      return;
    }

    try {
      const supabase = getSupabaseClient();
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        setAuthError(error.message);
        return;
      }

      router.push("/agency/dashboard");
      
    } catch (error) {
      setAuthError("Error de conexión. Intenta de nuevo.");
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8 text-zinc-900">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center mb-6">
          <Logo />
        </div>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow-xl shadow-zinc-200/50 sm:rounded-xl sm:px-10 border border-zinc-100">
          <div className="space-y-6">
            <div>
              <Input
                label={t("email")}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                inputMode="email"
                placeholder="admin@empresa.com"
              />
            </div>

            <div>
              <Input
                label={t("password")}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                type="password"
              />
            </div>

            {authError && (
              <div className="rounded-md bg-red-50 p-4 border border-red-100">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div className="ml-3">
                    <h3 className="text-sm font-medium text-red-800">
                      Error de autenticación
                    </h3>
                    <div className="mt-2 text-sm text-red-700">
                      <p>{authError}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div>
              <Button
                onClick={handleLogin}
                className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
              >
                {t("enter")}
              </Button>
            </div>
          </div>

          <div className="mt-8">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-zinc-200" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-zinc-500">
                  Idioma / Language
                </span>
              </div>
            </div>

            <div className="mt-6 flex justify-center gap-2">
              {['es', 'en', 'pl', 'uk'].map((l) => (
                <button
                  key={l}
                  onClick={() => setLang(l as any)}
                  className={`px-3 py-1 text-xs font-medium rounded-full transition-colors ${
                    lang === l 
                      ? 'bg-blue-100 text-blue-800 ring-1 ring-blue-200' 
                      : 'text-zinc-500 hover:bg-zinc-100'
                  }`}
                >
                  {l.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
        </div>
        
        <p className="mt-6 text-center text-xs text-zinc-400">
          &copy; 2025 Stworzone z ❤️ przez <a href="https://jestemprogramista.pl" target="_blank" rel="noopener noreferrer" className="hover:text-pink-600 transition-colors font-medium">jestemprogramista</a>
        </p>
      </div>
    </div>
  );
}
